import { Request, Response } from 'express';
import * as departmentService from './department_services.js';
import { sendSuccess } from '../../shared/utils/responseHandler.js';

export const getAllDepartments = async (req: Request, res: Response) => {
  const departments = await departmentService.getAllDepartments();
  sendSuccess(res, departments, 'Departments fetched successfully');
};