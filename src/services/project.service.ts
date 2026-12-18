import { ProjectRole } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';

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

export async function updateProject(userId: string, projectId: string, input: UpdateProjectInput) {
  const { membership } = await assertProjectMember(userId, projectId);

  if (membership.role !== ProjectRole.OWNER && membership.role !== ProjectRole.ADMIN) {
    throw new AppError(403, 'You are not allowed to update this project.');
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
    },
  });

  return {
    ...updated,
    role: membership.role,
  };
}

export async function deleteProject(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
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
    select: { role: true },
  });

  if (!membership || membership.role !== ProjectRole.OWNER) {
    throw new AppError(403, 'You are not allowed to delete this project.');
  }

  await prisma.project.delete({
    where: { id: projectId },
  });
}
