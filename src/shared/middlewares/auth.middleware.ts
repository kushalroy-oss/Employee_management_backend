import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import pool from '../../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET!;

// This extends the Express Request so we can attach the logged-in user
export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('No token provided or invalid format');
    }
    const token = authHeader.split(' ')[1];

    // 2. Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; email: string; role: string };

    // 3. (Optional but safe) Check if user still exists in DB
    const result = await pool.query(
      'SELECT id, company_email, role FROM employees WHERE id = $1',
      [decoded.userId]
    );
    if (result.rows.length === 0) {
      throw new Error('User no longer exists');
    }
    const user = result.rows[0];

    // 4. Attach user to the request object
    req.user = {
      userId: user.id,
      email: user.company_email,
      role: user.role,
    };

    next(); // Allow the request to continue
  } catch (error) {
    next(error); // Pass to global error handler
  }
};

// Extra helper: Restrict to Admin only (since we only want superadmin to write)
export const authorizeAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new Error('Unauthorized: No user found'));
  }
  if (req.user.role !== 'admin') {
    return next(new Error('Forbidden: Admin access required'));
  }
  next();
};