import express from 'express';
import { z } from 'zod';
import { Assessment } from '../models/Assessment';
import { auth, requireRole } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get all assessments for a class
router.get('/', auth, async (req, res) => {
  try {
    const { classId } = req.query;
    const filter: any = {};
    
    if (classId) filter.classId = classId;

    const assessments = await Assessment.find(filter).sort({ date: -1 });
    
    const response: ApiResponse = {
      success: true,
      data: { assessments }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get assessment by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({
        success: false,
        error: 'Assessment not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { assessment }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create new assessment
router.post('/', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const createSchema = z.object({
      classId: z.string(),
      title: z.string().min(1).max(200),
      date: z.string().datetime(),
      max: z.number().min(1)
    });

    const assessmentData = createSchema.parse(req.body);
    
    const assessment = new Assessment({
      ...assessmentData,
      date: new Date(assessmentData.date)
    });

    await assessment.save();

    const response: ApiResponse = {
      success: true,
      data: { assessment },
      message: 'Assessment created successfully'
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

// Update assessment
router.put('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const updateSchema = z.object({
      title: z.string().min(1).max(200).optional(),
      date: z.string().datetime().optional(),
      max: z.number().min(1).optional()
    });

    const updates = updateSchema.parse(req.body);
    
    if (updates.date) {
      updates.date = new Date(updates.date);
    }

    const assessment = await Assessment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!assessment) {
      return res.status(404).json({
        success: false,
        error: 'Assessment not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { assessment },
      message: 'Assessment updated successfully'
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

// Delete assessment
router.delete('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const assessment = await Assessment.findByIdAndDelete(req.params.id);
    
    if (!assessment) {
      return res.status(404).json({
        success: false,
        error: 'Assessment not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      message: 'Assessment deleted successfully'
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