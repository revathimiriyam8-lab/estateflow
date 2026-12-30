import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AppSettings,
  BackupMeta,
  DocumentRecord,
  Expense,
  Inspection,
  Lease,
  MaintenanceRequest,
  Property,
  RentRecord,
  Tenant,
  Unit,
  UserRecord,
  Vendor,
} from '../src/types';
import { buildSeedDataset } from './seedData';

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

export const COLLECTIONS = {
  users: 'users.json',
  properties: 'properties.json',
  units: 'units.json',
  tenants: 'tenants.json',
  leases: 'leases.json',
  rentRecords: 'rent_records.json',
  maintenance: 'maintenance.json',
  inspections: 'inspections.json',
  expenses: 'expenses.json',
  vendors: 'vendors.json',
  documents: 'documents.json',
  settings: 'settings.json',
} as const;

export type CollectionKey = keyof typeof COLLECTIONS;

function ensureDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function getFilePath(collection: CollectionKey): string {
  const fileName = COLLECTIONS[collection];
  const resolved = path.resolve(DATA_DIR, fileName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid collection path');
  }
  return resolved;
}

export function writeJson<T>(collection: CollectionKey, data: T): void {
  ensureDirs();
  const target = getFilePath(collection);
  const tempPath = `${target}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, target);
}

export function readJson<T>(collection: CollectionKey, fallback: T): T {
  ensureDirs();
  const target = getFilePath(collection);
  if (!fs.existsSync(target)) {
    return fallback;
  }
  try {
    const raw = fs.readFileSync(target, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeStore(): void {
  ensureDirs();
  const seed = buildSeedDataset();

  if (!fs.existsSync(getFilePath('users'))) writeJson<UserRecord[]>('users', []);
  if (!fs.existsSync(getFilePath('properties'))) writeJson<Property[]>('properties', seed.properties);
  if (!fs.existsSync(getFilePath('units'))) writeJson<Unit[]>('units', seed.units);
  if (!fs.existsSync(getFilePath('tenants'))) writeJson<Tenant[]>('tenants', seed.tenants);
  if (!fs.existsSync(getFilePath('leases'))) writeJson<Lease[]>('leases', seed.leases);
  if (!fs.existsSync(getFilePath('rentRecords'))) writeJson<RentRecord[]>('rentRecords', seed.rentRecords);
  if (!fs.existsSync(getFilePath('maintenance'))) writeJson<MaintenanceRequest[]>('maintenance', seed.maintenance);
  if (!fs.existsSync(getFilePath('inspections'))) writeJson<Inspection[]>('inspections', seed.inspections);
  if (!fs.existsSync(getFilePath('expenses'))) writeJson<Expense[]>('expenses', seed.expenses);
  if (!fs.existsSync(getFilePath('vendors'))) writeJson<Vendor[]>('vendors', seed.vendors);
  if (!fs.existsSync(getFilePath('documents'))) writeJson<DocumentRecord[]>('documents', seed.documents);
  if (!fs.existsSync(getFilePath('settings'))) writeJson<AppSettings>('settings', seed.settings);
}

export function resetPortfolioToSeed(): void {
  createBackup('pre_reset');
  const seed = buildSeedDataset();
  writeJson('properties', seed.properties);
  writeJson('units', seed.units);
  writeJson('tenants', seed.tenants);
  writeJson('leases', seed.leases);
  writeJson('rentRecords', seed.rentRecords);
  writeJson('maintenance', seed.maintenance);
  writeJson('inspections', seed.inspections);
  writeJson('expenses', seed.expenses);
  writeJson('vendors', seed.vendors);
  writeJson('documents', seed.documents);
  writeJson('settings', seed.settings);
}

export function createBackup(label = 'manual'): BackupMeta {
  ensureDirs();
  const safeLabel = label.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24) || 'manual';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `estateflow-backup-${safeLabel}-${stamp}.json`;
  const target = path.resolve(BACKUPS_DIR, fileName);
  if (!target.startsWith(BACKUPS_DIR + path.sep)) {
    throw new Error('Invalid backup target');
  }

  const snapshot = {
    createdAt: new Date().toISOString(),
    properties: readJson<Property[]>('properties', []),
    units: readJson<Unit[]>('units', []),
    tenants: readJson<Tenant[]>('tenants', []),
    leases: readJson<Lease[]>('leases', []),
    rentRecords: readJson<RentRecord[]>('rentRecords', []),
    maintenance: readJson<MaintenanceRequest[]>('maintenance', []),
    inspections: readJson<Inspection[]>('inspections', []),
    expenses: readJson<Expense[]>('expenses', []),
    vendors: readJson<Vendor[]>('vendors', []),
    documents: readJson<DocumentRecord[]>('documents', []),
    settings: readJson<AppSettings>('settings', buildSeedDataset().settings),
  };

  const payload = JSON.stringify(snapshot, null, 2);
  fs.writeFileSync(target, payload, 'utf8');

  const files = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse();
  for (const oldFile of files.slice(12)) {
    fs.unlinkSync(path.join(BACKUPS_DIR, oldFile));
  }

  return {
    fileName,
    createdAt: snapshot.createdAt,
    sizeBytes: Buffer.byteLength(payload, 'utf8'),
  };
}

export function listBackups(): BackupMeta[] {
  ensureDirs();
  return fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((fileName) => {
      const stats = fs.statSync(path.join(BACKUPS_DIR, fileName));
      return {
        fileName,
        createdAt: stats.mtime.toISOString(),
        sizeBytes: stats.size,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

export const readUsers = () => readJson<UserRecord[]>('users', []);
export const readProperties = () => readJson<Property[]>('properties', []);
export const readUnits = () => readJson<Unit[]>('units', []);
export const readTenants = () => readJson<Tenant[]>('tenants', []);
export const readLeases = () => readJson<Lease[]>('leases', []);
export const readRentRecords = () => readJson<RentRecord[]>('rentRecords', []);
export const readMaintenance = () => readJson<MaintenanceRequest[]>('maintenance', []);
export const readInspections = () => readJson<Inspection[]>('inspections', []);
export const readExpenses = () => readJson<Expense[]>('expenses', []);
export const readVendors = () => readJson<Vendor[]>('vendors', []);
export const readDocuments = () => readJson<DocumentRecord[]>('documents', []);
export const readSettings = () => readJson<AppSettings>('settings', buildSeedDataset().settings);

export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}
