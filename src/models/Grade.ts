import mongoose, { Schema, Document } from 'mongoose';

export interface IGrade extends Document {
  assessmentId: string;
  studentId: string;
  score: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const gradeSchema = new Schema<IGrade>({
  assessmentId: {
    type: String,
    required: true,
    ref: 'Assessment',
    index: true
  },
  studentId: {
    type: String,
    required: true,
    ref: 'Student',
    index: true
  },
  score: {
    type: Number,
    required: true,
    min: 0
  },
  comment: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
gradeSchema.index({ assessmentId: 1, studentId: 1 }, { unique: true });
gradeSchema.index({ studentId: 1, createdAt: 1 });

export const Grade = mongoose.model<IGrade>('Grade', gradeSchema); 