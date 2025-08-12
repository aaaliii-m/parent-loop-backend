import mongoose, { Schema, Document } from 'mongoose';

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  type: 'general' | 'urgent' | 'event';
  targetAudience: 'all' | 'teachers' | 'parents';
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new Schema<IAnnouncement>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['general', 'urgent', 'event'],
    required: true,
    index: true
  },
  targetAudience: {
    type: String,
    enum: ['all', 'teachers', 'parents'],
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
    index: true
  },
  publishedAt: {
    type: Date
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
announcementSchema.index({ status: 1, targetAudience: 1 });
announcementSchema.index({ type: 1, createdAt: -1 });
announcementSchema.index({ createdBy: 1, createdAt: -1 });

export const Announcement = mongoose.model<IAnnouncement>('Announcement', announcementSchema);
