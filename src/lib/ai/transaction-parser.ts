/**
 * Advanced Transaction Parser
 * Database-driven, AI-like extraction using configurable patterns
 * No hardcoded values - everything loaded from MongoDB
 */

import {
  extractField,
  detectTransactionType,
  detectPaymentMedium,
  identifyBank,
  identifyUPIProvider,
  normalizeMerchant,
  extractAllReferences,
  extractAccountNumber,
  extractCardNumber,
  extractUPIId,
  extractBalance,
} from './extraction-utils';
import logger from '../logger';
import { geminiService } from './gemini-client';

export interface TransactionDetails {
  // Basic fields
  merchant: string;
  amount: number | null;
  currency: string;
  category: string;
  emailType: string;

  // Enhanced fields
  transactionType: 'debit' | 'credit' | 'unknown';
  paymentMedium: string;
  accountNumber?: string;
  cardType?: string;
  transactionRef?: string;
  upiId?: string;
  merchantCategory?: string;
  availableBalance?: number;

  // Metadata
  confidence: number;
  extractionMethod: 'ai' | 'pattern-match' | 'hybrid';
  patternsMatched: string[];
  fieldConfidence: Record<string, number>;
  alternativeValues: Record<string, any[]>;
  subTypes?: string[];
}

/**
 * Main parser function - extracts all transaction details
 */
/**
 * Main parser function - extracts all transaction details
 * Strategy: AI First -> Pattern Match Fallback
 */
export async function parseTransactionEmail(
  subject: string,
  bodyText: string,
  sender: string,
  snippet: string
): Promise<TransactionDetails> {
  const startTime = Date.now();
  const fullText = `${subject} ${bodyText} ${snippet}`;

  logger.debug('Starting transaction parsing', 'TransactionParser', {
    subjectLength: subject.length,
    bodyLength: bodyText.length,
    strategy: 'AI-First'
  });

  // Check if AI is available
  if (geminiService.isAvailable()) {
    try {
      logger.info('Attempting AI extraction...', 'TransactionParser');

      const aiResult = await geminiService.classifyTransaction({
        subject,
        sender,
        snippet,
        emailBody: fullText.substring(0, 4000) // Pass larger context for amount extraction
      });

      // If AI returns high confidence result, use it directly
      if (aiResult.confidence > 0.6) {
        const processingTime = Date.now() - startTime;
        logger.info('AI extraction successful', 'TransactionParser', {
          confidence: aiResult.confidence,
          amount: aiResult.extractedAmount,
          merchant: aiResult.merchantNormalized
        });

        // Basic fields from AI
        let transactionType: 'debit' | 'credit' | 'unknown' = 'unknown';
        const primaryType = aiResult.primaryType || 'other';

        if (['payment_confirmation', 'receipt', 'order_confirmation', 'bill', 'subscription_renewal'].includes(primaryType)) {
          transactionType = 'debit';
        } else if (['refund'].includes(primaryType)) {
          transactionType = 'credit';
        }

        return {
          merchant: aiResult.merchantNormalized,
          amount: aiResult.extractedAmount || null,
          currency: aiResult.extractedCurrency || 'INR',
          category: aiResult.suggestedCategory,
          emailType: primaryType,
          transactionType,
          paymentMedium: 'Unknown', // AI doesn't extract this yet, could add better prompt
          accountNumber: undefined,
          cardType: undefined,
          transactionRef: undefined,
          upiId: undefined,
          availableBalance: undefined,
          confidence: aiResult.confidence,
          extractionMethod: 'ai',
          patternsMatched: ['gemini-ai'],
          fieldConfidence: {
            merchant: aiResult.confidence,
            amount: aiResult.extractedAmount ? 0.9 : 0,
            category: 0.9
          },
          alternativeValues: {},
          subTypes: aiResult.subTypes
        };
      } else {
        logger.warn('AI confidence too low, falling back to pattern matching', 'TransactionParser', { confidence: aiResult.confidence });
      }

    } catch (error: any) {
      logger.error(`AI parsing failed: ${error.message}. Falling back to rules.`, 'TransactionParser');
    }
  }

  // Fallback to Rule-Based Parsing
  return parseWithRules(subject, bodyText, sender, snippet);
}

/**
 * Fallback: Rule-Based Parser (Regex & Patterns)
 */
