import express from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { Student } from '../models/Student';
import { Class } from '../models/Class';
import { Homework } from '../models/Homework';
import { Attendance } from '../models/Attendance';
import { Announcement } from '../models/Announcement';
import { CalendarEvent } from '../models/CalendarEvent';
import { auth, requireRole } from '../middleware/auth';

const router = express.Router();

// Get pending users for approval
router.get('/pending-users', auth, requireRole(['admin']), async (req, res) => {
  try {
    const pendingUsers = await User.find({ 
      status: 'pending',
      role: { $in: ['parent', 'teacher'] }
    }).select('-password').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: pendingUsers
    });
  } catch (error) {
    console.error('Error fetching pending users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending users'
    });
  }
});

// Approve a user
router.put('/users/:userId/approve', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user?._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'User is not pending approval'
      });
    }

    user.status = 'approved';
    user.approvedBy = adminId;
    user.approvedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'User approved successfully',
      data: user
    });
  } catch (error) {
    console.error('Error approving user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve user'
    });
  }
});

// Reject a user
router.put('/users/:userId/reject', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user?._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'User is not pending approval'
      });
    }

    user.status = 'rejected';
    user.approvedBy = adminId;
    user.approvedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'User rejected successfully',
      data: user
    });
  } catch (error) {
    console.error('Error rejecting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject user'
    });
  }
});

// Disable a user
router.put('/users/:userId/disable', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user?._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.status = 'suspended';
    user.approvedBy = adminId;
    user.approvedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'User disabled successfully',
      data: user
    });
  } catch (error) {
    console.error('Error disabling user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to disable user'
    });
  }
});

// Delete a user
router.delete('/users/:userId', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
});

// Get all users (admin only)
router.get('/users', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { status, role, page = 1, limit = 20 } = req.query;
    
    const filter: any = {};
    if (status) filter.status = status;
    if (role) filter.role = role;

    const skip = (Number(page) - 1) * Number(limit);
    
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

// Dashboard stats endpoint
router.get('/dashboard-stats', auth, requireRole(['admin']), async (req, res) => {
  try {
    // Get pending approvals
    const pendingApprovals = await User.countDocuments({ status: 'pending' });
    
    // Get teacher stats
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const activeTeachers = await User.countDocuments({ 
      role: 'teacher', 
      status: 'approved'
    });
    
    // Get parent and student stats
    const linkedParents = await User.countDocuments({ role: 'parent', status: 'approved' });
    const totalStudents = await Student.countDocuments();
    
    // Get homework stats (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const homeworkPosted = await Homework.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    // Get attendance stats for today
    const today = new Date().toISOString().split('T')[0];
    const attendanceSubmitted = await Attendance.countDocuments({ date: today });
    const totalClasses = await Class.countDocuments();
    
    // Mock notification stats (in real app, these would come from notification service)
    const emailDelivered = 150;
    const emailFailed = 3;
    const pushNotifications = 89;
    
    // Mock consent coverage (in real app, this would be calculated from consent records)
    const consentCoverage = 95;
    
    // Mock upcoming events and announcements
    const upcomingEvents = 3;
    const scheduledAnnouncements = 2;
    
    res.json({
      success: true,
      data: {
        pendingApprovals,
        activeTeachers,
        totalTeachers,
        linkedParents,
        totalStudents,
        homeworkPosted,
        attendanceSubmitted,
        totalClasses,
        emailDelivered,
        emailFailed,
        pushNotifications,
        consentCoverage,
        upcomingEvents,
        scheduledAnnouncements
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Announcements routes
const announcementSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  type: z.enum(['general', 'urgent', 'event']),
  targetAudience: z.enum(['all', 'teachers', 'parents']),
  status: z.enum(['draft', 'published', 'archived'])
});

// Get all announcements
router.get('/announcements', auth, requireRole(['admin']), async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch announcements'
    });
  }
});

// Create announcement
router.post('/announcements', auth, requireRole(['admin']), async (req, res) => {
  try {
    const validatedData = announcementSchema.parse(req.body);
    const adminId = req.user?._id;
    
    const newAnnouncement = new Announcement({
      ...validatedData,
      createdBy: adminId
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
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create announcement'
    });
  }
});

// Update announcement
router.put('/announcements/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = announcementSchema.parse(req.body);
    
    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    Object.assign(announcement, validatedData);
    await announcement.save();

    const updatedAnnouncement = await Announcement.findById(id)
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: updatedAnnouncement
    });
  } catch (error: any) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update announcement'
    });
  }
});

// Delete announcement
router.delete('/announcements/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const announcement = await Announcement.findByIdAndDelete(id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error: any) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete announcement'
    });
  }
});

// Publish announcement
router.put('/announcements/:id/publish', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    announcement.status = 'published';
    announcement.publishedAt = new Date();
    await announcement.save();

    const updatedAnnouncement = await Announcement.findById(id)
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      message: 'Announcement published successfully',
      data: updatedAnnouncement
    });
  } catch (error: any) {
    console.error('Error publishing announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to publish announcement'
    });
  }
});

// Calendar events routes
const calendarEventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['exam', 'ptm', 'holiday', 'sports', 'academic', 'other']),
  startDate: z.string(),
  endDate: z.string(),
  allDay: z.boolean(),
  location: z.string().optional(),
  targetAudience: z.enum(['all', 'teachers', 'parents', 'students']),
  status: z.enum(['active', 'cancelled', 'completed'])
});

// Get all calendar events
router.get('/calendar-events', auth, requireRole(['admin']), async (req, res) => {
  try {
    const events = await CalendarEvent.find()
      .populate('createdBy', 'name email')
      .sort({ startDate: 1 });

    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calendar events'
    });
  }
});

// Create calendar event
router.post('/calendar-events', auth, requireRole(['admin']), async (req, res) => {
  try {
    const validatedData = calendarEventSchema.parse(req.body);
    const adminId = req.user?._id;
    
    const newEvent = new CalendarEvent({
      ...validatedData,
      startDate: new Date(validatedData.startDate),
      endDate: new Date(validatedData.endDate),
      createdBy: adminId
    });

    await newEvent.save();

    const populatedEvent = await CalendarEvent.findById(newEvent._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: populatedEvent
    });
  } catch (error: any) {
    console.error('Error creating calendar event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create calendar event'
    });
  }
});

// Update calendar event
router.put('/calendar-events/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = calendarEventSchema.parse(req.body);
    
    const event = await CalendarEvent.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    Object.assign(event, {
      ...validatedData,
      startDate: new Date(validatedData.startDate),
      endDate: new Date(validatedData.endDate)
    });
    await event.save();

    const updatedEvent = await CalendarEvent.findById(id)
      .populate('createdBy', 'name email');

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: updatedEvent
    });
  } catch (error: any) {
    console.error('Error updating calendar event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update calendar event'
    });
  }
});

// Delete calendar event
router.delete('/calendar-events/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    const event = await CalendarEvent.findByIdAndDelete(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error: any) {
    console.error('Error deleting calendar event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete calendar event'
    });
  }
});

export default router; 