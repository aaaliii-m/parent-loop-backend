import express from 'express';
import { z } from 'zod';
import { Homework } from '../models/Homework';
import { HomeworkStatus } from '../models/HomeworkStatus';
import { auth, requireRole } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get all homework for a class
router.get('/', auth, async (req, res) => {
  try {
    const { classId, createdBy } = req.query;
    const filter: any = {};
    
    if (classId) filter.classId = classId;
    if (createdBy) filter.createdBy = createdBy;

    const homework = await Homework.find(filter).sort({ createdAt: -1 });
    
    const response: ApiResponse = {
      success: true,
      data: { homework }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get homework by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const homework = await Homework.findById(req.params.id);
    
    if (!homework) {
      return res.status(404).json({
        success: false,
        error: 'Homework not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { homework }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create new homework
router.post('/', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const createSchema = z.object({
      classId: z.string(),
      title: z.string().min(1).max(200),
      instructions: z.string().min(1),
      dueAt: z.string().datetime(),
      attachments: z.array(z.string()).optional()
    });

    const homeworkData = createSchema.parse(req.body);
    
    const homework = new Homework({
      ...homeworkData,
      dueAt: new Date(homeworkData.dueAt),
      createdBy: (req as any).user._id,
      attachments: homeworkData.attachments || []
    });

    await homework.save();

    const response: ApiResponse = {
      success: true,
      data: { homework },
      message: 'Homework created successfully'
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

// Update homework
router.put('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const updateSchema = z.object({
      title: z.string().min(1).max(200).optional(),
      instructions: z.string().min(1).optional(),
      dueAt: z.string().datetime().optional(),
      attachments: z.array(z.string()).optional()
    });

    const updates = updateSchema.parse(req.body);
    
    if (updates.dueAt) {
      updates.dueAt = new Date(updates.dueAt);
    }

    const homework = await Homework.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!homework) {
      return res.status(404).json({
        success: false,
        error: 'Homework not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { homework },
      message: 'Homework updated successfully'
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

// Delete homework
router.delete('/:id', auth, requireRole(['teacher', 'admin']), async (req, res) => {
  try {
    const homework = await Homework.findByIdAndDelete(req.params.id);
    
    if (!homework) {
      return res.status(404).json({
        success: false,
        error: 'Homework not found'
      } as ApiResponse);
    }

    // Also delete related homework status entries
    await HomeworkStatus.deleteMany({ hwId: req.params.id });

    const response: ApiResponse = {
      success: true,
      message: 'Homework deleted successfully'
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get homework status for a student
router.get('/:id/status/:studentId', auth, async (req, res) => {
  try {
    const status = await HomeworkStatus.findOne({
      hwId: req.params.id,
      studentId: req.params.studentId
    });

    const response: ApiResponse = {
      success: true,
      data: { status: status || { status: 'assigned' } }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Update homework status for a student
router.put('/:id/status/:studentId', auth, async (req, res) => {
  try {
    const updateSchema = z.object({
      status: z.enum(['assigned', 'done_at_home', 'submitted_in_class'])
    });

    const { status } = updateSchema.parse(req.body);

    const homeworkStatus = await HomeworkStatus.findOneAndUpdate(
      {
        hwId: req.params.id,
        studentId: req.params.studentId
      },
      {
        hwId: req.params.id,
        studentId: req.params.studentId,
        status
      },
      { upsert: true, new: true }
    );

    const response: ApiResponse = {
      success: true,
      data: { status: homeworkStatus },
      message: 'Homework status updated successfully'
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

export default router; 