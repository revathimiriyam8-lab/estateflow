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
