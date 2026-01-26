import { Schema, model, models } from 'mongoose';

/**
 * BankPattern Model - Stores patterns for identifying Indian banks
 * Fully configurable - add new banks without code changes
 */
const BankPatternSchema = new Schema({
  bankCode: { type: String, required: true, unique: true }, // e.g., 'hdfc', 'icici', 'sbi'
  bankName: { type: String, required: true }, // Display name: 'HDFC Bank'
  emailDomains: { type: [String], default: [] }, // ['hdfcbank.com', 'hdfcbank.net']
  senderPatterns: { type: [String], default: [] }, // Regex patterns for sender email matching
  subjectKeywords: { type: [String], default: [] }, // Keywords in subject line
  bodyKeywords: { type: [String], default: [] }, // Keywords in email body
  category: { type: String, default: 'Banking' }, // Transaction category for this bank
  enabled: { type: Boolean, default: true }, // Can disable without deleting
  priority: { type: Number, default: 0 }, // Higher priority patterns checked first
  metadata: { type: Object, default: {} }, // Additional bank-specific config
}, {
  timestamps: true,
});

// Index for fast lookups
BankPatternSchema.index({ enabled: 1, priority: -1 });
BankPatternSchema.index({ bankCode: 1 });

const BankPatternModel = models.BankPattern || model('BankPattern', BankPatternSchema);

export default BankPatternModel;
