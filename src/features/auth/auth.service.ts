import pool from '../../config/database.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { RegisterInput, LoginInput } from './auth.validator.js';

const JWT_SECRET: string = process.env.JWT_SECRET || '';
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '7d';

export const registerUser = async (data: RegisterInput) => {
  const { email: company_email, password, firstName, lastName, role } = data;

  // 1. Check if exists
  const existing = await pool.query('SELECT id FROM employees WHERE company_email = $1', [company_email]);
  if (existing.rows.length > 0) {
    throw new Error('Email already registered');
  }

  // 2. Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // 3. Insert
  const result = await pool.query(
    `INSERT INTO employees (company_email, password_hash, first_name, last_name, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, company_email AS email, first_name, last_name, role, created_at`,
    [company_email, passwordHash, firstName || null, lastName || null, role || 'employee']
  );

  return result.rows[0];
};

export const loginUser = async (data: LoginInput) => {
  const { email: company_email, password } = data;

  // 1. Find employee
  const result = await pool.query(
    `SELECT id, company_email, password_hash, first_name, last_name, role 
     FROM employees 
     WHERE company_email = $1`,
    [company_email]
  );
  if (result.rows.length === 0) {
    throw new Error('Invalid email or password');
  }
  const employee = result.rows[0];

  // 2. Verify password
  const match = await bcrypt.compare(password, employee.password_hash);
  if (!match) {
    throw new Error('Invalid email or password');
  }

  // 3. Generate JWT
  const payload = { userId: employee.id, email: employee.company_email, role: employee.role };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as any);

  const { password_hash, ...userWithoutPassword } = employee;
  return { user: { ...userWithoutPassword, email: userWithoutPassword.company_email }, token };
};