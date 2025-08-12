import mongoose, { Schema, Document } from 'mongoose';
import { HomeworkStatus } from '../types';

export interface IHomeworkStatus extends Document {
  hwId: string;
  studentId: string;
  status: HomeworkStatus;
  updatedAt: Date;
}

const homeworkStatusSchema = new Schema<IHomeworkStatus>({
  hwId: {
    type: String,
    required: true,
    ref: 'Homework',
    index: true
  },
  studentId: {
    type: String,
    required: true,
    ref: 'Student',
    index: true
  },
  status: {
    type: String,
    enum: ['assigned', 'done_at_home', 'submitted_in_class'],
    default: 'assigned',
    required: true
  }
}, {
  timestamps: { createdAt: false, updatedAt: true }
});

// Compound indexes for efficient queries
homeworkStatusSchema.index({ hwId: 1, studentId: 1 }, { unique: true });
homeworkStatusSchema.index({ studentId: 1, status: 1 });

export const HomeworkStatus = mongoose.model<IHomeworkStatus>('HomeworkStatus', homeworkStatusSchema); 