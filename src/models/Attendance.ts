import mongoose, { Schema, Document } from 'mongoose';
import { AttendanceStatus } from '../types';

export interface IAttendance extends Document {
  classId: string;
  studentId: string;
  date: string; // YYYY-MM-DD format
  status: AttendanceStatus;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>({
  classId: {
    type: String,
    required: true,
    ref: 'Class',
    index: true
  },
  studentId: {
    type: String,
    required: true,
    ref: 'Student',
    index: true
  },
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD format
    index: true
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late'],
    required: true
  },
  reason: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
attendanceSchema.index({ classId: 1, date: 1 });
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ classId: 1, studentId: 1, date: 1 }, { unique: true });

export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema); 