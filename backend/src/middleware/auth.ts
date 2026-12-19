import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';

export type UserRole = 'USER' | 'SELLER' | 'AGENT' | 'VERIFIER' | 'ADMIN';

export interface AuthUser {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  kycStatus: string;
  preferredLang: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, role: user.role, phone: user.phone },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

function resolveUser(header?: string): AuthUser | undefined {
  if (!header || !header.startsWith('Bearer ')) return undefined;
  const token = header.slice(7).trim();
  if (!token) return undefined;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const db = getDb();
    const row = db.prepare(`
      SELECT id, phone, name, role, kyc_status, preferred_lang, is_active
      FROM users WHERE id = ?
    `).get(payload.sub) as Record<string, unknown> | undefined;
    if (!row || !row.is_active) return undefined;
    return {
      id: String(row.id),
      phone: String(row.phone),
      name: String(row.name),
      role: String(row.role) as UserRole,
      kycStatus: String(row.kyc_status),
      preferredLang: String(row.preferred_lang),
    };
  } catch {
    return undefined;
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = resolveUser(req.headers.authorization);
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const user = resolveUser(req.headers.authorization);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please log in with OTP.' });
    return;
  }
  req.user = user;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}
