import { Schema, model, models } from 'mongoose';

/**
 * ExtractionPattern Model - Stores regex patterns for field extraction
 * Fully configurable - update patterns without code deployment
 */
const ExtractionPatternSchema = new Schema({
  patternName: { type: String, required: true, unique: true }, // e.g., 'utr_number', 'account_masked'
  patternType: {
    type: String,
    required: true,
    enum: [
      'transactionRef',     // UTR, RRN, Order ID, etc.
      'accountNumber',      // Masked account numbers
      'cardNumber',         // Card last 4 digits
      'upiId',             // UPI VPA
      'amount',            // Amount patterns
      'currency',          // Currency detection
      'transactionType',   // Debit/Credit detection
      'paymentMedium',     // UPI, Card, etc.
      'balance',           // Available balance
      'merchantName',      // Merchant extraction
      'custom'             // Custom patterns
    ]
  },
  regexPattern: { type: String, required: true }, // Actual regex as string
  regexFlags: { type: String, default: 'i' }, // 'i', 'gi', 'gim', etc.
  extractionGroup: { type: Number, default: 1 }, // Which capture group to extract (0 = full match)
  description: { type: String }, // Human-readable description
  examples: { type: [String], default: [] }, // Example text that should match
  priority: { type: Number, default: 0 }, // Higher priority tried first
  enabled: { type: Boolean, default: true },

  // Validation
  minLength: { type: Number }, // Minimum length of extracted value
  maxLength: { type: Number }, // Maximum length
  validationPattern: { type: String }, // Additional validation regex

  // Context
  contextRequired: { type: [String], default: [] }, // Keywords that must appear nearby
  contextProhibited: { type: [String], default: [] }, // Keywords that must NOT appear

  metadata: { type: Object, default: {} },
}, {
  timestamps: true,
});

ExtractionPatternSchema.index({ patternType: 1, enabled: 1, priority: -1 });
ExtractionPatternSchema.index({ patternName: 1 });

const ExtractionPatternModel = models.ExtractionPattern || model('ExtractionPattern', ExtractionPatternSchema);

export default ExtractionPatternModel;
