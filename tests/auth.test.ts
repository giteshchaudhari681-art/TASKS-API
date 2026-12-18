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

describe('Auth API', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('registers a user with valid input and hashes the password', async () => {
    const payload = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePassword123',
    };

    const res = await request(app).post('/api/auth/register').send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('john@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const storedUser = await prisma.user.findUnique({
      where: { email: 'john@example.com' },
    });

    expect(storedUser).not.toBeNull();
    expect(storedUser?.passwordHash).not.toBe(payload.password);
    expect(storedUser?.passwordHash.startsWith('$2')).toBe(true);
  });

  it('rejects duplicate email registration with 409', async () => {
    const payload = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePassword123',
    };

    await request(app).post('/api/auth/register').send(payload);
    const duplicateRes = await request(app).post('/api/auth/register').send(payload);

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('logs in a registered user and returns a JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'SecurePassword123',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'SecurePassword123',
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(typeof loginRes.body.data.token).toBe('string');
    expect(loginRes.body.data.token.split('.').length).toBe(3);
    expect(loginRes.body.data.user.passwordHash).toBeUndefined();
  });
});
