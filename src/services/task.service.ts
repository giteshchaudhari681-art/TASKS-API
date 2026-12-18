import { prisma } from '../config/prisma';
import { CreateTaskInput } from '../validators/task.validator';
import { assertProjectMember } from './project.service';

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
