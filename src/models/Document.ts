import mongoose, { Schema, model, models } from 'mongoose';

const DocumentSchema = new Schema({
    name: { type: String, required: true },
    type: { type: String, default: 'Invoice' }, // Invoice, ID Card, etc.
    status: { type: String, enum: ['processing', 'processed', 'failed'], default: 'processing' },
    url: { type: String },
    summary: { type: String },
    confidence: { type: Number, default: 0 },
    userId: { type: String, required: true }, // Auth Provider User ID (e.g. Google Sub or Email)
    metadata: { type: Object }, // Extracted JSON fields
    source: { type: String, default: 'upload' }, // upload, drive, dropbox, zip
    workflowId: { type: String }, // Which agent processed it
}, {
    timestamps: true,
});

// Prevent model overwrite on hot reload
const DocumentModel = models.Document || model('Document', DocumentSchema);

export default DocumentModel;
