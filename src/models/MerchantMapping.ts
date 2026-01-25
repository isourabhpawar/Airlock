import { Schema, model, models } from 'mongoose';

/**
 * MerchantMapping Model - Maps raw merchant names to normalized names
 * Learns from user corrections and email patterns
 */
const MerchantMappingSchema = new Schema({
  rawPattern: { type: String, required: true }, // Raw text to match (can be regex)
  normalizedName: { type: String, required: true }, // Clean merchant name
  matchType: {
    type: String,
    enum: ['exact', 'contains', 'regex', 'domain'],
    default: 'contains'
  },
  category: { type: String }, // Suggested category for this merchant
  priority: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },

  // Learning/Stats
  matchCount: { type: Number, default: 0 }, // How many times this pattern matched
  userCorrected: { type: Boolean, default: false }, // Was this learned from user correction?
  confidence: { type: Number, default: 1.0 }, // 0.0-1.0

  // Context
  emailDomain: { type: String }, // If specific to sender domain
  transactionType: { type: String }, // If specific to debit/credit

  metadata: { type: Object, default: {} },
}, {
  timestamps: true,
});

MerchantMappingSchema.index({ enabled: 1, priority: -1, confidence: -1 });
MerchantMappingSchema.index({ rawPattern: 1 });
MerchantMappingSchema.index({ normalizedName: 1 });

const MerchantMappingModel = models.MerchantMapping || model('MerchantMapping', MerchantMappingSchema);

export default MerchantMappingModel;
