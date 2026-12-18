import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import {
  createTask,
  deleteTask,
  getTaskById,
  listProjectTasks,
  updateTask,
} from '../services/task.service';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';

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

export async function getTaskHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const taskId = getRouteParam(req, 'taskId');
  const task = await getTaskById(userId, taskId);

  res.status(200).json({
    success: true,
    data: { task },
  });
}

export async function updateTaskHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const taskId = getRouteParam(req, 'taskId');
  const task = await updateTask(userId, taskId, req.body as UpdateTaskInput);

  res.status(200).json({
    success: true,
    data: { task },
  });
}

export async function deleteTaskHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const taskId = getRouteParam(req, 'taskId');
  await deleteTask(userId, taskId);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
  });
}
