import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Valid email address required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['CUSTOMER', 'ADMIN', 'STAFF']).optional(),
    phone: z
      .string()
      .optional()
      .refine((val) => !val || /^[+]?[0-9]{7,15}$/.test(val.replace(/[\s\-()]/g, '')), {
        message: 'Phone number must contain only numbers (7 to 15 digits)',
      }),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email address required'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email address required'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Verification token is required'),
  }),
});
