import express from 'express';
import { z } from 'zod';
import { Announcement } from '../models/Announcement';
import { CalendarEvent } from '../models/CalendarEvent';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

// Get announcements for teachers
router.get('/announcements', auth, requireRole(['teacher']), async (req, res) => {
  try {
    const announcements = await Announcement.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'teachers' }
      ],
      status: 'published'
    })
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Error fetching teacher announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements'
    });
  }
});

// Create announcement for teachers
router.post('/announcements', auth, requireRole(['teacher']), async (req, res) => {
  try {
    const announcementSchema = z.object({
      title: z.string().min(1, 'Title is required'),
      content: z.string().min(1, 'Content is required'),
      type: z.enum(['general', 'test', 'field_trip', 'achievement', 'reminder']),
      status: z.enum(['draft', 'published', 'archived'])
    });

    const validatedData = announcementSchema.parse(req.body);
    const teacherId = req.user?._id;
    
    const newAnnouncement = new Announcement({
      ...validatedData,
      targetAudience: 'all', // Teachers can create announcements for all
      createdBy: teacherId
    });

    await newAnnouncement.save();

    const populatedAnnouncement = await Announcement.findById(newAnnouncement._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: populatedAnnouncement
    });
  } catch (error: any) {
    console.error('Error creating teacher announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create announcement'
    });
  }
});

// Get calendar events for teachers
router.get('/calendar', auth, requireRole(['teacher']), async (req, res) => {
  try {
    const events = await CalendarEvent.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'teachers' }
      ],
      status: 'active'
    })
    .populate('createdBy', 'name email')
    .sort({ startDate: 1 });

    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Error fetching teacher calendar events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calendar events'
    });
  }
});

export default router;
