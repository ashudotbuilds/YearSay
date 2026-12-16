import express from 'express';
import cors from 'cors';
import { clerkMiddleware } from '@clerk/express';
import type pg from 'pg';
import {
  hashPassword,
  verifyPassword,
  signToken,
  createRequireAuth,
  type AuthRequest,
} from './auth.js';
import { createAiSketchRouter } from './aiSketch.js';
import type {
  AuthResponse,
  DayTask,
  QuarterlyGoal,
  User,
} from '../../shared/types.js';

function mapGoal(row: Record<string, unknown>): QuarterlyGoal {
  return {
    id: String(row.id),
    year: Number(row.year),
    quarter: Number(row.quarter) as QuarterlyGoal['quarter'],
    title: String(row.title),
    completed: Boolean(row.completed),
  };
}

function mapTask(row: Record<string, unknown>): DayTask {
  return {
    id: String(row.id),
    date: String(row.date),
    title: String(row.title),
    category: String(row.category) as DayTask['category'],
    slot: Number(row.slot) as DayTask['slot'],
    completed: Boolean(row.completed),
  };
}

export function createApp(pool: pg.Pool): express.Express {
  const app = express();
  app.use(cors());
  app.use(express.json());
  if (process.env.CLERK_SECRET_KEY) {
    app.use(
      clerkMiddleware({
        secretKey: process.env.CLERK_SECRET_KEY,
        publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
      })
    );
  }
  const requireAuth = createRequireAuth(pool);

  const healthHandler: express.RequestHandler = async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({
        ok: true,
        postgres: true,
        realtime: Boolean(process.env.NEON_REALTIME_URL && process.env.NEON_REALTIME_SECRET),
        clerkConfigured: Boolean(process.env.CLERK_SECRET_KEY && process.env.CLERK_PUBLISHABLE_KEY),
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Database connection failed' });
    }
  };

  app.get('/', (_req, res) => {
    res.json({ ok: true, service: 'yearsay-api' });
  });
  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  app.get('/api/realtime/status', (_req, res) => {
    res.json({
      configured: Boolean(process.env.NEON_REALTIME_URL && process.env.NEON_REALTIME_SECRET),
      url: process.env.NEON_REALTIME_URL ?? null,
    });
  });

  app.get('/api/visitors/count', async (_req, res) => {
    try {
      const result = await pool.query('SELECT COUNT(*)::int AS count FROM site_visitors');
      res.json({ count: Number(result.rows[0]?.count ?? 0) });
    } catch {
      res.status(500).json({ error: 'Failed to load visitor count' });
    }
  });

  app.post('/api/visitors/hit', async (req, res) => {
    const rawId = req.body?.visitorId;
    const visitorId = typeof rawId === 'string' ? rawId.trim().slice(0, 64) : '';
    if (!visitorId) {
      res.status(400).json({ error: 'visitorId is required' });
      return;
    }
    try {
      await pool.query(
        'INSERT INTO site_visitors (visitor_id) VALUES ($1) ON CONFLICT (visitor_id) DO NOTHING',
        [visitorId]
      );
      const result = await pool.query('SELECT COUNT(*)::int AS count FROM site_visitors');
      res.json({ count: Number(result.rows[0]?.count ?? 0) });
    } catch {
      res.status(500).json({ error: 'Failed to record visitor' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name } = req.body ?? {};
    if (!email || !password || !name) {
      res.status(400).json({ error: 'email, password, and name are required' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await hashPassword(String(password));
    const result = await pool.query(
      'INSERT INTO users (email, name, password_hash) VALUES ($1, $2, $3) RETURNING id, email, name',
      [normalizedEmail, String(name).trim(), passwordHash]
    );
    const row = result.rows[0];
    const user: User = { id: String(row.id), email: String(row.email), name: String(row.name) };
    const response: AuthResponse = { token: signToken(user), user };
    res.status(201).json(response);
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      res.status(400).json({ error: 'email and password are required' });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const result = await pool.query(
      'SELECT id, email, name, password_hash FROM users WHERE email = $1',
      [normalizedEmail]
    );
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const row = result.rows[0];
    const valid = await verifyPassword(String(password), String(row.password_hash));
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const user: User = { id: String(row.id), email: String(row.email), name: String(row.name) };
    const response: AuthResponse = { token: signToken(user), user };
    res.json(response);
  });

  app.get('/api/goals', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const year = req.query.year ? Number(req.query.year) : undefined;

    const result = year
      ? await pool.query(
          'SELECT id, year, quarter, title, completed FROM quarterly_goals WHERE user_id = $1 AND year = $2 ORDER BY quarter, created_at',
          [userId, year]
        )
      : await pool.query(
          'SELECT id, year, quarter, title, completed FROM quarterly_goals WHERE user_id = $1 ORDER BY year, quarter, created_at',
          [userId]
        );

    res.json(result.rows.map(mapGoal));
  });

  app.post('/api/goals', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { year, quarter, title, completed = false } = req.body ?? {};
    if (!year || !quarter || !title) {
      res.status(400).json({ error: 'year, quarter, and title are required' });
      return;
    }

    const countResult = await pool.query(
      'SELECT COUNT(*)::int AS count FROM quarterly_goals WHERE user_id = $1 AND year = $2 AND quarter = $3',
      [userId, Number(year), Number(quarter)]
    );
    if (Number(countResult.rows[0]?.count ?? 0) >= 3) {
      res.status(400).json({ error: 'Maximum 3 goals per quarter reached' });
      return;
    }

    const result = await pool.query(
      'INSERT INTO quarterly_goals (user_id, year, quarter, title, completed) VALUES ($1, $2, $3, $4, $5) RETURNING id, year, quarter, title, completed',
      [userId, Number(year), Number(quarter), String(title), Boolean(completed)]
    );
    res.status(201).json(mapGoal(result.rows[0]));
  });

  app.patch('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { title, completed } = req.body ?? {};

    const result = await pool.query(
      `UPDATE quarterly_goals
       SET title = COALESCE($1, title),
           completed = COALESCE($2, completed)
       WHERE id = $3 AND user_id = $4
       RETURNING id, year, quarter, title, completed`,
      [title !== undefined ? String(title) : null, completed !== undefined ? Boolean(completed) : null, req.params.id, userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Goal not found' });
      return;
    }
    res.json(mapGoal(result.rows[0]));
  });

  app.delete('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const result = await pool.query(
      'DELETE FROM quarterly_goals WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Goal not found' });
      return;
    }
    res.json({ deleted: true });
  });

  app.get('/api/tasks', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const year = req.query.year ? String(req.query.year) : undefined;

    const result = year
      ? await pool.query(
          'SELECT id, date, title, category, slot, completed FROM day_tasks WHERE user_id = $1 AND date LIKE $2 ORDER BY date, slot',
          [userId, `${year}-%`]
        )
      : await pool.query(
          'SELECT id, date, title, category, slot, completed FROM day_tasks WHERE user_id = $1 ORDER BY date, slot',
          [userId]
        );

    res.json(result.rows.map(mapTask));
  });

  app.post('/api/tasks', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { date, title, category, slot, completed = false } = req.body ?? {};
    if (!date || !title || !category || (slot !== 1 && slot !== 2)) {
      res.status(400).json({ error: 'date, title, category, and slot (1 or 2) are required' });
      return;
    }

    const countResult = await pool.query(
      'SELECT COUNT(*)::int AS count FROM day_tasks WHERE user_id = $1 AND date = $2',
      [userId, String(date)]
    );
    if (Number(countResult.rows[0]?.count ?? 0) >= 2) {
      res.status(400).json({ error: 'Maximum 2 tasks per date reached' });
      return;
    }

    const result = await pool.query(
      'INSERT INTO day_tasks (user_id, date, title, category, slot, completed) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, date, title, category, slot, completed',
      [userId, String(date), String(title), String(category), Number(slot), Boolean(completed)]
    );
    res.status(201).json(mapTask(result.rows[0]));
  });

  app.patch('/api/tasks/:id', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const { title, category, slot, completed } = req.body ?? {};

    const result = await pool.query(
      `UPDATE day_tasks
       SET title = COALESCE($1, title),
           category = COALESCE($2, category),
           slot = COALESCE($3, slot),
           completed = COALESCE($4, completed)
       WHERE id = $5 AND user_id = $6
       RETURNING id, date, title, category, slot, completed`,
      [
        title !== undefined ? String(title) : null,
        category !== undefined ? String(category) : null,
        slot !== undefined ? Number(slot) : null,
        completed !== undefined ? Boolean(completed) : null,
        req.params.id,
        userId,
      ]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json(mapTask(result.rows[0]));
  });

  app.delete('/api/tasks/:id', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const result = await pool.query(
      'DELETE FROM day_tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json({ deleted: true });
  });

  app.post('/api/sync', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const goals: Partial<QuarterlyGoal>[] = Array.isArray(req.body?.goals) ? req.body.goals : [];
    const tasks: Partial<DayTask>[] = Array.isArray(req.body?.tasks) ? req.body.tasks : [];

    const syncedGoals: QuarterlyGoal[] = [];
    for (const goal of goals) {
      if (!goal.year || !goal.quarter || !goal.title) continue;
      const countResult = await pool.query(
        'SELECT COUNT(*)::int AS count FROM quarterly_goals WHERE user_id = $1 AND year = $2 AND quarter = $3',
        [userId, Number(goal.year), Number(goal.quarter)]
      );
      if (Number(countResult.rows[0]?.count ?? 0) >= 3) continue;

      const inserted = await pool.query(
        'INSERT INTO quarterly_goals (user_id, year, quarter, title, completed) VALUES ($1, $2, $3, $4, $5) RETURNING id, year, quarter, title, completed',
        [userId, Number(goal.year), Number(goal.quarter), String(goal.title), Boolean(goal.completed)]
      );
      syncedGoals.push(mapGoal(inserted.rows[0]));
    }

    const syncedTasks: DayTask[] = [];
    for (const task of tasks) {
      if (!task.date || !task.title || !task.category || (task.slot !== 1 && task.slot !== 2)) continue;
      const countResult = await pool.query(
        'SELECT COUNT(*)::int AS count FROM day_tasks WHERE user_id = $1 AND date = $2',
        [userId, String(task.date)]
      );
      if (Number(countResult.rows[0]?.count ?? 0) >= 2) continue;

      const inserted = await pool.query(
        'INSERT INTO day_tasks (user_id, date, title, category, slot, completed) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, date, title, category, slot, completed',
        [userId, String(task.date), String(task.title), String(task.category), Number(task.slot), Boolean(task.completed)]
      );
      syncedTasks.push(mapTask(inserted.rows[0]));
    }

    res.json({ goals: syncedGoals, tasks: syncedTasks });
  });

  app.use(createAiSketchRouter(pool, requireAuth));

  return app;
}
