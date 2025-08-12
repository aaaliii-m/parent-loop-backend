import mongoose, { Schema, Document } from 'mongoose';

export interface IHomework extends Document {
  classId: string;
  title: string;
  instructions: string;
  dueAt: Date;
  attachments: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const homeworkSchema = new Schema<IHomework>({
  classId: {
    type: String,
    required: true,
    ref: 'Class',
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  instructions: {
    type: String,
    required: true,
    trim: true
  },
  dueAt: {
    type: Date,
    required: true,
    index: true
  },
  attachments: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
homeworkSchema.index({ classId: 1, dueAt: 1 });
homeworkSchema.index({ createdBy: 1, createdAt: 1 });

export const Homework = mongoose.model<IHomework>('Homework', homeworkSchema); 