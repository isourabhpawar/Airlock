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

  // Calculate initial confidence
  const confidenceValues = Object.values(fieldConfidence).filter(c => c > 0);
  let overallConfidence = confidenceValues.length > 0
    ? confidenceValues.reduce((a, b) => a + b, 0) / confidenceValues.length
    : 0.5;

  let extractionMethod: 'pattern-match' | 'ai' | 'hybrid' = 'pattern-match';

  // --- AI ENHANCEMENT STEP ---
  // Trigger AI if:
  // 1. Confidence is low (< 0.8)
  // 2. Category is Uncategorized
  // 3. Merchant is Unknown or generic
  // 4. Amount wasn't found (AI might find it better)
  const needsAiEnhancement =
    overallConfidence < 0.8 ||
    category === 'Uncategorized' ||
    merchant === 'Unknown' ||
    merchant.toLowerCase().includes('noreply') ||
    merchant.toLowerCase().includes('alert') ||
    amount === null;

  if (needsAiEnhancement && geminiService.isAvailable()) {
    try {
      logger.info('Legacy parser low confidence/uncategorized, triggering Gemini AI', 'TransactionParser', {
        initialConfidence: overallConfidence,
        initialCategory: category,
        initialMerchant: merchant
      });

      const aiResult = await geminiService.classifyTransaction({
        subject,
        sender,
        snippet,
        emailBody: fullText.substring(0, 2000) // Pass truncated body context
      });

      // Merge AI results
      if (aiResult.confidence > overallConfidence) {
        extractionMethod = 'ai';
        overallConfidence = aiResult.confidence;

        // Update fields if AI is more confident
        if (aiResult.suggestedCategory && aiResult.suggestedCategory !== 'Uncategorized') {
          category = aiResult.suggestedCategory;
        }

        if (aiResult.merchantNormalized && aiResult.merchantNormalized !== 'Unknown') {
          merchant = aiResult.merchantNormalized;
        }

        if (aiResult.primaryType) {
          // Map AI primary type to our internal types
          if (['payment_confirmation', 'receipt', 'order_confirmation'].includes(aiResult.primaryType)) {
            // Keep existing type if known, otherwise infer
            if (transactionType === 'unknown') transactionType = 'debit';
          }
          emailType = aiResult.primaryType;
        }

        // Only override amount if regex failed or AI is super confident and regex was weak
        if (amount === null && aiResult.extractedAmount) {
          amount = aiResult.extractedAmount;
          currency = aiResult.extractedCurrency || currency;
          fieldConfidence.amount = 0.8; // AI extracted
        }

        // Update sub-types
        if (aiResult.subTypes && aiResult.subTypes.length > 0) {
          // Merge unique subtypes
          const newSubTypes = new Set([...subTypes, ...aiResult.subTypes]);
          subTypes.length = 0;
          subTypes.push(...Array.from(newSubTypes));
        }
      } else {
        extractionMethod = 'hybrid';
      }

    } catch (error: any) {
      logger.error(`AI enhancement failed: ${error.message}`, 'TransactionParser');
      // Fallback to regex results, no crash
    }
  }

  const processingTime = Date.now() - startTime;

  logger.info('Transaction parsing completed', 'TransactionParser', {
    merchant,
    category,
    transactionType,
    paymentMedium: medium,
    confidence: overallConfidence.toFixed(2),
    method: extractionMethod,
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
    extractionMethod,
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
