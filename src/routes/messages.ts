import express from 'express';
import { z } from 'zod';
import { Message } from '../models/Message';
import { auth } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Get messages by thread
router.get('/thread/:threadId', auth, async (req, res) => {
  try {
    const messages = await Message.find({ threadId: req.params.threadId })
      .sort({ createdAt: 1 });
    
    const response: ApiResponse = {
      success: true,
      data: { messages }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get messages by topic
router.get('/topic/:topic', auth, async (req, res) => {
  try {
    const { threadId } = req.query;
    const filter: any = { topic: req.params.topic };
    
    if (threadId) filter.threadId = threadId;

    const messages = await Message.find(filter).sort({ createdAt: -1 });
    
    const response: ApiResponse = {
      success: true,
      data: { messages }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get message by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { message }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Create new message
router.post('/', auth, async (req, res) => {
  try {
    const createSchema = z.object({
      threadId: z.string(),
      topic: z.enum(['homework', 'behavior', 'logistics']),
      to: z.array(z.string()),
      body: z.string().min(1),
      attachments: z.array(z.string()).optional()
    });

    const messageData = createSchema.parse(req.body);
    
    const message = new Message({
      ...messageData,
      from: (req as any).user._id,
      attachments: messageData.attachments || []
    });

    await message.save();

    const response: ApiResponse = {
      success: true,
      data: { message },
      message: 'Message sent successfully'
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

// Update message
router.put('/:id', auth, async (req, res) => {
  try {
    const updateSchema = z.object({
      body: z.string().min(1).optional(),
      attachments: z.array(z.string()).optional()
    });

    const updates = updateSchema.parse(req.body);
    
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as ApiResponse);
    }

    // Check if user is the message author
    if (message.from !== (req as any).user._id) {
      return res.status(403).json({
        success: false,
        error: 'You can only edit your own messages'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: { message },
      message: 'Message updated successfully'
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

// Delete message
router.delete('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      } as ApiResponse);
    }

    // Check if user is the message author
    if (message.from !== (req as any).user._id) {
      return res.status(403).json({
        success: false,
        error: 'You can only delete your own messages'
      } as ApiResponse);
    }

    await Message.findByIdAndDelete(req.params.id);

    const response: ApiResponse = {
      success: true,
      message: 'Message deleted successfully'
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    } as ApiResponse);
  }
});

// Get user's messages (sent and received)
router.get('/user/messages', auth, async (req, res) => {
  try {
    const userId = (req as any).user._id;
    
    const messages = await Message.find({
      $or: [
        { from: userId },
        { to: userId }
      ]
    }).sort({ createdAt: -1 });
    
    const response: ApiResponse = {
      success: true,
      data: { messages }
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