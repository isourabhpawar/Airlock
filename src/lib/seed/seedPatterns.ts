/**
 * Seed Data Script - Populates initial extraction patterns
 * Run this once to initialize the database with default patterns
 * Can be re-run to update patterns (idempotent)
 */

import dbConnect from '../db';
import BankPatternModel from '../../models/BankPattern';
import UPIProviderModel from '../../models/UPIProvider';
import ExtractionPatternModel from '../../models/ExtractionPattern';
import MerchantMappingModel from '../../models/MerchantMapping';
import logger from '../logger';

export async function seedBankPatterns() {
  await dbConnect();

  const banks = [
    {
      bankCode: 'hdfc',
      bankName: 'HDFC Bank',
      emailDomains: ['hdfcbank.com', 'hdfcbank.net'],
      senderPatterns: ['hdfc', 'hdfcbank'],
      subjectKeywords: ['hdfc', 'hdfc bank'],
      bodyKeywords: ['hdfc bank', 'hdfc ltd'],
      category: 'Banking',
      priority: 10,
    },
    {
      bankCode: 'icici',
      bankName: 'ICICI Bank',
      emailDomains: ['icicibank.com'],
      senderPatterns: ['icici', 'icicibank'],
      subjectKeywords: ['icici', 'icici bank'],
      bodyKeywords: ['icici bank', 'icici ltd'],
      category: 'Banking',
      priority: 10,
    },
    {
      bankCode: 'sbi',
      bankName: 'State Bank of India',
      emailDomains: ['sbi.co.in', 'onlinesbi.com', 'sbmbank.co.in'],
      senderPatterns: ['\\bsbi\\b', 'state bank', 'sbm', 'onlinesbi'],
      subjectKeywords: ['sbi', 'state bank', 'sbm'],
      bodyKeywords: ['state bank of india', 'sbi', 'sbm bank'],
      category: 'Banking',
      priority: 10,
    },
    {
      bankCode: 'axis',
      bankName: 'Axis Bank',
      emailDomains: ['axisbank.com'],
      senderPatterns: ['axis', 'axisbank'],
      subjectKeywords: ['axis', 'axis bank'],
      bodyKeywords: ['axis bank'],
      category: 'Banking',
      priority: 10,
    },
    {
      bankCode: 'kotak',
      bankName: 'Kotak Mahindra Bank',
      emailDomains: ['kotak.com', 'kotakbank.com'],
      senderPatterns: ['kotak'],
      subjectKeywords: ['kotak'],
      bodyKeywords: ['kotak mahindra', 'kotak bank'],
      category: 'Banking',
      priority: 10,
    },
    {
      bankCode: 'indusind',
      bankName: 'IndusInd Bank',
      emailDomains: ['indusind.com'],
      senderPatterns: ['indusind'],
      subjectKeywords: ['indusind'],
      bodyKeywords: ['indusind bank'],
      category: 'Banking',
      priority: 9,
    },
    {
      bankCode: 'yes',
      bankName: 'YES Bank',
      emailDomains: ['yesbank.in'],
      senderPatterns: ['yes\\s*bank', 'yesbank'],
      subjectKeywords: ['yes bank'],
      bodyKeywords: ['yes bank'],
      category: 'Banking',
      priority: 9,
    },
    {
      bankCode: 'idfc',
      bankName: 'IDFC FIRST Bank',
      emailDomains: ['idfcfirstbank.com'],
      senderPatterns: ['idfc'],
      subjectKeywords: ['idfc'],
      bodyKeywords: ['idfc first bank', 'idfc bank'],
      category: 'Banking',
      priority: 9,
    },
  ];

  for (const bank of banks) {
    await BankPatternModel.findOneAndUpdate(
      { bankCode: bank.bankCode },
      bank,
      { upsert: true, new: true }
    );
  }

  logger.info(`Seeded ${banks.length} bank patterns`, 'SeedPatterns:banks');
}

