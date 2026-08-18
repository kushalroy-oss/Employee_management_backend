import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/responseHandler.js';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  // Handle Zod validation errors (from your validators)
  if (err instanceof ZodError) {
    const messages = err.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
    return sendError(res, `Validation error: ${messages}`, 400);
  }

  // Handle regular errors (like "Email already registered")
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  sendError(res, message, statusCode);
};