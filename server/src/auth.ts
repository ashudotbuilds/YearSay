import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { clerkClient, getAuth, verifyToken as verifyClerkToken } from '@clerk/express';
import type pg from 'pg';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { User } from '../../shared/types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export interface AuthRequest extends Request {
  user?: User;
  userId?: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(user: User): string {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): User {
  const payload = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;
  if (!payload.sub || !payload.email || !payload.name) {
    throw new Error('Invalid token payload');
  }
  return {
    id: String(payload.sub),
    email: String(payload.email),
    name: String(payload.name),
  };
}

async function upsertClerkUser(pool: pg.Pool, clerkUserId: string): Promise<User> {
  const existing = await pool.query(
    'SELECT id, email, name FROM users WHERE clerk_id = $1',
    [clerkUserId]
  );
  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    return { id: String(row.id), email: String(row.email), name: String(row.name) };
  }

  let email = `${clerkUserId}@clerk.local`;
  let name = 'Clerk User';
  try {
    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    const primaryEmail =
      clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)
        ?.emailAddress ?? clerkUser.emailAddresses?.[0]?.emailAddress;
    if (primaryEmail) {
      email = primaryEmail.trim().toLowerCase();
    }
    const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ').trim();
    name = fullName || clerkUser.username || email.split('@')[0] || 'Clerk User';
  } catch {
    // Fall back to deterministic placeholder if Clerk API lookup is unavailable
  }

  try {
    const inserted = await pool.query(
      `INSERT INTO users (email, name, clerk_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET clerk_id = EXCLUDED.clerk_id
       RETURNING id, email, name`,
      [email, name, clerkUserId]
    );
    const row = inserted.rows[0];
    return { id: String(row.id), email: String(row.email), name: String(row.name) };
  } catch {
    const retry = await pool.query(
      'SELECT id, email, name FROM users WHERE clerk_id = $1',
      [clerkUserId]
    );
    if (retry.rows.length > 0) {
      const row = retry.rows[0];
      return { id: String(row.id), email: String(row.email), name: String(row.name) };
    }
    throw new Error('Failed to upsert Clerk user');
  }
}

export function createRequireAuth(pool?: pg.Pool): RequestHandler {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (process.env.CLERK_SECRET_KEY && pool) {
      try {
        const clerkAuth = getAuth(req);
        if (clerkAuth?.userId) {
          const user = await upsertClerkUser(pool, clerkAuth.userId);
          req.user = user;
          req.userId = user.id;
          next();
          return;
        }
        console.warn('[Auth] Clerk getAuth had no userId');
      } catch (err) {
        console.warn('[Auth] Clerk auth error:', err instanceof Error ? err.message : err);
        // Fall through to Bearer JWT verification
      }
    }

    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid authorization header' });
      return;
    }

    const token = header.slice('Bearer '.length).trim();

    if (process.env.CLERK_SECRET_KEY && pool) {
      try {
        const clerkPayload = await verifyClerkToken(token, {
          secretKey: process.env.CLERK_SECRET_KEY,
        });
        if (clerkPayload?.sub) {
          const user = await upsertClerkUser(pool, clerkPayload.sub);
          req.user = user;
          req.userId = user.id;
          next();
          return;
        }
      } catch (err) {
        console.warn(
          '[Auth] verifyClerkToken failed:',
          err instanceof Error ? err.message : String(err)
        );
      }
    }

    try {
      const user = verifyToken(token);
      req.user = user;
      req.userId = user.id;
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

export const requireAuth: RequestHandler = createRequireAuth();
