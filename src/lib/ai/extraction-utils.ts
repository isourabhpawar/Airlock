/**
 * Extraction Utilities - Database-driven field extraction
 * All patterns loaded from MongoDB - fully configurable
 */

import BankPatternModel from '@/models/BankPattern';
import UPIProviderModel from '@/models/UPIProvider';
import ExtractionPatternModel from '@/models/ExtractionPattern';
import MerchantMappingModel from '@/models/MerchantMapping';
import logger from '../logger';

// Cache for patterns (refreshed periodically)
let patternCache: {
  banks: any[];
  upiProviders: any[];
  extractionPatterns: Map<string, any[]>;
  merchantMappings: any[];
  lastRefresh: number;
} | null = null;

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Load or refresh pattern cache from database
 */
async function getPatternCache() {
  const now = Date.now();

  if (patternCache && (now - patternCache.lastRefresh) < CACHE_TTL) {
    return patternCache;
  }

  logger.debug('Refreshing pattern cache from database', 'ExtractionUtils');

  const [banks, upiProviders, extractionPatterns, merchantMappings] = await Promise.all([
    BankPatternModel.find({ enabled: true }).sort({ priority: -1 }).lean(),
    UPIProviderModel.find({ enabled: true }).sort({ priority: -1 }).lean(),
    ExtractionPatternModel.find({ enabled: true }).sort({ priority: -1 }).lean(),
    MerchantMappingModel.find({ enabled: true }).sort({ priority: -1, confidence: -1 }).lean(),
  ]);

  // Group extraction patterns by type
  const patternsByType = new Map<string, any[]>();
  for (const pattern of extractionPatterns) {
    const existing = patternsByType.get(pattern.patternType) || [];
    existing.push(pattern);
    patternsByType.set(pattern.patternType, existing);
  }

  patternCache = {
    banks,
    upiProviders,
    extractionPatterns: patternsByType,
    merchantMappings,
    lastRefresh: now,
  };

  logger.info('Pattern cache refreshed', 'ExtractionUtils', {
    banks: banks.length,
    upiProviders: upiProviders.length,
    extractionPatterns: extractionPatterns.length,
    merchantMappings: merchantMappings.length,
  });

  return patternCache;
}

/**
 * Extract field using database patterns
 */
export async function extractField(
  text: string,
  patternType: string
): Promise<{ value: string | null; confidence: number; patternMatched?: string }> {
  const cache = await getPatternCache();
  const patterns = cache.extractionPatterns.get(patternType) || [];

  for (const pattern of patterns) {
    try {
      const regex = new RegExp(pattern.regexPattern, pattern.regexFlags);
      const match = text.match(regex);

      if (match) {
        const extractedValue = match[pattern.extractionGroup || 1] || match[0];

        // Validate length if specified
        if (pattern.minLength && extractedValue.length < pattern.minLength) {
          continue;
        }
        if (pattern.maxLength && extractedValue.length > pattern.maxLength) {
          continue;
        }

        // Additional validation pattern if specified
        if (pattern.validationPattern) {
          const validationRegex = new RegExp(pattern.validationPattern);
          if (!validationRegex.test(extractedValue)) {
            continue;
          }
        }

        // Check context requirements
        if (pattern.contextRequired && pattern.contextRequired.length > 0) {
          const hasRequired = pattern.contextRequired.some((keyword: string) =>
            text.toLowerCase().includes(keyword.toLowerCase())
          );
          if (!hasRequired) {
            continue;
          }
        }

        if (pattern.contextProhibited && pattern.contextProhibited.length > 0) {
          const hasProhibited = pattern.contextProhibited.some((keyword: string) =>
            text.toLowerCase().includes(keyword.toLowerCase())
          );
          if (hasProhibited) {
            continue;
          }
        }

        logger.debug(`Extracted ${patternType}: ${extractedValue}`, 'ExtractionUtils', {
          pattern: pattern.patternName,
          confidence: 1.0 / (patterns.indexOf(pattern) + 1), // Higher confidence for higher priority
        });

        return {
          value: extractedValue.trim(),
          confidence: 1.0 / (patterns.indexOf(pattern) + 1),
          patternMatched: pattern.patternName,
        };
      }
    } catch (error: any) {
      logger.warn(`Pattern ${pattern.patternName} failed: ${error.message}`, 'ExtractionUtils');
    }
  }

  return { value: null, confidence: 0 };
}

/**
 * Detect transaction type (debit/credit)
 */
