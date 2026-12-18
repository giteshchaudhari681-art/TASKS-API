import { Router } from 'express';
import {
  createProjectHandler,
  deleteProjectHandler,
  getProjectHandler,
  listProjectsHandler,
  updateProjectHandler,
} from '../controllers/project.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validateBody } from '../middleware/validateRequest';
import { createProjectSchema, updateProjectSchema } from '../validators/project.validator';

export const projectRouter = Router();

projectRouter.use(requireAuth);

projectRouter.post('/', validateBody(createProjectSchema), createProjectHandler);
projectRouter.get('/', listProjectsHandler);
projectRouter.get('/:projectId', getProjectHandler);
projectRouter.patch('/:projectId', validateBody(updateProjectSchema), updateProjectHandler);
projectRouter.delete('/:projectId', deleteProjectHandler);
