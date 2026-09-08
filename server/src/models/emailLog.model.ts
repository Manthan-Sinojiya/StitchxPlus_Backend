import { Schema, model, Document } from 'mongoose';

export interface IEmailLogDocument extends Document {
  recipient: string;
  subject: string;
  templateType: string;
  status: 'SENT' | 'FAILED';
  error?: string;
  sentBy?: string;
  contentSnippet?: string;
  createdAt: Date;
  updatedAt: Date;
}

const emailLogSchema = new Schema<IEmailLogDocument>(
  {
    recipient: { type: String, required: true, trim: true, lowercase: true, index: true },
    subject: { type: String, required: true },
    templateType: { type: String, default: 'custom', index: true },
    status: { type: String, enum: ['SENT', 'FAILED'], default: 'SENT', index: true },
    error: { type: String },
    sentBy: { type: String, default: 'system' },
    contentSnippet: { type: String },
  },
  { timestamps: true },
);

emailLogSchema.index({ createdAt: -1 });

export const EmailLogModel = model<IEmailLogDocument>('EmailLog', emailLogSchema);
