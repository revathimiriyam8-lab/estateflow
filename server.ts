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
