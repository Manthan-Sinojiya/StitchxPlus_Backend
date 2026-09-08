import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';

const isDevOrTest = env.NODE_ENV === 'development' || env.NODE_ENV === 'test';

/**
 * Standard global rate limiter for general API endpoints
 */
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 5000 : 2000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_REQUESTS',
      'Too many requests from this IP address, please try again after a few minutes.',
    );
  },
});

/**
 * Stricter rate limiter for general authentication routes
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 1000 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_AUTH_ATTEMPTS',
      'Too many authentication requests. Please try again after 15 minutes.',
    );
  },
});

/**
 * Rate limiter specifically for login and password-reset attempts
 */
export const sensitiveAuthRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 200 : 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_LOGIN_ATTEMPTS',
      'Too many authentication attempts. Please try again after 15 minutes for security reasons.',
    );
  },
});

/**
 * Rate limiter for checkout and payment operations to prevent card testing & duplicate orders
 */
export const checkoutRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 500 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_CHECKOUT_ATTEMPTS',
      'Too many checkout or payment attempts. Please try again after 15 minutes.',
    );
  },
});

/**
 * Rate limiter for coupon code validation to prevent brute-force discount searches
 */
export const couponRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDevOrTest ? 500 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_COUPON_ATTEMPTS',
      'Too many coupon attempts. Please try again after 15 minutes.',
    );
  },
});

/**
 * Rate limiter for custom email dispatches from admin routes
 */
export const emailRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: isDevOrTest ? 500 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      429,
      'TOO_MANY_EMAIL_REQUESTS',
      'Too many email sending requests. Please try again later.',
    );
  },
});

