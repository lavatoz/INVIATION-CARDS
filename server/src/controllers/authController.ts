import { Request, Response } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import prisma from '../config/db';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth';
import { sendPasswordResetEmail } from '../services/emailService';

const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
  phoneNumber: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Validation failed',
        errors: parseResult.error.format(),
      });
      return;
    }

    const { email, password, fullName, phoneNumber } = parseResult.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        phoneNumber: phoneNumber || null,
        role: 'OWNER',
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        createdAt: true,
      },
    });

    const token = signToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    res.status(201).json({
      success: true,
      message: 'Owner account registered successfully.',
      data: {
        user: newUser,
        token,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error?.message || 'An error occurred while creating the account.',
      ...(process.env.NODE_ENV !== 'production' || process.env.DEBUG === 'true'
        ? { details: error?.message, code: error?.code }
        : {}),
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Validation failed',
      });
      return;
    }

    const { email, password } = parseResult.data;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
      return;
    }

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phoneNumber: user.phoneNumber,
          role: user.role,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during authentication.',
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized.',
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile.',
    });
  }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
  // Stateless JWT tokens are cleared client-side
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

// --- FORGOT & RESET PASSWORD ---

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const RESET_RATE_WINDOW_MS = 15 * 60 * 1000;
const RESET_RATE_MAX_REQUESTS = 5;
const resetRateLimitMap = new Map<string, number[]>();

function isResetRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (resetRateLimitMap.get(key) || []).filter(
    (ts) => now - ts < RESET_RATE_WINDOW_MS
  );
  if (timestamps.length >= RESET_RATE_MAX_REQUESTS) {
    resetRateLimitMap.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  resetRateLimitMap.set(key, timestamps);
  return false;
}

function hashResetToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Invalid or missing reset token'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters long'),
});

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const clientIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      'unknown';

    if (isResetRateLimited(`ip:${clientIp}`)) {
      res.status(429).json({
        success: false,
        message: 'Too many password reset requests. Please try again in 15 minutes.',
      });
      return;
    }

    const parseResult = forgotPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Please enter a valid email address.',
      });
      return;
    }

    const { email } = parseResult.data;

    if (isResetRateLimited(`email:${email}`)) {
      res.status(429).json({
        success: false,
        message: 'Too many password reset requests for this email. Please try again later.',
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, fullName: true },
    });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        }),
      ]);

      try {
        await sendPasswordResetEmail(user.email, user.fullName, rawToken);
      } catch (emailErr) {
        console.error('[Auth] Failed to deliver password reset email.');
      }
    }

    // Generic response to prevent user enumeration
    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to process password reset request right now.',
    });
  }
};

export const validateResetToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const rawToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!rawToken || rawToken.length < 10) {
      res.status(400).json({
        success: false,
        message: 'This password reset link is invalid.',
      });
      return;
    }

    const tokenHash = hashResetToken(rawToken);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, expiresAt: true, usedAt: true },
    });

    if (!record) {
      res.status(400).json({
        success: false,
        message: 'This password reset link is invalid.',
      });
      return;
    }

    if (record.usedAt) {
      res.status(400).json({
        success: false,
        message: 'This password reset link has already been used.',
      });
      return;
    }

    if (record.expiresAt <= new Date()) {
      res.status(400).json({
        success: false,
        message: 'This password reset link has expired. Please request a new one.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Reset token is valid.',
    });
  } catch (error) {
    console.error('Validate reset token error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to verify reset link.',
    });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = resetPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Validation failed.',
      });
      return;
    }

    const { token: rawToken, newPassword } = parseResult.data;
    const tokenHash = hashResetToken(rawToken);

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, usedAt: true },
    });

    if (!record) {
      res.status(400).json({
        success: false,
        message: 'This password reset link is invalid.',
      });
      return;
    }

    if (record.usedAt) {
      res.status(400).json({
        success: false,
        message: 'This password reset link has already been used.',
      });
      return;
    }

    if (record.expiresAt <= new Date()) {
      res.status(400).json({
        success: false,
        message: 'This password reset link has expired. Please request a new one.',
      });
      return;
    }

    const passwordHash = await hashPassword(newPassword);

    const updated = await prisma.$transaction(async (tx) => {
      const claim = await tx.passwordResetToken.updateMany({
        where: { id: record.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claim.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      });

      // Invalidate any other unused reset tokens for this user
      await tx.passwordResetToken.updateMany({
        where: { userId: record.userId, usedAt: null },
        data: { usedAt: new Date() },
      });

      return true;
    });

    if (!updated) {
      res.status(400).json({
        success: false,
        message: 'This password reset link has already been used.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Your password has been reset successfully. You can now sign in.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Unable to reset password right now.',
    });
  }
};