export async function seedUPIProviders() {
  await dbConnect();

  const providers = [
    {
      providerCode: 'phonepe',
      providerName: 'PhonePe',
      emailDomains: ['phonepe.com'],
      senderPatterns: ['phonepe'],
      subjectKeywords: ['phonepe'],
      bodyKeywords: ['phonepe'],
      upiHandles: ['@ybl', '@axl'],
      category: 'Payment',
      priority: 10,
    },
    {
      providerCode: 'gpay',
      providerName: 'Google Pay',
      emailDomains: ['google.com'],
      senderPatterns: ['google\\s*pay', 'gpay', 'payments-noreply@google'],
      subjectKeywords: ['google pay', 'gpay'],
      bodyKeywords: ['google pay', 'g pay'],
      upiHandles: ['@okaxis', '@okicici', '@oksbi'],
      category: 'Payment',
      priority: 10,
    },
    {
      providerCode: 'paytm',
      providerName: 'Paytm',
      emailDomains: ['paytm.com'],
      senderPatterns: ['paytm'],
      subjectKeywords: ['paytm'],
      bodyKeywords: ['paytm payments bank'],
      upiHandles: ['@paytm'],
      category: 'Payment',
      priority: 10,
    },
    {
      providerCode: 'amazonpay',
      providerName: 'Amazon Pay',
      emailDomains: ['amazon.in', 'amazon.com'],
      senderPatterns: ['amazon\\s*pay'],
      subjectKeywords: ['amazon pay'],
      bodyKeywords: ['amazon pay'],
      upiHandles: ['@apl'],
      category: 'Payment',
      priority: 9,
    },
    {
      providerCode: 'bhim',
      providerName: 'BHIM',
      emailDomains: ['npci.org.in'],
      senderPatterns: ['bhim', 'npci'],
      subjectKeywords: ['bhim'],
      bodyKeywords: ['bhim upi'],
      upiHandles: [],
      category: 'Payment',
      priority: 9,
    },
  ];

  for (const provider of providers) {
    await UPIProviderModel.findOneAndUpdate(
      { providerCode: provider.providerCode },
      provider,
      { upsert: true, new: true }
    );
  }

  logger.info(`Seeded ${providers.length} UPI providers`, 'SeedPatterns:upi');
}