async function parseWithRules(
  subject: string,
  bodyText: string,
  sender: string,
  snippet: string
): Promise<TransactionDetails> {
  const startTime = Date.now();
  const fullText = `${subject} ${bodyText} ${snippet}`;

  logger.debug('Starting rule-based parsing', 'TransactionParser', {
    subjectLength: subject.length,
    bodyLength: bodyText.length,
  });

  // Track which patterns matched
  const patternsMatched: string[] = [];
  const fieldConfidence: Record<string, number> = {};
  const alternativeValues: Record<string, any[]> = {};

  // 1. Detect transaction type (debit/credit)
  let transactionType = await detectTransactionType(fullText);
  fieldConfidence.transactionType = transactionType !== 'unknown' ? 0.9 : 0;

  // 2. Detect payment medium
  const { medium, cardType, confidence: mediumConfidence } = await detectPaymentMedium(fullText);
  fieldConfidence.paymentMedium = mediumConfidence;

  // 3. Identify bank or UPI provider
  const bankResult = await identifyBank(sender, subject, bodyText);
  const upiResult = await identifyUPIProvider(sender, subject, bodyText);

  let identifiedMerchant = '';
  let category = 'Uncategorized';
  let merchantConfidence = 0;

  if (bankResult.bankName) {
    identifiedMerchant = bankResult.bankName;
    category = bankResult.category;
    merchantConfidence = bankResult.confidence;
    patternsMatched.push('bank_pattern');
  } else if (upiResult.providerName) {
    identifiedMerchant = upiResult.providerName;
    category = upiResult.category;
    merchantConfidence = upiResult.confidence;
    patternsMatched.push('upi_provider_pattern');
  }

  // 4. Extract merchant name from context
  let merchant = identifiedMerchant;
  if (!merchant) {
    const merchantResult = await extractMerchantFromContent(fullText, sender);
    merchant = merchantResult.merchant;
    category = merchantResult.category || category;
    merchantConfidence = merchantResult.confidence;
  }

  // Normalize merchant name using database mappings
  const normalized = await normalizeMerchant(merchant || sender);
  merchant = normalized.normalized;
  if (normalized.category && category === 'Uncategorized') {
    category = normalized.category;
  }
  fieldConfidence.merchant = normalized.confidence;

  // 5. Extract transaction reference
  const transactionRef = await extractAllReferences(fullText);
  if (transactionRef) {
    patternsMatched.push('transaction_ref');
    fieldConfidence.transactionRef = 0.95;
  }

  // 6. Extract account number
  const accountNumber = await extractAccountNumber(fullText);
  if (accountNumber) {
    patternsMatched.push('account_number');
    fieldConfidence.accountNumber = 0.9;
  }

  // 7. Extract card number
  const cardNumber = await extractCardNumber(fullText);
  if (cardNumber && !accountNumber) {
    // Use card number as account identifier if no account found
    fieldConfidence.cardNumber = 0.9;
  }

  // 8. Extract UPI ID
  const upiId = await extractUPIId(fullText);
  if (upiId) {
    patternsMatched.push('upi_id');
    fieldConfidence.upiId = 0.95;
  }

  // 9. Extract amount and currency
  let { amount, currency } = await extractAmountAdvanced(fullText);
  fieldConfidence.amount = amount !== null ? 0.9 : 0;

  // 10. Extract available balance
  const balance = await extractBalance(fullText);
  if (balance !== null) {
    patternsMatched.push('balance');
    fieldConfidence.balance = 0.85;
  }

  // 11. Detect email type
  let emailType = detectEmailType(subject, fullText);
  fieldConfidence.emailType = emailType !== 'other' ? 0.85 : 0.3;

  // 12. Generate sub-types
  const subTypes = generateSubTypes(transactionType, medium, category);

  // Calculate overall confidence
  const confidenceValues = Object.values(fieldConfidence).filter(c => c > 0);
  const overallConfidence = confidenceValues.length > 0
    ? confidenceValues.reduce((a, b) => a + b, 0) / confidenceValues.length
    : 0.5;

  const processingTime = Date.now() - startTime;

  logger.info('Transaction parsing completed (Rule-Based)', 'TransactionParser', {
    merchant,
    category,
    transactionType,
    paymentMedium: medium,
    confidence: overallConfidence.toFixed(2),
    processingTime: `${processingTime}ms`,
    patternsMatched: patternsMatched.length,
  });

  return {
    merchant,
    amount,
    currency,
    category,
    emailType,
    transactionType,
    paymentMedium: medium,
    accountNumber: accountNumber || cardNumber || undefined,
    cardType,
    transactionRef: transactionRef || undefined,
    upiId: upiId || undefined,
    availableBalance: balance || undefined,
    confidence: overallConfidence,
    extractionMethod: 'pattern-match',
    patternsMatched,
    fieldConfidence,
    alternativeValues,
    subTypes,
  };
}

