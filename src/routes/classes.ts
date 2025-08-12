import express from 'express';
import { z } from 'zod';
import { Class } from '../models/Class';
import { auth, requireRole } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get all classes
router.get('/', auth, async (req, res) => {
  try {
    const { schoolId, teacherId } = req.query;
    const filter: any = {};
    
    if (schoolId) filter.schoolId = schoolId;
    if (teacherId) filter.teacherId = teacherId;

    const classes = await Class.find(filter);
    
    const response: ApiResponse = {
      success: true,
      data: { classes }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get class by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);
    
    if (!classData) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { class: classData }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create new class
router.post('/', auth, requireRole(['admin']), async (req, res) => {
  try {
    const createSchema = z.object({
      schoolId: z.string(),
      name: z.string().min(1).max(100),
      teacherId: z.string(),
      studentIds: z.array(z.string()).optional()
    });

    const classData = createSchema.parse(req.body);
    
    const newClass = new Class({
      ...classData,
      studentIds: classData.studentIds || []
    });

    await newClass.save();

    const response: ApiResponse = {
      success: true,
      data: { class: newClass },
      message: 'Class created successfully'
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

// Update class
router.put('/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const updateSchema = z.object({
      name: z.string().min(1).max(100).optional(),
      teacherId: z.string().optional(),
      studentIds: z.array(z.string()).optional()
    });

    const updates = updateSchema.parse(req.body);
    
    const classData = await Class.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!classData) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { class: classData },
      message: 'Class updated successfully'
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

// Delete class
router.delete('/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const classData = await Class.findByIdAndDelete(req.params.id);
    
    if (!classData) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      message: 'Class deleted successfully'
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