import { Request, Response } from "express";

import rateLimit from "express-rate-limit";

const rateLimitHandler =
  (errorMessage: string) => (request: Request, response: Response) => {
    response.status(429).json({
      message:
        errorMessage ||
        response.locals.rateLimit?.message ||
        "Too many requests, please try again later.",
    });
  };

// Global rate limiter for all routes
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000, // Limit each IP to 2000 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler(
    "🚫 Too many requests, please try again after 15 minutes"
  ),
});

// Create a limiter for registration attempts
export const registerLimiter = rateLimit({
  windowMs: 5 * 1000, // 5 seconds window
  // windowMs: 15 * 60 * 1000, // 15 minutes window
  standardHeaders: true,
  legacyHeaders: false,
  max: 100, // limit each IP to 100 registration attempts per window
  handler: rateLimitHandler(
    "🚫 Too many registration attempts, please try again after 15 minutes"
  ),
});

// Create a limiter for login attempts
export const loginLimiter = rateLimit({
  windowMs: 5 * 1000, // 5 seconds window
  // windowMs: 15 * 60 * 1000, // 15 minutes window
  standardHeaders: true,
  legacyHeaders: false,
  max: 100, // limit each IP to 100 login attempts per window
  handler: rateLimitHandler(
    "🚫 Too many login attempts, please try again after 15 minutes"
  ),
});

// Interview links sent from the company's Gmail for a stored application.
// Only recruiters sending from their own Gmail are not limited.
export const interviewLinkEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (request) => !!request.user && !request.body?.jobApplicationId,
  handler: rateLimitHandler(
    "🚫 Too many emails requested, please try again later"
  ),
});
