import mongoose, { Schema, Document } from 'mongoose';

export interface ICalendarEvent extends Document {
  title: string;
  description: string;
  type: 'exam' | 'ptm' | 'holiday' | 'sports' | 'academic' | 'other';
  startDate: Date;
  endDate: Date;
  allDay: boolean;
  location?: string;
  targetAudience: 'all' | 'teachers' | 'parents' | 'students';
  status: 'active' | 'cancelled' | 'completed';
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const calendarEventSchema = new Schema<ICalendarEvent>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['exam', 'ptm', 'holiday', 'sports', 'academic', 'other'],
    required: true,
    index: true
  },
  startDate: {
    type: Date,
    required: true,
    index: true
  },
  endDate: {
    type: Date,
    required: true,
    index: true
  },
  allDay: {
    type: Boolean,
    default: false
  },
  location: {
    type: String,
    trim: true
  },
  targetAudience: {
    type: String,
    enum: ['all', 'teachers', 'parents', 'students'],
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'completed'],
    default: 'active',
    index: true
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
calendarEventSchema.index({ startDate: 1, endDate: 1 });
calendarEventSchema.index({ status: 1, targetAudience: 1 });
calendarEventSchema.index({ type: 1, startDate: 1 });
calendarEventSchema.index({ createdBy: 1, startDate: -1 });

export const CalendarEvent = mongoose.model<ICalendarEvent>('CalendarEvent', calendarEventSchema);
