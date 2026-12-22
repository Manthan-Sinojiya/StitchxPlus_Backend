import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env from current directory, server directory, or workspace root
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'server', '.env') });
if (typeof __dirname !== 'undefined') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

const isTest = process.env.NODE_ENV === 'test';

const envSchema = z.object({
  PORT: z
    .string()
    .default('5000')
    .transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  MONGODB_URI: z
    .string({
      required_error: 'MONGODB_URI must be set in your .env file',
    })
    .min(1, 'MONGODB_URI cannot be empty')
    .default(() => (isTest ? 'mongodb://127.0.0.1:27017/stitchx_test' : '')),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  JWT_ACCESS_SECRET: z
    .string({
      required_error: 'JWT_ACCESS_SECRET must be set in your .env file',
    })
    .min(1, 'JWT_ACCESS_SECRET cannot be empty')
    .default(() => (isTest ? 'test_jwt_access_secret_key_12345' : '')),
  JWT_REFRESH_SECRET: z
    .string({
      required_error: 'JWT_REFRESH_SECRET must be set in your .env file',
    })
    .min(1, 'JWT_REFRESH_SECRET cannot be empty')
    .default(() => (isTest ? 'test_jwt_refresh_secret_key_67890' : '')),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  STRIPE_SECRET_KEY: z.string().default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  EMAIL_PROVIDER: z.string().default('mock'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 587)),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().default('demo_cloud'),
  CLOUDINARY_API_KEY: z.string().default('1234567890'),
  CLOUDINARY_API_SECRET: z.string().default('sample_secret'),
  COMPANY_NAME: z.string().optional(),
  COMPANY_BRAND: z.string().optional(),
  COMPANY_TAGLINE: z.string().optional(),
  COMPANY_STREET: z.string().optional(),
  COMPANY_CITY: z.string().optional(),
  COMPANY_STATE: z.string().optional(),
  COMPANY_PINCODE: z.string().optional(),
  COMPANY_COUNTRY: z.string().optional(),
  COMPANY_WEBSITE: z.string().optional(),
  COMPANY_GSTIN: z.string().optional(),
  COMPANY_PAN: z.string().optional(),
  COMPANY_EMAIL: z.string().optional(),
  COMPANY_PHONE: z.string().optional(),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Invalid environment variables:', _env.error.format());
  throw new Error(
    'Invalid environment variables. Please ensure all required credentials are set in .env',
  );
}

export const env = _env.data;
