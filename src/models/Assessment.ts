import mongoose, { Schema, Document } from 'mongoose';

export interface IAssessment extends Document {
  classId: string;
  title: string;
  date: Date;
  max: number;
  createdAt: Date;
  updatedAt: Date;
}

const assessmentSchema = new Schema<IAssessment>({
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
  date: {
    type: Date,
    required: true,
    index: true
  },
  max: {
    type: Number,
    required: true,
    min: 1
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
assessmentSchema.index({ classId: 1, date: 1 });
assessmentSchema.index({ classId: 1, createdAt: 1 });

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema); 