import rateLimit from 'express-rate-limit';

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000; // 15 minutes

/**
 * General API rate limiter - 100 requests per 15 minutes
 */
export const generalLimiter = rateLimit({
  windowMs,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for auth endpoints - 5 requests per 15 minutes
 * Prevents brute force attacks
 */
export const authLimiter = rateLimit({
  windowMs,
  max: Number(process.env.RATE_LIMIT_AUTH_MAX) || 50,
  message: { success: false, message: 'Too many authentication attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

/**
 * Moderate rate limiter for file uploads - 10 requests per 15 minutes
 */
export const uploadLimiter = rateLimit({
  windowMs,
  max: Number(process.env.RATE_LIMIT_UPLOAD_MAX) || 50,
  message: { success: false, message: 'Too many upload requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Lenient rate limiter for admin endpoints - 200 requests per 15 minutes
 */
export const adminLimiter = rateLimit({
  windowMs,
  max: Number(process.env.RATE_LIMIT_ADMIN_MAX) || 200,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
