import mongoose, { Schema, Document } from 'mongoose';
import { MessageTopic } from '../types';

export interface IMessage extends Document {
  threadId: string;
  topic: MessageTopic;
  from: string;
  to: string[];
  body: string;
  attachments: string[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>({
  threadId: {
    type: String,
    required: true,
    index: true
  },
  topic: {
    type: String,
    enum: ['homework', 'behavior', 'logistics'],
    required: true,
    index: true
  },
  from: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  to: [{
    type: String,
    ref: 'User',
    required: true
  }],
  body: {
    type: String,
    required: true,
    trim: true
  },
  attachments: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Compound indexes for efficient queries
messageSchema.index({ threadId: 1, createdAt: 1 });
messageSchema.index({ topic: 1, threadId: 1 });
messageSchema.index({ from: 1, createdAt: 1 });
messageSchema.index({ to: 1, createdAt: 1 });

export const Message = mongoose.model<IMessage>('Message', messageSchema); 