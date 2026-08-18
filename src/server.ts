import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import departmentRoutes from './features/departments/department_routes.js';
import { errorHandler } from './shared/middlewares/errorHandler.js';



const app = express();
const port = process.env.PORT || 3000;
import authRoutes from './features/auth/auth.routes.js';

// Middleware feature
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/departments', departmentRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error Handler 
app.use(errorHandler);

// Start Server
app.listen(port, () => {
  console.log(` Server running at http://localhost:${port}`);
});