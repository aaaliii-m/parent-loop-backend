import mongoose, { Schema, Document } from 'mongoose';

export interface IClass extends Document {
  schoolId: string;
  name: string;
  teacherId: string;
  studentIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

const classSchema = new Schema<IClass>({
  schoolId: {
    type: String,
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  teacherId: {
    type: String,
    required: true,
    ref: 'User',
    index: true
  },
  studentIds: [{
    type: String,
    ref: 'Student'
  }]
}, {
  timestamps: true
});

// Compound indexes for efficient queries
classSchema.index({ schoolId: 1, teacherId: 1 });
classSchema.index({ teacherId: 1 });

export const Class = mongoose.model<IClass>('Class', classSchema); 