export async function seedExtractionPatterns() {
  await dbConnect();

  const patterns = [
    // Transaction Reference Patterns
    {
      patternName: 'utr_number',
      patternType: 'transactionRef',
      regexPattern: 'UTR[:\\s#]*([A-Z0-9]{12,22})',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'UTR (Unique Transaction Reference) number for NEFT/RTGS/IMPS',
      examples: ['UTR: ABC123456789012', 'UTR No: XYZ987654321098'],
      priority: 10,
      minLength: 12,
      maxLength: 22,
    },
    {
      patternName: 'rrn_number',
      patternType: 'transactionRef',
      regexPattern: 'RRN[:\\s#]*([\\d]{12})',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'RRN (Retrieval Reference Number) for UPI transactions',
      examples: ['RRN: 123456789012', 'RRN No: 987654321098'],
      priority: 10,
      minLength: 12,
      maxLength: 12,
    },
    {
      patternName: 'transaction_id_generic',
      patternType: 'transactionRef',
      regexPattern: '(?:transaction|txn)\\s*(?:id|no|number|#)[:\\s]*([A-Z0-9]+)',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Generic transaction ID',
      examples: ['Transaction ID: TXN123456', 'Txn No: 987654'],
      priority: 8,
      minLength: 6,
      maxLength: 30,
    },
    {
      patternName: 'order_id',
      patternType: 'transactionRef',
      regexPattern: 'order[:\\s#]*([A-Z0-9\\-]+)',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Order ID for e-commerce transactions',
      examples: ['Order #123-4567890-1234567', 'Order: ORD-2024-001'],
      priority: 7,
      minLength: 6,
      maxLength: 40,
    },
    {
      patternName: 'confirmation_number',
      patternType: 'transactionRef',
      regexPattern: 'confirmation[:\\s#]*([A-Z0-9]+)',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Confirmation number',
      examples: ['Confirmation #ABC123', 'Confirmation No: XYZ789'],
      priority: 6,
    },

    // Account Number Patterns
    {
      patternName: 'account_masked_x',
      patternType: 'accountNumber',
      regexPattern: '(?:account|a\\/c)[:\\s]+(?:\\*+)?([X*]{4,})(\\d{4})',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'Masked account number with X or * (XXXXXX1234)',
      examples: ['Account: XXXXXX1234', 'A/C ******5678'],
      priority: 10,
    },
    {
      patternName: 'account_ending',
      patternType: 'accountNumber',
      regexPattern: 'account\\s+ending\\s+(?:with\\s+)?(\\d{4})',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Account ending with last 4 digits',
      examples: ['Account ending with 1234', 'Account ending 5678'],
      priority: 9,
    },

    // Card Number Patterns
    {
      patternName: 'card_last_4',
      patternType: 'cardNumber',
      regexPattern: 'card[:\\s]+(?:\\*+)?(\\d{4})',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Card last 4 digits',
      examples: ['Card ****1234', 'Card: 5678'],
      priority: 10,
    },
    {
      patternName: 'card_ending',
      patternType: 'cardNumber',
      regexPattern: 'card\\s+ending\\s+(?:with\\s+)?(\\d{4})',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Card ending with last 4 digits',
      examples: ['Card ending with 1234'],
      priority: 9,
    },

    // UPI ID Patterns
    {
      patternName: 'upi_vpa',
      patternType: 'upiId',
      regexPattern: '([a-z0-9\\.\\-_]+@[a-z]+)',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'UPI VPA (Virtual Payment Address)',
      examples: ['user@okicici', 'john.doe@paytm', '9876543210@ybl'],
      priority: 10,
      validationPattern: '^[a-z0-9\\.\\-_]+@[a-z]+$',
    },

    // Transaction Type Patterns
    {
      patternName: 'debit_keywords',
      patternType: 'transactionType',
      regexPattern: '\\b(debited|debit|spent|paid|purchase|charged|payment\\s+made)\\b',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'Keywords indicating debit transaction',
      examples: ['Amount debited', 'You paid', 'Transaction successful'],
      priority: 10,
    },
    {
      patternName: 'credit_keywords',
      patternType: 'transactionType',
      regexPattern: '\\b(credited|credit|received|refund|cashback|reversed|deposit)\\b',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'Keywords indicating credit transaction',
      examples: ['Amount credited', 'Refund received', 'Cashback added'],
      priority: 10,
    },

    // Payment Medium Patterns
    {
      patternName: 'upi_transaction',
      patternType: 'paymentMedium',
      regexPattern: '\\b(UPI|NEFT|RTGS|IMPS|UPI\\s+transfer)\\b',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'UPI or bank transfer keywords',
      examples: ['UPI transaction', 'NEFT transfer', 'IMPS payment'],
      priority: 10,
    },
    {
      patternName: 'credit_card_transaction',
      patternType: 'paymentMedium',
      regexPattern: '\\b(credit\\s+card|card\\s+ending|visa|mastercard|amex|american\\s+express|rupay)\\b',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'Credit card transaction keywords',
      examples: ['Credit card payment', 'Visa card', 'Mastercard purchase'],
      priority: 10,
    },
    {
      patternName: 'debit_card_transaction',
      patternType: 'paymentMedium',
      regexPattern: '\\b(debit\\s+card|atm|pos|card\\s+purchase)\\b',
      regexFlags: 'i',
      extractionGroup: 0,
      description: 'Debit card transaction keywords',
      examples: ['Debit card', 'ATM withdrawal', 'POS purchase'],
      priority: 10,
    },

    // Balance Patterns
    {
      patternName: 'available_balance',
      patternType: 'balance',
      regexPattern: '(?:available|current)\\s+balance[:\\s]+[₹Rs.\\s]*([\\d,]+(?:\\.\\d{2})?)',
      regexFlags: 'i',
      extractionGroup: 1,
      description: 'Available balance after transaction',
      examples: ['Available Balance: ₹12,500.00', 'Current Balance Rs. 5000'],
      priority: 10,
    },
  ];

  for (const pattern of patterns) {
    await ExtractionPatternModel.findOneAndUpdate(
      { patternName: pattern.patternName },
      pattern,
      { upsert: true, new: true }
    );
  }

  logger.info(`Seeded ${patterns.length} extraction patterns`, 'SeedPatterns:extraction');
}

