import express from 'express';
import { z } from 'zod';
import { Student } from '../models/Student';
import { auth, requireRole } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get all students
router.get('/', auth, async (req, res) => {
  try {
    const { classId, schoolId } = req.query;
    const filter: any = {};
    
    if (classId) filter.classId = classId;
    if (schoolId) filter.schoolId = schoolId;

    const students = await Student.find(filter);
    
    const response: ApiResponse = {
      success: true,
      data: { students }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get student by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { student }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create new student
router.post('/', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    const createSchema = z.object({
      schoolId: z.string(),
      classId: z.string(),
      firstName: z.string().min(1).max(50),
      lastName: z.string().min(1).max(50),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      guardianIds: z.array(z.string())
    });

    const studentData = createSchema.parse(req.body);
    
    const student = new Student({
      ...studentData,
      dob: new Date(studentData.dob)
    });

    await student.save();

    const response: ApiResponse = {
      success: true,
      data: { student },
      message: 'Student created successfully'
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

// Update student
router.put('/:id', auth, requireRole(['admin', 'teacher']), async (req, res) => {
  try {
    const updateSchema = z.object({
      firstName: z.string().min(1).max(50).optional(),
      lastName: z.string().min(1).max(50).optional(),
      dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      guardianIds: z.array(z.string()).optional()
    });

    const updates = updateSchema.parse(req.body);
    
    if (updates.dob) {
      updates.dob = new Date(updates.dob);
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { student },
      message: 'Student updated successfully'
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

// Delete student
router.delete('/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      message: 'Student deleted successfully'
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

export default router; 