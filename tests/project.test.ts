import { ProjectRole } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

async function resetDatabase() {
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
}

async function registerAndLogin(name: string, email: string, password: string) {
  await request(app).post('/api/auth/register').send({ name, email, password });
  const loginRes = await request(app).post('/api/auth/login').send({ email, password });

  return {
    token: loginRes.body.data.token as string,
    userId: loginRes.body.data.user.id as string,
  };
}

describe('Projects API & Authorization', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('rejects unauthenticated requests to protected endpoints with 401', async () => {
    const res = await request(app).get('/api/projects');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('forbids a non-OWNER member from deleting a project with 403', async () => {
    const owner = await registerAndLogin('Owner User', 'owner@example.com', 'Password123!');
    const member = await registerAndLogin('Member User', 'member@example.com', 'Password123!');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Team Project', description: 'Shared workspace' });

    expect(createRes.status).toBe(201);
    const projectId = createRes.body.data.project.id as string;

    await prisma.projectMember.create({
      data: {
        userId: member.userId,
        projectId,
        role: ProjectRole.MEMBER,
      },
    });

    const deleteRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${member.token}`);

    expect(deleteRes.status).toBe(403);
    expect(deleteRes.body.success).toBe(false);

    const stillExists = await prisma.project.findUnique({ where: { id: projectId } });
    expect(stillExists).not.toBeNull();
  });

  it('allows the OWNER to delete their project', async () => {
    const owner = await registerAndLogin('Owner User', 'owner2@example.com', 'Password123!');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Disposable Project' });

    expect(createRes.status).toBe(201);
    const projectId = createRes.body.data.project.id as string;

    const deleteRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);

    const deletedProject = await prisma.project.findUnique({ where: { id: projectId } });
    expect(deletedProject).toBeNull();
  });
});
