import { geminiService, EmailClassificationResult } from './gemini-client';
import logger from '@/lib/logger';

/**
 * Email Classifier with AI and Rule-Based Fallback
 * Attempts AI classification first, falls back to rule-based if AI is unavailable or fails
 */

interface EmailData {
  subject: string;
  snippet: string;
  sender: string;
  emailBody?: string;
}

interface ClassificationResult {
  category: string;
  merchant: string;
  amount: number | null;
  currency: string;
  emailType?: string;
  subTypes?: string[];
  aiConfidence?: number;
  classificationMethod: 'ai' | 'rule-based';
}

/**
 * Main classification function
 * Tries AI first, falls back to rule-based classification
 */
export async function classifyEmail(emailData: EmailData): Promise<ClassificationResult> {
  const startTime = Date.now();

  // Try AI classification first if available
  if (geminiService.isAvailable()) {
    try {
      logger.info('Attempting AI classification', 'EmailClassifier:classifyEmail');
      const aiResult = await geminiService.classifyTransaction(emailData);

      const result = mapAIResultToClassification(aiResult, emailData);
      const duration = Date.now() - startTime;

      logger.info('AI classification successful', 'EmailClassifier:classifyEmail', {
        duration: `${duration}ms`,
        category: result.category,
        confidence: result.aiConfidence,
        merchant: result.merchant
      });

      return result;

    } catch (error: any) {
      logger.warn(`AI classification failed: ${error.message}. Falling back to rule-based.`, 'EmailClassifier:classifyEmail');
      // Fall through to rule-based classification
    }
  } else {
    logger.debug('AI not available, using rule-based classification', 'EmailClassifier:classifyEmail');
  }

  // Fallback to rule-based classification
  const result = ruleBasedClassification(emailData);
  const duration = Date.now() - startTime;

  logger.info('Rule-based classification completed', 'EmailClassifier:classifyEmail', {
    duration: `${duration}ms`,
    category: result.category,
    merchant: result.merchant
  });

  return result;
}

/**
 * Map AI classification result to our internal format
 */
function mapAIResultToClassification(
  aiResult: EmailClassificationResult,
  emailData: EmailData
): ClassificationResult {
  return {
    category: aiResult.suggestedCategory,
    merchant: aiResult.merchantNormalized,
    amount: aiResult.extractedAmount || extractAmountFallback(emailData.snippet + ' ' + emailData.subject).amount,
    currency: aiResult.extractedCurrency || extractAmountFallback(emailData.snippet + ' ' + emailData.subject).currency,
    emailType: aiResult.primaryType,
    subTypes: aiResult.subTypes,
    aiConfidence: aiResult.confidence,
    classificationMethod: 'ai'
  };
}

/**
 * Rule-based classification (original logic)
 * Used as fallback when AI is unavailable or fails
 */