export async function detectTransactionType(text: string): Promise<'debit' | 'credit' | 'unknown'> {
  const lowerText = text.toLowerCase();

  // Check for credit indicators first (higher specificity)
  const creditResult = await extractField(text, 'transactionType');
  if (creditResult.value) {
    const creditKeywords = ['credited', 'credit', 'received', 'refund', 'cashback', 'reversed', 'deposit'];
    if (creditKeywords.some(keyword => creditResult.value!.toLowerCase().includes(keyword))) {
      return 'credit';
    }
  }

  // Check for debit indicators
  const debitKeywords = ['debited', 'debit', 'spent', 'paid', 'purchase', 'charged', 'payment made', 'withdrawn'];
  if (debitKeywords.some(keyword => lowerText.includes(keyword))) {
    return 'debit';
  }

  return 'unknown';
}

/**
 * Detect payment medium
 */
export async function detectPaymentMedium(text: string): Promise<{
  medium: string;
  cardType?: string;
  confidence: number;
}> {
  const lowerText = text.toLowerCase();

  // Check UPI patterns
  const upiResult = await extractField(text, 'paymentMedium');
  if (upiResult.value) {
    const upiKeywords = ['upi', 'neft', 'rtgs', 'imps'];
    if (upiKeywords.some(keyword => upiResult.value!.toLowerCase().includes(keyword))) {
      return { medium: 'UPI', confidence: upiResult.confidence };
    }
  }

  // Check credit card patterns
  if (lowerText.includes('credit card') || lowerText.includes('credit-card')) {
    const cardType = detectCardType(text);
    return { medium: 'Credit Card', cardType, confidence: 0.9 };
  }

  // Check debit card patterns
  if (lowerText.includes('debit card') || lowerText.includes('atm') || lowerText.includes('pos')) {
    const cardType = detectCardType(text);
    return { medium: 'Debit Card', cardType, confidence: 0.9 };
  }

  // Check net banking
  if (lowerText.includes('net banking') || lowerText.includes('online banking')) {
    return { medium: 'Net Banking', confidence: 0.8 };
  }

  // Check wallet
  if (lowerText.includes('wallet') || lowerText.includes('paytm wallet')) {
    return { medium: 'Wallet', confidence: 0.8 };
  }

  return { medium: 'Unknown', confidence: 0 };
}

/**
 * Detect card type (Visa, Mastercard, etc.)
 */
function detectCardType(text: string): string | undefined {
  const lowerText = text.toLowerCase();

  if (lowerText.includes('visa')) return 'Visa';
  if (lowerText.includes('mastercard') || lowerText.includes('master card')) return 'Mastercard';
  if (lowerText.includes('rupay')) return 'RuPay';
  if (lowerText.includes('amex') || lowerText.includes('american express')) return 'Amex';

  return undefined;
}

/**
 * Identify bank from email
 */
export async function identifyBank(sender: string, subject: string, body: string): Promise<{
  bankName: string | null;
  category: string;
  confidence: number;
}> {
  const cache = await getPatternCache();
  const lowerSender = sender.toLowerCase();
  const lowerSubject = subject.toLowerCase();
  const lowerBody = body.toLowerCase();

  for (const bank of cache.banks) {
    // Check email domains
    for (const domain of bank.emailDomains) {
      if (lowerSender.includes(domain.toLowerCase())) {
        return {
          bankName: bank.bankName,
          category: bank.category,
          confidence: 1.0,
        };
      }
    }

    // Check sender patterns
    for (const pattern of bank.senderPatterns) {
      try {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(lowerSender)) {
          return {
            bankName: bank.bankName,
            category: bank.category,
            confidence: 0.9,
          };
        }
      } catch (error) {
        logger.warn(`Invalid sender pattern for ${bank.bankCode}: ${pattern}`, 'ExtractionUtils');
      }
    }

    // Check subject keywords
    const subjectMatch = bank.subjectKeywords.some((keyword: string) =>
      lowerSubject.includes(keyword.toLowerCase())
    );
    if (subjectMatch) {
      return {
        bankName: bank.bankName,
        category: bank.category,
        confidence: 0.8,
      };
    }
  }

  return { bankName: null, category: 'Uncategorized', confidence: 0 };
}

/**
 * Identify UPI provider
 */
