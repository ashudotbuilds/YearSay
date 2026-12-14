import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import type pg from 'pg';
import { createApp } from './routes.js';
import { hashPassword, signToken } from './auth.js';

describe('API routes', () => {
  let mockQuery: ReturnType<typeof vi.fn>;
  let mockPool: pg.Pool;
  let token: string;

  beforeEach(() => {
    mockQuery = vi.fn();
    mockPool = { query: mockQuery } as unknown as pg.Pool;
    token = signToken({ id: 'user-1', email: 'test@example.com', name: 'Test User' });
  });

  it('registers a new user and returns token + user', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [] }) // check existing
      .mockResolvedValueOnce({
        rows: [{ id: 'user-1', email: 'test@example.com', name: 'Test User' }],
      });

    const app = createApp(mockPool);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'secret', name: 'Test User' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user).toEqual({
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
    });
  });

  it('logs in an existing user with valid credentials', async () => {
    const passwordHash = await hashPassword('secret');
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          password_hash: passwordHash,
        },
      ],
    });

    const app = createApp(mockPool);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'secret' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user.email).toBe('test@example.com');
  });

  it('rejects unauthenticated requests to protected routes', async () => {
    const app = createApp(mockPool);
    const res = await request(app).get('/api/goals?year=2026');
    expect(res.status).toBe(401);
  });

  it('lists, creates, updates, and deletes goals, enforcing max 3 per quarter', async () => {
    const app = createApp(mockPool);

    // GET /api/goals?year=2026
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 'g1', year: 2026, quarter: 1, title: 'Ship MVP', completed: false }],
    });
    const getRes = await request(app)
      .get('/api/goals?year=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body).toHaveLength(1);

    // POST /api/goals (under limit)
    mockQuery
      .mockResolvedValueOnce({ rows: [{ count: 2 }] })
      .mockResolvedValueOnce({
        rows: [{ id: 'g2', year: 2026, quarter: 1, title: 'Launch', completed: false }],
      });
    const postRes = await request(app)
      .post('/api/goals')
      .set('Authorization', `Bearer ${token}`)
      .send({ year: 2026, quarter: 1, title: 'Launch' });
    expect(postRes.status).toBe(201);
    expect(postRes.body.id).toBe('g2');

    // POST /api/goals (at limit = 3)
    mockQuery.mockResolvedValueOnce({ rows: [{ count: 3 }] });
    const limitRes = await request(app)
      .post('/api/goals')
      .set('Authorization', `Bearer ${token}`)
      .send({ year: 2026, quarter: 1, title: 'Extra Goal' });
    expect(limitRes.status).toBe(400);

    // PATCH /api/goals/:id
    mockQuery.mockResolvedValueOnce({
      rows: [{ id: 'g2', year: 2026, quarter: 1, title: 'Launch', completed: true }],
    });
    const patchRes = await request(app)
      .patch('/api/goals/g2')
      .set('Authorization', `Bearer ${token}`)
      .send({ completed: true });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.completed).toBe(true);

    // DELETE /api/goals/:id
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 'g2' }] });
    const delRes = await request(app)
      .delete('/api/goals/g2')
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);
  });

  it('lists, creates, updates, and deletes tasks, enforcing max 2 per date', async () => {
    const app = createApp(mockPool);

    // GET /api/tasks?year=2026
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 't1',
          date: '2026-03-01',
          title: 'Run 5k',
          category: 'Health',
          slot: 1,
          completed: false,
        },
      ],
    });
    const getRes = await request(app)
      .get('/api/tasks?year=2026')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body).toHaveLength(1);

    // POST /api/tasks (under limit)
    mockQuery
      .mockResolvedValueOnce({ rows: [{ count: 1 }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 't2',
            date: '2026-03-01',
            title: 'Read book',
            category: 'Learning',
            slot: 2,
            completed: false,
          },
        ],
      });
    const postRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-03-01', title: 'Read book', category: 'Learning', slot: 2 });
    expect(postRes.status).toBe(201);
    expect(postRes.body.slot).toBe(2);

    // POST /api/tasks (at limit = 2)
    mockQuery.mockResolvedValueOnce({ rows: [{ count: 2 }] });
    const limitRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-03-01', title: 'Third task', category: 'Work', slot: 1 });
    expect(limitRes.status).toBe(400);

    // PATCH /api/tasks/:id
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 't2',
          date: '2026-03-01',
          title: 'Read book',
          category: 'Learning',
          slot: 2,
          completed: true,
        },
      ],
    });
    const patchRes = await request(app)
      .patch('/api/tasks/t2')
      .set('Authorization', `Bearer ${token}`)
      .send({ completed: true });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.completed).toBe(true);

    // DELETE /api/tasks/:id
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 't2' }] });
    const delRes = await request(app)
      .delete('/api/tasks/t2')
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);
  });

  it('syncs guest goals and tasks up to limits', async () => {
    const app = createApp(mockPool);

    mockQuery
      // Goal 1: count 2 -> insert
      .mockResolvedValueOnce({ rows: [{ count: 2 }] })
      .mockResolvedValueOnce({
        rows: [{ id: 'g-sync', year: 2026, quarter: 2, title: 'Guest Goal', completed: false }],
      })
      // Goal 2: count 3 -> skipped
      .mockResolvedValueOnce({ rows: [{ count: 3 }] })
      // Task 1: count 1 -> insert
      .mockResolvedValueOnce({ rows: [{ count: 1 }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 't-sync',
            date: '2026-04-10',
            title: 'Guest Task',
            category: 'Personal',
            slot: 2,
            completed: false,
          },
        ],
      });

    const res = await request(app)
      .post('/api/sync')
      .set('Authorization', `Bearer ${token}`)
      .send({
        goals: [
          { year: 2026, quarter: 2, title: 'Guest Goal', completed: false },
          { year: 2026, quarter: 2, title: 'Over Limit Goal', completed: false },
        ],
        tasks: [
          { date: '2026-04-10', title: 'Guest Task', category: 'Personal', slot: 2, completed: false },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.goals).toHaveLength(1);
    expect(res.body.tasks).toHaveLength(1);
  });
});