function ruleBasedClassification(emailData: EmailData): ClassificationResult {
  const { subject, snippet, sender } = emailData;

  const lowerSnippet = snippet.toLowerCase();
  const lowerSubject = subject.toLowerCase();
  const lowerFrom = sender.toLowerCase();

  let category = 'Uncategorized';
  let emailType = 'other';

  // Determine email type
  if (lowerSubject.includes('receipt') || lowerSnippet.includes('receipt')) {
    emailType = 'receipt';
  } else if (lowerSubject.includes('invoice') || lowerSnippet.includes('invoice')) {
    emailType = 'invoice';
  } else if (lowerSubject.includes('payment') || lowerSnippet.includes('payment')) {
    emailType = 'payment_confirmation';
  } else if (lowerSubject.includes('refund') || lowerSnippet.includes('refund')) {
    emailType = 'refund';
  } else if (lowerSubject.includes('subscription') || lowerSnippet.includes('subscription')) {
    emailType = 'subscription_renewal';
  } else if (lowerSubject.includes('order') || lowerSnippet.includes('order confirmed')) {
    emailType = 'order_confirmation';
  } else if (lowerSubject.includes('bill') || lowerSnippet.includes('bill')) {
    emailType = 'bill';
  }

  // Categorize based on merchant/keywords
  if (lowerSnippet.includes('food') || lowerSnippet.includes('restaurant') ||
      lowerFrom.includes('swiggy') || lowerFrom.includes('zomato') ||
      lowerFrom.includes('uber eats') || lowerFrom.includes('ubereats') ||
      lowerFrom.includes('dominos') || lowerFrom.includes('domino')) {
    category = 'Food & Drink';
  } else if (lowerFrom.includes('uber') && !lowerFrom.includes('uber eats') ||
             lowerFrom.includes('ola') || lowerFrom.includes('lyft') ||
             lowerSubject.includes('ride') || lowerFrom.includes('rapido')) {
    category = 'Transport';
  } else if (lowerSnippet.includes('flight') || lowerSnippet.includes('hotel') ||
             lowerSnippet.includes('train') || lowerSnippet.includes('ticket') ||
             lowerFrom.includes('irctc') || lowerFrom.includes('airline') ||
             lowerFrom.includes('makemytrip') || lowerFrom.includes('booking') ||
             lowerFrom.includes('goibibo') || lowerFrom.includes('airbnb') ||
             lowerFrom.includes('yatra') || lowerFrom.includes('cleartrip') ||
             lowerSnippet.includes('reservation') || lowerSubject.includes('booking confirmed')) {
    category = 'Travel';
  } else if (lowerFrom.includes('amazon') || lowerFrom.includes('flipkart') ||
             lowerFrom.includes('myntra') || lowerFrom.includes('ajio') ||
             (lowerSnippet.includes('order') && !lowerFrom.includes('food'))) {
    category = 'Shopping';
  } else if (lowerFrom.includes('bigbasket') || lowerFrom.includes('blinkit') ||
             lowerFrom.includes('grofers') || lowerFrom.includes('dunzo') ||
             lowerSnippet.includes('grocery') || lowerSnippet.includes('groceries')) {
    category = 'Groceries';
  } else if (lowerFrom.includes('netflix') || lowerFrom.includes('spotify') ||
             lowerFrom.includes('hotstar') || lowerFrom.includes('prime') ||
             lowerFrom.includes('youtube') || lowerFrom.includes('apple music') ||
             lowerSnippet.includes('subscription')) {
    category = 'Subscription';
  } else if (lowerFrom.includes('phonepe') || lowerFrom.includes('paytm') ||
             lowerFrom.includes('gpay') || lowerFrom.includes('razorpay') ||
             lowerFrom.includes('stripe') || lowerFrom.includes('paypal')) {
    category = 'Payment';
  } else if (lowerSnippet.includes('hospital') || lowerSnippet.includes('pharmacy') ||
             lowerSnippet.includes('medical') || lowerSnippet.includes('doctor') ||
             lowerFrom.includes('apollo') || lowerFrom.includes('medplus') ||
             lowerFrom.includes('pharmeasy')) {
    category = 'Healthcare';
  } else if (lowerSnippet.includes('electricity') || lowerSnippet.includes('water bill') ||
             lowerSnippet.includes('gas bill') || lowerSnippet.includes('internet') ||
             lowerFrom.includes('jio') || lowerFrom.includes('airtel') ||
             lowerFrom.includes('vodafone') || lowerSnippet.includes('utility')) {
    category = 'Utilities';
  } else if (lowerSnippet.includes('insurance') || lowerFrom.includes('insurance') ||
             lowerSnippet.includes('policy') || lowerSnippet.includes('premium')) {
    category = 'Insurance';
  } else if (lowerSnippet.includes('gym') || lowerSnippet.includes('fitness') ||
             lowerSnippet.includes('yoga') || lowerFrom.includes('cultfit') ||
             lowerFrom.includes('cult.fit')) {
    category = 'Fitness';
  } else if (lowerSnippet.includes('course') || lowerSnippet.includes('education') ||
             lowerSnippet.includes('udemy') || lowerSnippet.includes('coursera') ||
             lowerFrom.includes('udemy') || lowerFrom.includes('coursera')) {
    category = 'Education';
  }

  // Extract amount and currency
  const { amount, currency } = extractAmountFallback(snippet + ' ' + subject);

  // Extract and normalize merchant name
  let merchant = sender.split('<')[0].replace(/"/g, '').trim();

  // Simple normalization for common merchants
  if (lowerFrom.includes('irctc')) {
    merchant = 'IRCTC';
  } else if (lowerFrom.includes('amazon')) {
    merchant = 'Amazon';
  } else if (lowerFrom.includes('flipkart')) {
    merchant = 'Flipkart';
  } else if (lowerFrom.includes('swiggy')) {
    merchant = 'Swiggy';
  } else if (lowerFrom.includes('zomato')) {
    merchant = 'Zomato';
  } else if (lowerFrom.includes('uber')) {
    merchant = 'Uber';
  } else if (lowerFrom.includes('ola')) {
    merchant = 'Ola';
  } else if (lowerFrom.includes('netflix')) {
    merchant = 'Netflix';
  } else if (lowerFrom.includes('spotify')) {
    merchant = 'Spotify';
  } else if (lowerFrom.includes('phonepe')) {
    merchant = 'PhonePe';
  } else if (lowerFrom.includes('paytm')) {
    merchant = 'Paytm';
  } else if (lowerFrom.includes('gpay')) {
    merchant = 'Google Pay';
  }

  return {
    category,
    merchant,
    amount,
    currency,
    emailType,
    subTypes: [],
    classificationMethod: 'rule-based'
  };
}

/**
 * Fallback amount extraction (same as original logic)
 */
function extractAmountFallback(text: string): { amount: number | null, currency: string } {
  const CURRENCY_PATTERNS = [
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

  for (const { pattern, currency } of CURRENCY_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      const numMatch = match[0].match(/[\d,]+\.?\d*/);
      if (numMatch) {
        const amount = parseFloat(numMatch[0].replace(/,/g, ''));
        return { amount, currency };
      }
    }
  }

  // Try to find any number that looks like money (Total: 123.45)
  const totalMatch = text.match(/Total[:\s]*(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})?)/i);
  if (totalMatch) {
    return {
      amount: parseFloat(totalMatch[1].replace(/,/g, '')),
      currency: 'INR'
    };
  }

  return { amount: null, currency: 'INR' };
}

/**
 * Normalize merchant name
 * Uses AI if available, otherwise uses simple normalization
 */
export async function normalizeMerchant(rawName: string): Promise<string> {
  if (geminiService.isAvailable()) {
    try {
      return await geminiService.normalizeMerchant(rawName);
    } catch (error) {
      logger.warn('AI merchant normalization failed, using fallback', 'EmailClassifier:normalizeMerchant');
    }
  }

  // Fallback: simple normalization
  return rawName.split('<')[0].replace(/"/g, '').trim();
}
