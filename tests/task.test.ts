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

describe('Tasks API', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('creates, lists, updates, and deletes tasks for an authorized project member', async () => {
    const owner = await registerAndLogin('Task Owner', 'taskowner@example.com', 'Password123!');

    const projectRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Task Board' });

    const projectId = projectRes.body.data.project.id as string;

    const createTaskRes = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Write integration tests', priority: 'HIGH' });

    expect(createTaskRes.status).toBe(201);
    const taskId = createTaskRes.body.data.task.id as string;

    const listRes = await request(app)
      .get(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.tasks).toHaveLength(1);

    const updateRes = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ status: 'DONE' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.task.status).toBe('DONE');

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(deleteRes.status).toBe(200);
  });

  it('prevents non-members from accessing another project task by ID', async () => {
    const owner = await registerAndLogin('Owner A', 'ownera@example.com', 'Password123!');
    const outsider = await registerAndLogin('Outsider B', 'outsiderb@example.com', 'Password123!');

    const projectRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Private Project' });

    const projectId = projectRes.body.data.project.id as string;

    const taskRes = await request(app)
      .post(`/api/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Secret task' });

    const taskId = taskRes.body.data.task.id as string;

    const getRes = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${outsider.token}`);

    expect(getRes.status).toBe(403);
    expect(getRes.body.success).toBe(false);
  });
});
