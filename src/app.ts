import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { projectRouter } from './routes/project.routes';
import { taskRouter } from './routes/task.routes';

export const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
  });
});

app.use('/api/auth', authRouter);
app.use('/api/projects', projectRouter);
app.use('/api/tasks', taskRouter);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

app.use(errorHandler);
