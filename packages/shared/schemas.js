import { z } from 'zod';
import { LIMITS, PATTERNS, MESSAGE_MOODS, DIGEST_OPTIONS } from './constants.js';

// ============ AUTH SCHEMAS ============

export const registerSchema = z.object({
  username: z
    .string()
    .min(LIMITS.USERNAME_MIN_LENGTH, 'Username must be at least 3 characters')
    .max(LIMITS.USERNAME_MAX_LENGTH, 'Username must be less than 30 characters')
    .regex(PATTERNS.USERNAME, 'Username can only contain letters, numbers, and underscores'),
  email: z
    .string()
    .email('Invalid email address'),
  password: z
    .string()
    .min(LIMITS.PASSWORD_MIN_LENGTH, 'Password must be at least 8 characters'),
  confirmPassword: z
    .string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email address'),
  password: z
    .string()
    .min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z
    .string()
    .min(1, 'Token is required'),
  password: z
    .string()
    .min(LIMITS.PASSWORD_MIN_LENGTH, 'Password must be at least 8 characters'),
  confirmPassword: z
    .string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// ============ USER SCHEMAS ============

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .max(LIMITS.DISPLAY_NAME_MAX_LENGTH, 'Display name too long')
    .optional(),
  bio: z
    .string()
    .max(LIMITS.BIO_MAX_LENGTH, 'Bio must be less than 160 characters')
    .optional(),
  customPrompt: z
    .string()
    .max(100, 'Custom prompt too long')
    .optional(),
  isActive: z
    .boolean()
    .optional(),
  optInLeaderboard: z
    .boolean()
    .optional(),
  notifPrefs: z.object({
    email: z.boolean().optional(),
    push: z.boolean().optional(),
    digest: z.enum([DIGEST_OPTIONS.OFF, DIGEST_OPTIONS.DAILY, DIGEST_OPTIONS.WEEKLY]).optional(),
  }).optional(),
});

// ============ MESSAGE SCHEMAS ============

export const sendMessageSchema = z.object({
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(LIMITS.MESSAGE_MAX_LENGTH, 'Message must be less than 500 characters'),
  mood: z
    .enum([MESSAGE_MOODS.DEFAULT, MESSAGE_MOODS.CURIOUS, MESSAGE_MOODS.FUNNY, MESSAGE_MOODS.SERIOUS])
    .default(MESSAGE_MOODS.DEFAULT),
  captchaToken: z
    .string()
    .min(1, 'Please complete the captcha'),
  honeypot: z
    .string()
    .max(0, 'Bot detected')
    .optional(),
});

export const replyMessageSchema = z.object({
  publicReply: z
    .string()
    .max(LIMITS.MESSAGE_MAX_LENGTH, 'Reply must be less than 500 characters'),
});

export const reactMessageSchema = z.object({
  reactionEmoji: z
    .string()
    .max(10, 'Invalid emoji'),
});

export const reportMessageSchema = z.object({
  reportReason: z
    .string()
    .min(10, 'Please provide a reason (at least 10 characters)')
    .max(500, 'Reason too long'),
});

// ============ PAGINATION SCHEMA ============

export const paginationSchema = z.object({
  cursor: z
    .string()
    .optional(),
  limit: z
    .number()
    .min(1)
    .max(50)
    .default(LIMITS.MESSAGES_PER_PAGE),
});
