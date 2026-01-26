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
        emailBody: fullText.substring(0, 8000) // Pass larger context for comprehensive extraction
      });

      // If AI returns high confidence result OR has amount with moderate confidence, use it
      if (aiResult.confidence > 0.6 || (aiResult.confidence > 0.5 && aiResult.extractedAmount)) {
        logger.info('AI extraction successful', 'TransactionParser', {
          confidence: aiResult.confidence,
          amount: aiResult.extractedAmount,
          merchant: aiResult.merchantNormalized,
          processingTime: `${Date.now() - startTime}ms`
        });

        // Determine transaction type from AI result or infer from primaryType
        let transactionType: 'debit' | 'credit' | 'unknown' = 'unknown';
        if (aiResult.transactionType) {
          transactionType = aiResult.transactionType as 'debit' | 'credit';
        } else {
          const primaryType = aiResult.primaryType || 'other';
          if (['payment_confirmation', 'receipt', 'order_confirmation', 'bill', 'subscription_renewal'].includes(primaryType)) {
            transactionType = 'debit';
          } else if (['refund'].includes(primaryType)) {
            transactionType = 'credit';
          }
        }

        // Run regex validation for amount comparison
        const { amount: regexAmount } = await extractAmountAdvanced(fullText);
        const amountMatched = regexAmount === aiResult.extractedAmount ||
                             Math.abs((regexAmount || 0) - (aiResult.extractedAmount || 0)) <= 1;

        // Log validation mismatch
        if (!amountMatched && regexAmount !== null && aiResult.extractedAmount !== null && aiResult.extractedAmount !== undefined) {
          const discrepancy = Math.abs(aiResult.extractedAmount - regexAmount);
          const discrepancyPercent = (discrepancy / Math.max(aiResult.extractedAmount, regexAmount)) * 100;

          if (discrepancyPercent > 5) {
            logger.warn('Amount validation mismatch detected', 'TransactionParser', {
              aiAmount: aiResult.extractedAmount,
              regexAmount: regexAmount,
              discrepancy: discrepancy.toFixed(2),
              discrepancyPercent: discrepancyPercent.toFixed(2) + '%',
              emailSnippet: fullText.substring(0, 200)
            });
          }
        }

        return {
          merchant: aiResult.merchantNormalized,
          amount: aiResult.extractedAmount || null,
          currency: aiResult.extractedCurrency || 'INR',
          category: aiResult.suggestedCategory,
          emailType: aiResult.primaryType || 'other',
          transactionType,
          paymentMedium: aiResult.paymentMedium || 'Unknown',
          accountNumber: aiResult.accountNumber || undefined,
          cardType: undefined, // Could be enhanced to extract from card number patterns
          transactionRef: aiResult.transactionRef || undefined,
          upiId: aiResult.upiId || undefined,
          availableBalance: aiResult.availableBalance || undefined,
          confidence: aiResult.confidence,
          extractionMethod: 'ai',
          patternsMatched: ['gemini-ai'],
          fieldConfidence: {
            merchant: aiResult.confidence,
            amount: aiResult.extractedAmount ? 0.95 : 0,
            category: aiResult.confidence,
            transactionType: aiResult.transactionType ? 0.9 : 0.7,
            paymentMedium: aiResult.paymentMedium ? 0.85 : 0,
            amountValidation: amountMatched ? 1.0 : 0.5
          },
          alternativeValues: {
            regexAmount: regexAmount !== null ? [regexAmount] : []
          },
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
    cardType: cardType || undefined,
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
 * FIXED: Now handles both comma-formatted and non-comma numbers
 */
async function extractAmountAdvanced(text: string): Promise<{ amount: number | null; currency: string }> {
  // Priority order: Try comma-formatted first, then non-comma formats
  const currencyPatterns = [
    // Indian Rupee - with commas (Indian format: 1,24,999.00) - HIGHER PRIORITY
    { pattern: /₹\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?)/g, currency: 'INR', priority: 1 },
    { pattern: /Rs\.?\s*(\d{1,3}(?:,\d{2,3})+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 1 },

    // Indian Rupee - without commas (124999.00) - CRITICAL FIX
    { pattern: /₹\s*(\d+(?:\.\d{1,2})?)/g, currency: 'INR', priority: 2 },
    { pattern: /Rs\.?\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 2 },
    { pattern: /INR\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'INR', priority: 2 },

    // USD - with/without commas
    { pattern: /\$\s*(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?)/g, currency: 'USD', priority: 1 },
    { pattern: /\$\s*(\d+(?:\.\d{1,2})?)/g, currency: 'USD', priority: 2 },
    { pattern: /USD\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'USD', priority: 2 },

    // EUR - with/without commas
    { pattern: /€\s*(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?)/g, currency: 'EUR', priority: 1 },
    { pattern: /€\s*(\d+(?:\.\d{1,2})?)/g, currency: 'EUR', priority: 2 },
    { pattern: /EUR\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'EUR', priority: 2 },

    // GBP - with/without commas
    { pattern: /£\s*(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?)/g, currency: 'GBP', priority: 1 },
    { pattern: /£\s*(\d+(?:\.\d{1,2})?)/g, currency: 'GBP', priority: 2 },
    { pattern: /GBP\s*(\d+(?:\.\d{1,2})?)/gi, currency: 'GBP', priority: 2 },
  ];

  // Context-aware keywords for finding the main transaction amount
  const transactionKeywords = [
    'debited for',
    'credited with',
    'transaction of',
    'paid',
    'amount:',
    'total:',
    'rs.',
    '₹'
  ];

  let bestMatch: { amount: number; currency: string; priority: number; contextScore: number } | null = null;

  for (const { pattern, currency, priority } of currencyPatterns) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match;

    // Find all matches for this pattern
    while ((match = regex.exec(text)) !== null) {
      const matchedText = match[1];
      const amount = parseFloat(matchedText.replace(/,/g, ''));

      // Validate amount (should be positive and reasonable)
      if (amount <= 0 || amount > 100000000) {
        continue;
      }

      // Calculate context score (is it near transaction keywords?)
      let contextScore = 0;
      const matchIndex = match.index;
      const contextWindow = text.substring(Math.max(0, matchIndex - 50), matchIndex + 50).toLowerCase();

      for (const keyword of transactionKeywords) {
        if (contextWindow.includes(keyword.toLowerCase())) {
          contextScore += 10;
        }
      }

      // Update best match if this is better
      if (!bestMatch ||
          priority < bestMatch.priority ||
          (priority === bestMatch.priority && contextScore > bestMatch.contextScore) ||
          (priority === bestMatch.priority && contextScore === bestMatch.contextScore && amount > bestMatch.amount)) {
        bestMatch = { amount, currency, priority, contextScore };
      }
    }
  }

  if (bestMatch) {
    return { amount: bestMatch.amount, currency: bestMatch.currency };
  }

  // Fallback: Try to find "Total:" or "Amount:" patterns with non-strict number matching
  const totalMatch = text.match(/(?:Total|Amount|Paid)[:\s]*(\d+(?:\.\d{2})?)/i);
  if (totalMatch) {
    const amount = parseFloat(totalMatch[1].replace(/,/g, ''));
    if (amount > 0 && amount <= 100000000) {
      return { amount, currency: 'INR' };
    }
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
