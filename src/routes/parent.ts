import express from 'express';
import { Announcement } from '../models/Announcement';
import { CalendarEvent } from '../models/CalendarEvent';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

// Get announcements for parents
router.get('/announcements', auth, requireRole(['parent']), async (req, res) => {
  try {
    const announcements = await Announcement.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'parents' }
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
    console.error('Error fetching parent announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements'
    });
  }
});

// Get calendar events for parents
router.get('/calendar', auth, requireRole(['parent']), async (req, res) => {
  try {
    const events = await CalendarEvent.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'parents' }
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
    console.error('Error fetching parent calendar events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calendar events'
    });
  }
});

export default router;
