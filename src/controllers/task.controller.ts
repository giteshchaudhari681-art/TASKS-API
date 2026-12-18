import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { createTask, listProjectTasks } from '../services/task.service';
import { CreateTaskInput } from '../validators/task.validator';

function getAuthenticatedUserId(req: Request): string {
  if (!req.user?.id) {
    throw new AppError(401, 'Authentication required.');
  }
  return req.user.id;
}

function getRouteParam(req: Request, key: string): string {
  const value = req.params[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(400, `Invalid route parameter: ${key}`);
  }
  return value;
}

export async function createTaskHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  const task = await createTask(userId, projectId, req.body as CreateTaskInput);

  res.status(201).json({
    success: true,
    data: { task },
  });
}

export async function listTasksHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  const tasks = await listProjectTasks(userId, projectId);

  res.status(200).json({
    success: true,
    data: { tasks },
  });
}
