import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import type {
  AppSettings,
  DocumentRecord,
  Expense,
  Inspection,
  Lease,
  MaintenanceRequest,
  MaintenanceStatus,
  Property,
  RentRecord,
  SearchResult,
  Tenant,
  Unit,
  Vendor,
} from './src/types';
import {
  type AuthenticatedRequest,
  ensureDemoUser,
  hashPassword,
  issueToken,
  requireAuth,
  revokeToken,
  toSafeUser,
  verifyPassword,
} from './server/auth';
import {
  createBackup,
  generateId,
  initializeStore,
  listBackups,
  readDocuments,
  readExpenses,
  readInspections,
  readLeases,
  readMaintenance,
  readProperties,
  readRentRecords,
  readSettings,
  readTenants,
  readUnits,
  readUsers,
  readVendors,
  resetPortfolioToSeed,
  toCsv,
  UPLOADS_DIR,
  writeJson,
} from './server/jsonStore';

dotenv.config();
initializeStore();
ensureDemoUser();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

// Security headers for API and local asset serving.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAINTENANCE_TRANSITIONS: Record<MaintenanceStatus, MaintenanceStatus[]> = {
  Open: ['In Progress', 'Awaiting Parts', 'Completed', 'Closed'],
  'In Progress': ['Awaiting Parts', 'Completed', 'Open', 'Closed'],
  'Awaiting Parts': ['In Progress', 'Completed', 'Open', 'Closed'],
  Completed: ['Closed', 'In Progress'],
  Closed: ['Open'],
};

const ALLOWED_UPLOAD_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.txt', '.csv']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function cleanString(val: unknown, maxLen = 400): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function asNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function isValidImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/images/') || url.startsWith('/api/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function syncUnitOccupancy(unitId: string): void {
  const leases = readLeases();
  const units = readUnits();
  const idx = units.findIndex((u) => u.id === unitId);
  if (idx === -1) return;
  const hasActive = leases.some(
    (l) => l.unitId === unitId && (l.status === 'Active' || l.status === 'Pending Renewal')
  );
  if (hasActive && units[idx].status !== 'Occupied') {
    units[idx] = { ...units[idx], status: 'Occupied', updatedAt: new Date().toISOString() };
    writeJson('units', units);
  } else if (!hasActive && units[idx].status === 'Occupied') {
    units[idx] = { ...units[idx], status: 'Vacant', updatedAt: new Date().toISOString() };
    writeJson('units', units);
  }
}

// ============================================================
// Public Health & Showcase Endpoints
// ============================================================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'EstateFlow' });
});

app.get('/api/public/showcase', (_req, res) => {
  const properties = readProperties();
  const units = readUnits();
  const occupiedCount = units.filter((u) => u.status === 'Occupied').length;
  const occupancyRate = units.length ? Math.round((occupiedCount / units.length) * 1000) / 10 : 0;

  res.json({
    summary: {
      propertyCount: properties.length,
      unitCount: units.length,
      occupiedCount,
      occupancyRate,
      cities: Array.from(new Set(properties.map((p) => `${p.city}, ${p.region}`))),
    },
    previews: properties.slice(0, 4).map((p) => {
      const propUnits = units.filter((u) => u.propertyId === p.id);
      const occ = propUnits.filter((u) => u.status === 'Occupied').length;
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        city: p.city,
        region: p.region,
        yearBuilt: p.yearBuilt,
        totalSqFt: p.totalSqFt,
        unitCount: propUnits.length,
        occupiedCount: occ,
        imageUrl: p.imageUrl,
        description: p.description,
      };
    }),
  });
});

// ============================================================
// Authentication Routes
// ============================================================

app.post('/api/auth/register', (req: Request, res: Response) => {
  const name = cleanString(req.body?.name, 80);
  const email = cleanString(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password ?? '');
  const company = cleanString(req.body?.company, 100) || 'Independent Portfolio';
  const phone = cleanString(req.body?.phone, 40);
  const roleInput = cleanString(req.body?.role, 40);
  const role: 'Owner' | 'Property Manager' | 'Operations Lead' =
    roleInput === 'Owner' || roleInput === 'Operations Lead' ? roleInput : 'Property Manager';

  if (name.length < 2) {
    res.status(400).json({ error: 'Enter your full name to create an account.' });
    return;
  }
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Use a password with at least 8 characters.' });
    return;
  }

  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'An account already exists for that email address.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const now = new Date().toISOString();
  const newUser = {
    id: generateId('user'),
    name,
    email,
    role,
    company,
    phone,
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now,
  };
  users.push(newUser);
  writeJson('users', users);

  const token = issueToken(newUser.id);
  res.status(201).json({ token, user: toSafeUser(newUser) });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const email = cleanString(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!EMAIL_RE.test(email) || !password) {
    res.status(400).json({ error: 'Enter both your email address and password.' });
    return;
  }

  const users = readUsers();
  const user = users.find((u) => u.email.toLowerCase() === email && !u.isDemo);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: 'Email or password did not match. Check your details and try again.' });
    return;
  }

  const token = issueToken(user.id);
  res.json({ token, user: toSafeUser(user) });
});

app.post('/api/auth/demo', (_req: Request, res: Response) => {
  const demoUser = ensureDemoUser();
  const token = issueToken(demoUser.id);
  res.json({ token, user: toSafeUser(demoUser) });
});

app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.authToken) {
    revokeToken(req.authToken);
  }
  res.json({ status: 'signed_out' });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.user });
});

app.put('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  const name = cleanString(req.body?.name, 80);
  const company = cleanString(req.body?.company, 100);
  const phone = cleanString(req.body?.phone, 40);
  const roleInput = cleanString(req.body?.role, 40);
  const role: 'Owner' | 'Property Manager' | 'Operations Lead' =
    roleInput === 'Owner' || roleInput === 'Operations Lead' || roleInput === 'Property Manager'
      ? roleInput
      : users[idx].role;

  if (name.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }

  users[idx] = {
    ...users[idx],
    name,
    company: company || users[idx].company,
    phone,
    role,
    updatedAt: new Date().toISOString(),
  };
  writeJson('users', users);
  res.json({ user: toSafeUser(users[idx]) });
});

app.put('/api/auth/password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (users[idx].isDemo) {
    res.status(403).json({ error: 'Password changes are disabled for the demonstration profile.' });
    return;
  }
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');
  if (!verifyPassword(currentPassword, users[idx].passwordSalt, users[idx].passwordHash)) {
    res.status(401).json({ error: 'Current password did not match.' });
    return;
  }
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must contain at least 8 characters.' });
    return;
  }
  const { hash, salt } = hashPassword(newPassword);
  users[idx] = {
    ...users[idx],
    passwordHash: hash,
    passwordSalt: salt,
    updatedAt: new Date().toISOString(),
  };
  writeJson('users', users);
  res.json({ status: 'updated' });
});

// ============================================================
// Dashboard & Global Search
