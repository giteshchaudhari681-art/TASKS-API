import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';
import { assertProjectMember } from './project.service';

async function assertTaskAccess(userId: string, taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    throw new AppError(404, 'Task not found.');
  }

  await assertProjectMember(userId, task.projectId);
  return task;
}

export async function createTask(userId: string, projectId: string, input: CreateTaskInput) {
  await assertProjectMember(userId, projectId);

  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      projectId,
    },
  });
}

export async function listProjectTasks(userId: string, projectId: string) {
  await assertProjectMember(userId, projectId);

  return prisma.task.findMany({
    where: { projectId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getTaskById(userId: string, taskId: string) {
  return assertTaskAccess(userId, taskId);
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  await assertTaskAccess(userId, taskId);

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
    },
  });
}

export async function deleteTask(userId: string, taskId: string) {
  await assertTaskAccess(userId, taskId);

  await prisma.task.delete({
    where: { id: taskId },
  });
}
