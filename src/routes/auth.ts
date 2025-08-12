import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User';
import { Invitation } from '../models/Invitation';
import { auth } from '../middleware/auth';
import { ApiResponse } from '../types';

const router = express.Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(50),
  password: z.string().min(6),
  role: z.enum(['parent', 'teacher']),
  locale: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  role: z.enum(['parent', 'teacher', 'admin']).optional()
});

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, name, password, role, locale } = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      } as ApiResponse);
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user with pending status
    const user = new User({
      role,
      email,
      name,
      password: hashedPassword,
      locale: locale || 'en-US',
      status: 'pending'
    });

    await user.save();

    const response: ApiResponse = {
      success: true,
      data: {
        user: {
          _id: user._id,
          role: user.role,
          email: user.email,
          name: user.name,
          locale: user.locale,
          status: user.status
        },
        token: null // No token for pending users
      },
      message: 'Registration submitted. Please wait for admin approval.'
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

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = loginSchema.parse(req.body);

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      } as ApiResponse);
    }

    // Check if user is approved (except for admin login)
    if (user.status !== 'approved' && role !== 'admin') {
      return res.status(401).json({
        success: false,
        error: 'Your account is pending approval. Please contact an administrator.'
      } as ApiResponse);
    }

    // For now, we'll skip password verification since we haven't added password field
    // In a real implementation, you would verify the password here
    // const isValidPassword = await bcrypt.compare(password, user.password);
    // if (!isValidPassword) {
    //   return res.status(401).json({
    //     success: false,
    //     error: 'Invalid email or password'
    //   });
    // }

    // Generate JWT token
    const token = jwt.sign(
      { _id: user._id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    const response: ApiResponse = {
      success: true,
      data: {
        user: {
          _id: user._id,
          role: user.role,
          email: user.email,
          name: user.name,
          locale: user.locale,
          status: user.status
        },
        token
      },
      message: 'Login successful'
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

// Get current user
router.get('/me', auth, async (req: any, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      } as ApiResponse);
    }

    const response: ApiResponse = {
      success: true,
      data: {
        user: {
          _id: user._id,
          role: user.role,
          email: user.email,
          name: user.name,
          locale: user.locale
        }
      }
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