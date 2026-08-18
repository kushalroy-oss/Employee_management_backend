import { Request, Response } from 'express';
import { registerUser, loginUser } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.validator.js';

export const register = async (req: Request, res: Response) => {
  const validatedData = registerSchema.parse(req.body);
  const user = await registerUser(validatedData);
  res.status(201).json({
    success: true,
    message: 'Employee registered successfully',
    data: user,
  });
};

export const login = async (req: Request, res: Response) => {
  const validatedData = loginSchema.parse(req.body);
  const result = await loginUser(validatedData);
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
};