/**
 * Extract merchant from email content (fallback)
 */
async function extractMerchantFromContent(
  text: string,
  sender: string
): Promise<{ merchant: string; category?: string; confidence: number }> {
  // Look for common patterns like "at MERCHANT" or "to MERCHANT"
  const atPattern = /(?:at|to|from)\s+([A-Z][a-zA-Z\s&]+?)(?:\s+on|\s+for|\s+via|\.|\,|$)/;
  const match = text.match(atPattern);

  if (match && match[1]) {
    const extracted = match[1].trim();
    if (extracted.length > 2 && extracted.length < 50) {
      return { merchant: extracted, confidence: 0.7 };
    }
  }

  // Fallback to sender
  const senderName = sender.split('<')[0].replace(/"/g, '').trim();
  return { merchant: senderName || 'Unknown', confidence: 0.3 };
}

/**
 * Advanced amount extraction (supports multiple currencies)
 */
async function extractAmountAdvanced(text: string): Promise<{ amount: number | null; currency: string }> {
  const currencyPatterns = [
    { pattern: /₹\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?)/g, currency: 'INR' },
    { pattern: /Rs\.?\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?)/gi, currency: 'INR' },
    { pattern: /INR\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?)/gi, currency: 'INR' },
    { pattern: /\$\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'USD' },
    { pattern: /USD\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi, currency: 'USD' },
    { pattern: /€\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'EUR' },
    { pattern: /EUR\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi, currency: 'EUR' },
    { pattern: /£\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g, currency: 'GBP' },
    { pattern: /GBP\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi, currency: 'GBP' },
  ];

  for (const { pattern, currency } of currencyPatterns) {
    const match = text.match(pattern);
    if (match) {
      const numMatch = match[0].match(/[\d,]+\.?\d*/);
      if (numMatch) {
        const amount = parseFloat(numMatch[0].replace(/,/g, ''));
        return { amount, currency };
      }
    }
  }

  // Try to find "Total:" or "Amount:" patterns
  const totalMatch = text.match(/(?:Total|Amount|Paid)[:\s]*(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?)/i);
  if (totalMatch) {
    return {
      amount: parseFloat(totalMatch[1].replace(/,/g, '')),
      currency: 'INR', // Default
    };
  }

  return { amount: null, currency: 'INR' };
}

/**
 * Detect email type
 */
function detectEmailType(subject: string, body: string): string {
  const lowerSubject = subject.toLowerCase();
  const lowerBody = body.toLowerCase();

  if (lowerSubject.includes('receipt') || lowerBody.includes('receipt')) {
    return 'receipt';
  }
  if (lowerSubject.includes('invoice') || lowerBody.includes('invoice')) {
    return 'invoice';
  }
  if (lowerSubject.includes('payment') || lowerBody.includes('payment successful')) {
    return 'payment_confirmation';
  }
  if (lowerSubject.includes('refund') || lowerBody.includes('refund')) {
    return 'refund';
  }
  if (lowerSubject.includes('subscription') || lowerBody.includes('subscription renewed')) {
    return 'subscription_renewal';
  }
  if (lowerSubject.includes('order') || lowerBody.includes('order confirmed')) {
    return 'order_confirmation';
  }
  if (lowerSubject.includes('statement') || lowerBody.includes('account statement')) {
    return 'bank_statement';
  }
  if (lowerSubject.includes('bill') || lowerBody.includes('bill')) {
    return 'bill';
  }

  return 'other';
}

/**
 * Generate sub-types based on transaction details
 */
function generateSubTypes(
  transactionType: string,
  paymentMedium: string,
  category: string
): string[] {
  const subTypes: string[] = [];

  if (transactionType !== 'unknown') {
    subTypes.push(transactionType);
  }

  if (paymentMedium && paymentMedium !== 'Unknown') {
    subTypes.push(paymentMedium.toLowerCase().replace(/\s+/g, '-'));
  }

  if (category && category !== 'Uncategorized') {
    subTypes.push(category.toLowerCase().replace(/\s+&\s+/g, '-').replace(/\s+/g, '-'));
  }

  return subTypes;
}
