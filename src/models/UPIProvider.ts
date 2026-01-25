import { Schema, model, models } from 'mongoose';

/**
 * UPIProvider Model - Stores patterns for UPI payment providers
 * Fully configurable - add new providers without code changes
 */
const UPIProviderSchema = new Schema({
  providerCode: { type: String, required: true, unique: true }, // e.g., 'phonepe', 'gpay'
  providerName: { type: String, required: true }, // Display name: 'PhonePe'
  emailDomains: { type: [String], default: [] }, // ['phonepe.com']
  senderPatterns: { type: [String], default: [] }, // Regex patterns for sender
  subjectKeywords: { type: [String], default: [] }, // Keywords in subject
  bodyKeywords: { type: [String], default: [] }, // Keywords in body
  upiHandles: { type: [String], default: [] }, // ['@ybl', '@paytm', '@okaxis'] - UPI handles
  category: { type: String, default: 'Payment' }, // Default category
  enabled: { type: Boolean, default: true },
  priority: { type: Number, default: 0 },
  metadata: { type: Object, default: {} },
}, {
  timestamps: true,
});

UPIProviderSchema.index({ enabled: 1, priority: -1 });
UPIProviderSchema.index({ providerCode: 1 });

const UPIProviderModel = models.UPIProvider || model('UPIProvider', UPIProviderSchema);

export default UPIProviderModel;