export async function identifyUPIProvider(sender: string, subject: string, body: string): Promise<{
  providerName: string | null;
  category: string;
  confidence: number;
}> {
  const cache = await getPatternCache();
  const lowerSender = sender.toLowerCase();
  const lowerSubject = subject.toLowerCase();
  const lowerBody = body.toLowerCase();

  for (const provider of cache.upiProviders) {
    // Check email domains
    for (const domain of provider.emailDomains) {
      if (lowerSender.includes(domain.toLowerCase())) {
        return {
          providerName: provider.providerName,
          category: provider.category,
          confidence: 1.0,
        };
      }
    }

    // Check sender patterns
    for (const pattern of provider.senderPatterns) {
      try {
        const regex = new RegExp(pattern, 'i');
        if (regex.test(lowerSender)) {
          return {
            providerName: provider.providerName,
            category: provider.category,
            confidence: 0.9,
          };
        }
      } catch (error) {
        logger.warn(`Invalid sender pattern for ${provider.providerCode}: ${pattern}`, 'ExtractionUtils');
      }
    }

    // Check UPI handles in body
    for (const handle of provider.upiHandles) {
      if (lowerBody.includes(handle.toLowerCase())) {
        return {
          providerName: provider.providerName,
          category: provider.category,
          confidence: 0.95,
        };
      }
    }
  }

  return { providerName: null, category: 'Uncategorized', confidence: 0 };
}

/**
 * Normalize merchant name using database mappings
 */
export async function normalizeMerchant(rawMerchant: string): Promise<{
  normalized: string;
  category?: string;
  confidence: number;
}> {
  const cache = await getPatternCache();
  const lowerRaw = rawMerchant.toLowerCase();

  for (const mapping of cache.merchantMappings) {
    try {
      let isMatch = false;

      switch (mapping.matchType) {
        case 'exact':
          isMatch = lowerRaw === mapping.rawPattern.toLowerCase();
          break;

        case 'contains':
          isMatch = lowerRaw.includes(mapping.rawPattern.toLowerCase());
          break;

        case 'regex':
          const regex = new RegExp(mapping.rawPattern, 'i');
          isMatch = regex.test(rawMerchant);
          break;

        case 'domain':
          // Extract domain from email
          const domainMatch = rawMerchant.match(/@([a-z0-9.-]+)/i);
          if (domainMatch) {
            isMatch = domainMatch[1].toLowerCase().includes(mapping.rawPattern.toLowerCase());
          }
          break;
      }

      if (isMatch) {
        // Update match count (async, don't wait)
        MerchantMappingModel.findByIdAndUpdate(
          mapping._id,
          { $inc: { matchCount: 1 } }
        ).catch(() => {});

        return {
          normalized: mapping.normalizedName,
          category: mapping.category,
          confidence: mapping.confidence || 1.0,
        };
      }
    } catch (error: any) {
      logger.warn(`Merchant mapping failed for ${mapping.rawPattern}: ${error.message}`, 'ExtractionUtils');
    }
  }

  // Fallback: clean up raw merchant name
  const cleaned = rawMerchant
    .split('<')[0]
    .replace(/"/g, '')
    .replace(/@.*/, '')
    .trim();

  return {
    normalized: cleaned || 'Unknown',
    confidence: 0.3,
  };
}

/**
 * Extract all transaction references
 */
export async function extractAllReferences(text: string): Promise<string | null> {
  const types = ['transactionRef'];
  const results = [];

  for (const type of types) {
    const result = await extractField(text, type);
    if (result.value) {
      results.push(result.value);
    }
  }

  return results.length > 0 ? results[0] : null; // Return first match
}

/**
 * Extract account number
 */
export async function extractAccountNumber(text: string): Promise<string | null> {
  const result = await extractField(text, 'accountNumber');
  return result.value;
}

/**
 * Extract card number (last 4 digits)
 */
export async function extractCardNumber(text: string): Promise<string | null> {
  const result = await extractField(text, 'cardNumber');
  return result.value;
}

/**
 * Extract UPI ID
 */
export async function extractUPIId(text: string): Promise<string | null> {
  const result = await extractField(text, 'upiId');
  return result.value;
}

/**
 * Extract balance
 */
export async function extractBalance(text: string): Promise<number | null> {
  const result = await extractField(text, 'balance');
  if (result.value) {
    const numStr = result.value.replace(/,/g, '');
    const parsed = parseFloat(numStr);
    return isNaN(parsed) ? null : parsed;
  }
  return null;
}

/**
 * Force refresh pattern cache (call after updating patterns in DB)
 */
export async function refreshPatternCache() {
  patternCache = null;
  return getPatternCache();
}
