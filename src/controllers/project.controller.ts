import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import {
  createProject,
  deleteProject,
  getProjectById,
  listUserProjects,
  updateProject,
} from '../services/project.service';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';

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

export async function createProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const project = await createProject(userId, req.body as CreateProjectInput);

  res.status(201).json({
    success: true,
    data: { project },
  });
}

export async function listProjectsHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projects = await listUserProjects(userId);

  res.status(200).json({
    success: true,
    data: { projects },
  });
}

export async function getProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  const project = await getProjectById(userId, projectId);

  res.status(200).json({
    success: true,
    data: { project },
  });
}

export async function deleteProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  await deleteProject(userId, projectId);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
  });
}

export async function updateProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  const project = await updateProject(userId, projectId, req.body as UpdateProjectInput);

  res.status(200).json({
    success: true,
    data: { project },
  });
}

export async function deleteProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const projectId = getRouteParam(req, 'projectId');
  await deleteProject(userId, projectId);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
  });
}
