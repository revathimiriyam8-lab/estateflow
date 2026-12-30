import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { SafeUser, UserRecord } from '../src/types';
import { readUsers, writeJson } from './jsonStore';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const revokedTokens = new Set<string>();

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
  authToken?: string;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function toSafeUser(user: UserRecord): SafeUser {
  const { passwordHash: _h, passwordSalt: _s, ...safe } = user;
  return safe;
}

export function issueToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function revokeToken(token: string): void {
  revokedTokens.add(token);
}

export function verifyToken(token: string): { sub: string } | null {
  if (!token || revokedTokens.has(token)) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return { sub: decoded.sub };
  } catch {
    return null;
  }
}

export function ensureDemoUser(): UserRecord {
  const users = readUsers();
  const existing = users.find((u) => u.id === 'user-demo-portfolio');
  if (existing) {
    return existing;
  }
  const now = new Date().toISOString();
  const { hash, salt } = hashPassword(crypto.randomBytes(32).toString('hex'));
  const demoUser: UserRecord = {
    id: 'user-demo-portfolio',
    name: 'Hannah Gallagher',
    email: 'demo@estateflow.local',
    role: 'Property Manager',
    company: 'EstateFlow Portfolio Group',
    phone: '503 555 0108',
    passwordHash: hash,
    passwordSalt: salt,
    isDemo: true,
    createdAt: now,
    updatedAt: now,
  };
  users.push(demoUser);
  writeJson('users', users);
  return demoUser;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  const users = readUsers();
  const user = users.find((u) => u.id === verified.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found. Please sign in again.' });
    return;
  }
  req.user = toSafeUser(user);
  req.authToken = token;
  next();
}