export async function seedMerchantMappings() {
  await dbConnect();

  const mappings = [
    // E-commerce
    { rawPattern: 'amazon', normalizedName: 'Amazon', matchType: 'contains', category: 'Shopping', priority: 10 },
    { rawPattern: 'flipkart', normalizedName: 'Flipkart', matchType: 'contains', category: 'Shopping', priority: 10 },
    { rawPattern: 'myntra', normalizedName: 'Myntra', matchType: 'contains', category: 'Shopping', priority: 10 },

    // Food Delivery
    { rawPattern: 'swiggy', normalizedName: 'Swiggy', matchType: 'contains', category: 'Food & Drink', priority: 10 },
    { rawPattern: 'zomato', normalizedName: 'Zomato', matchType: 'contains', category: 'Food & Drink', priority: 10 },

    // Transport
    { rawPattern: 'uber', normalizedName: 'Uber', matchType: 'contains', category: 'Transport', priority: 10 },
    { rawPattern: 'ola', normalizedName: 'Ola', matchType: 'contains', category: 'Transport', priority: 10 },

    // Travel
    { rawPattern: 'irctc', normalizedName: 'IRCTC', matchType: 'contains', category: 'Travel', priority: 10 },
    { rawPattern: 'makemytrip', normalizedName: 'MakeMyTrip', matchType: 'contains', category: 'Travel', priority: 10 },

    // Subscriptions
    { rawPattern: 'netflix', normalizedName: 'Netflix', matchType: 'contains', category: 'Subscription', priority: 10 },
    { rawPattern: 'spotify', normalizedName: 'Spotify', matchType: 'contains', category: 'Subscription', priority: 10 },
    { rawPattern: 'prime', normalizedName: 'Amazon Prime', matchType: 'contains', category: 'Subscription', priority: 9 },

    // UPI Providers
    { rawPattern: 'phonepe', normalizedName: 'PhonePe', matchType: 'contains', category: 'Payment', priority: 10 },
    { rawPattern: 'paytm', normalizedName: 'Paytm', matchType: 'contains', category: 'Payment', priority: 10 },
    { rawPattern: 'google\\s*pay', normalizedName: 'Google Pay', matchType: 'regex', category: 'Payment', priority: 10 },
  ];

  for (const mapping of mappings) {
    await MerchantMappingModel.findOneAndUpdate(
      { rawPattern: mapping.rawPattern },
      mapping,
      { upsert: true, new: true }
    );
  }

  logger.info(`Seeded ${mappings.length} merchant mappings`, 'SeedPatterns:merchants');
}

// Main seed function
export async function seedAllPatterns() {
  try {
    logger.info('Starting pattern seeding...', 'SeedPatterns');

    await seedBankPatterns();
    await seedUPIProviders();
    await seedExtractionPatterns();
    await seedMerchantMappings();

    logger.info('Pattern seeding completed successfully!', 'SeedPatterns');
  } catch (error: any) {
    logger.error(`Pattern seeding failed: ${error.message}`, 'SeedPatterns', {
      stack: error.stack
    });
    throw error;
  }
}
