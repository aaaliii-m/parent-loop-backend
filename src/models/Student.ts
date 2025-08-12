import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  schoolId: string;
  classId: string;
  firstName: string;
  lastName: string;
  dob: Date;
  guardianIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>({
  schoolId: {
    type: String,
    required: true,
    index: true
  },
  classId: {
    type: String,
    required: true,
    ref: 'Class',
    index: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  dob: {
    type: Date,
    required: true
  },
  guardianIds: [{
    type: String,
    ref: 'User',
    required: true
  }]
}, {
  timestamps: true
});

// Compound indexes for efficient queries
studentSchema.index({ schoolId: 1, classId: 1 });
studentSchema.index({ guardianIds: 1 });
studentSchema.index({ firstName: 1, lastName: 1 });

export const Student = mongoose.model<IStudent>('Student', studentSchema); 