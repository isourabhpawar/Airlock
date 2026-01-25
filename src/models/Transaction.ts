import { Schema, model, models } from 'mongoose';

const TransactionSchema = new Schema({
    userId: { type: String, required: true },
    date: { type: String }, // YYYY-MM-DD
    merchant: { type: String },
    amount: { type: Number },
    currency: { type: String, default: 'INR' }, // INR, USD, EUR, etc.
    category: { type: String },
    source: { type: String }, // 'Gmail', 'Manual'
    emailId: { type: String, unique: true }, // Gmail Message ID to prevent dupes
    status: { type: String, default: 'verified' },

    // Enhanced transaction fields (configurable extraction)
    transactionType: {
        type: String,
        enum: ['debit', 'credit', 'unknown'],
        default: 'unknown'
    },
    paymentMedium: {
        type: String,
        enum: ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet', 'Cash', 'Cheque', 'Unknown'],
        default: 'Unknown'
    },
    accountNumber: { type: String }, // Masked: XXXXXX1234
    cardType: { type: String }, // Visa, Mastercard, RuPay, Amex
    transactionRef: { type: String }, // UTR/RRN/Order ID/Confirmation #
    upiId: { type: String }, // UPI VPA (user@bank)
    merchantCategory: { type: String }, // MCC or business category
    availableBalance: { type: Number }, // Balance after transaction

    // Full email content for future reprocessing
    emailContent: {
        subject: { type: String },
        from: { type: String },
        to: { type: String },
        date: { type: Date },
        snippet: { type: String },
        bodyPlain: { type: String }, // Full plain text body
        bodyHtml: { type: String }, // Full HTML body
        attachments: [{
            filename: String,
            mimeType: String,
            size: Number,
            attachmentId: String
        }]
    },

    // Extraction audit trail
    extractionData: {
        method: {
            type: String,
            enum: ['ai', 'pattern-match', 'hybrid', 'manual'],
            default: 'pattern-match'
        },
        confidence: { type: Number, default: 0 }, // 0.0-1.0 overall confidence
        fieldConfidence: { type: Object, default: {} }, // Per-field confidence scores
        patternsMatched: { type: [String], default: [] }, // Which patterns matched
        alternativeValues: { type: Object, default: {} }, // Other possible values found
        processingTime: { type: Number }, // Milliseconds
        errors: { type: [String], default: [] } // Any extraction errors/warnings
    },

    // AI-powered classification fields
    emailType: { type: String }, // 'invoice', 'receipt', 'payment_confirmation', etc.
    subTypes: { type: [String], default: [] }, // ['payment', 'subscription']
    aiConfidence: { type: Number }, // 0.0 to 1.0
    classificationMethod: { type: String, default: 'rule-based' }, // 'ai' | 'rule-based'

    // Legacy metadata (keeping for backward compatibility)
    metadata: {
        type: Object,
        default: {}
    },
}, {
    timestamps: true,
});

const TransactionModel = models.Transaction || model('Transaction', TransactionSchema);

export default TransactionModel;
