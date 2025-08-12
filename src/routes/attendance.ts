import express from 'express';
import { z } from 'zod';
import { Attendance } from '../models/Attendance';
import { auth, requireRole } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get attendance records
router.get('/', auth, async (req, res) => {
  try {
    const { classId, studentId, date, startDate, endDate } = req.query;
    const filter: any = {};
    
    if (classId) filter.classId = classId;
    if (studentId) filter.studentId = studentId;
    if (date) filter.date = date;
    if (startDate && endDate) {
      filter.date = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const attendance = await Attendance.find(filter).sort({ date: -1 });
    
    const response: ApiResponse = {
      success: true,
      data: { attendance }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get attendance by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { attendance }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create attendance record
router.post('/', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const createSchema = z.object({
      classId: z.string(),
      studentId: z.string(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      status: z.enum(['present', 'absent', 'late']),
      reason: z.string().optional()
    });

    const attendanceData = createSchema.parse(req.body);
    
    // Check if attendance record already exists for this student and date
    const existingAttendance = await Attendance.findOne({
      classId: attendanceData.classId,
      studentId: attendanceData.studentId,
      date: attendanceData.date
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        error: 'Attendance record already exists for this student and date'
      } as ApiResponse);
    }

    const attendance = new Attendance(attendanceData);
    await attendance.save();

    const response: ApiResponse = {
      success: true,
      data: { attendance },
      message: 'Attendance record created successfully'
    };

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors
      } as ApiResponse);
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Update attendance record
router.put('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const updateSchema = z.object({
      status: z.enum(['present', 'absent', 'late']).optional(),
      reason: z.string().optional()
    });

    const updates = updateSchema.parse(req.body);
    
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { attendance },
      message: 'Attendance record updated successfully'
    };

    res.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors
      } as ApiResponse);
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Delete attendance record
router.delete('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      message: 'Attendance record deleted successfully'
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Bulk create attendance records
router.post('/bulk', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const bulkSchema = z.object({
      records: z.array(z.object({
        classId: z.string(),
        studentId: z.string(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        status: z.enum(['present', 'absent', 'late']),
        reason: z.string().optional()
      }))
    });

    const { records } = bulkSchema.parse(req.body);
    
    const attendanceRecords = records.map(record => new Attendance(record));
    await Attendance.insertMany(attendanceRecords);

    const response: ApiResponse = {
      success: true,
      message: `${records.length} attendance records created successfully`
    };

    res.status(201).json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors
      } as ApiResponse);
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

export default router; 