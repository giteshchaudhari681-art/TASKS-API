import { ProjectRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateProjectInput } from '../validators/project.validator';

export async function assertProjectMember(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    throw new AppError(404, 'Project not found.');
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId,
        projectId,
      },
    },
  });

  if (!membership) {
    throw new AppError(403, 'You do not have access to this project.');
  }

  return { project, membership };
}

export async function createProject(userId: string, input: CreateProjectInput) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        name: input.name,
        description: input.description,
      },
    });

    const membership = await tx.projectMember.create({
      data: {
        userId,
        projectId: project.id,
        role: ProjectRole.OWNER,
      },
    });

    return {
      ...project,
      role: membership.role,
    };
  });
}

export async function listUserProjects(userId: string) {
  const memberships = await prisma.projectMember.findMany({
    where: { userId },
    include: {
      project: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return memberships.map((m) => ({
    ...m.project,
    role: m.role,
  }));
}

export async function getProjectById(userId: string, projectId: string) {
  const { project, membership } = await assertProjectMember(userId, projectId);

  return {
    ...project,
    role: membership.role,
  };
}
