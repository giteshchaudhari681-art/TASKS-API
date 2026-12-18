import { Router } from 'express';
import {
  deleteTaskHandler,
  getTaskHandler,
  updateTaskHandler,
} from '../controllers/task.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validateBody } from '../middleware/validateRequest';
import { updateTaskSchema } from '../validators/task.validator';

export const taskRouter = Router();

taskRouter.use(requireAuth);

taskRouter.get('/:taskId', getTaskHandler);
taskRouter.patch('/:taskId', validateBody(updateTaskSchema), updateTaskHandler);
taskRouter.delete('/:taskId', deleteTaskHandler);
