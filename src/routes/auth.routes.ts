import { Router } from 'express';
import { register } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validateRequest';
import { registerSchema } from '../validators/auth.validator';

export const authRouter = Router();

authRouter.post('/register', validateBody(registerSchema), register);
