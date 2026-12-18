import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { createProject } from '../services/project.service';
import { CreateProjectInput } from '../validators/project.validator';

function getAuthenticatedUserId(req: Request): string {
  if (!req.user?.id) {
    throw new AppError(401, 'Authentication required.');
  }
  return req.user.id;
}

export async function createProjectHandler(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const project = await createProject(userId, req.body as CreateProjectInput);

  res.status(201).json({
    success: true,
    data: { project },
  });
}
