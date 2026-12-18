import { Router } from 'express';
import { createProjectHandler } from '../controllers/project.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validateBody } from '../middleware/validateRequest';
import { createProjectSchema } from '../validators/project.validator';

export const projectRouter = Router();

projectRouter.use(requireAuth);

projectRouter.post('/', validateBody(createProjectSchema), createProjectHandler);
