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
// ============================================================

app.get('/api/dashboard', requireAuth, (_req, res) => {
  const properties = readProperties();
  const units = readUnits();
  const tenants = readTenants();
  const leases = readLeases();
  const rentRecords = readRentRecords();
  const maintenance = readMaintenance();
  const inspections = readInspections();
  const expenses = readExpenses();
  const vendors = readVendors();
  const documents = readDocuments();

  const occupiedUnits = units.filter((u) => u.status === 'Occupied').length;
  const vacantUnits = units.filter((u) => u.status === 'Vacant').length;
  const reservedUnits = units.filter((u) => u.status === 'Reserved').length;
  const maintenanceUnits = units.filter((u) => u.status === 'Maintenance').length;
  const occupancyRate = units.length ? Math.round((occupiedUnits / units.length) * 1000) / 10 : 0;

  const activeLeases = leases.filter((l) => l.status === 'Active');
  const pendingRenewals = leases.filter((l) => l.status === 'Pending Renewal');
  const monthlyScheduledRent = activeLeases.reduce((acc, l) => acc + l.monthlyRent, 0) +
    pendingRenewals.reduce((acc, l) => acc + l.monthlyRent, 0);

  const openMaintenance = maintenance.filter(
    (m) => m.status === 'Open' || m.status === 'In Progress' || m.status === 'Awaiting Parts'
  );
  const urgentMaintenance = openMaintenance.filter((m) => m.priority === 'Urgent' || m.priority === 'High');

  const outstandingRent = rentRecords
    .filter((r) => r.status === 'Overdue' || r.status === 'Partial')
    .reduce((acc, r) => acc + Math.max(0, r.amountDue - r.amountPaid), 0);

  const decemberExpenses = expenses
    .filter((e) => e.expenseDate.startsWith('2026-12'))
    .reduce((acc, e) => acc + e.amount, 0);

  const decemberCollected = rentRecords
    .filter((r) => r.periodLabel === 'December 2026')
    .reduce((acc, r) => acc + r.amountPaid, 0);

  const followUpInspections = inspections.filter(
    (i) => i.status === 'Follow Up Required' || i.status === 'Scheduled'
  );

  // Build monthly series for chart
  const monthBuckets = [
    { label: 'Oct 2026', match: 'October 2026', expPrefix: '2026-10' },
    { label: 'Nov 2026', match: 'November 2026', expPrefix: '2026-11' },
    { label: 'Dec 2026', match: 'December 2026', expPrefix: '2026-12' },
    { label: 'Jan 2027', match: 'January 2027', expPrefix: '2027-01' },
  ];

  const cashflowSeries = monthBuckets.map((b) => ({
    month: b.label,
    collected: rentRecords
      .filter((r) => r.periodLabel === b.match)
      .reduce((sum, r) => sum + r.amountPaid, 0),
    due: rentRecords
      .filter((r) => r.periodLabel === b.match)
      .reduce((sum, r) => sum + r.amountDue, 0),
    expenses: expenses
      .filter((e) => e.expenseDate.startsWith(b.expPrefix))
      .reduce((sum, e) => sum + e.amount, 0),
  }));

  res.json({
    metrics: {
      totalProperties: properties.length,
      totalUnits: units.length,
      occupiedUnits,
      vacantUnits,
      reservedUnits,
      maintenanceUnits,
      occupancyRate,
      activeTenants: tenants.filter((t) => t.status === 'Active').length,
      activeLeases: activeLeases.length,
      pendingRenewals: pendingRenewals.length,
      monthlyScheduledRent,
      decemberCollected,
      outstandingRent,
      decemberExpenses,
      openMaintenanceCount: openMaintenance.length,
      urgentMaintenanceCount: urgentMaintenance.length,
      followUpInspectionsCount: followUpInspections.length,
      vendorCount: vendors.length,
      documentCount: documents.length,
    },
    cashflowSeries,
    recentMaintenance: openMaintenance.slice(0, 5),
    upcomingLeases: pendingRenewals.concat(activeLeases).sort((a, b) => a.endDate.localeCompare(b.endDate)).slice(0, 5),
    upcomingInspections: followUpInspections.slice(0, 4),
    propertyBreakdown: properties.map((p) => {
      const propUnits = units.filter((u) => u.propertyId === p.id);
      const occ = propUnits.filter((u) => u.status === 'Occupied').length;
      const propRent = leases
        .filter((l) => l.propertyId === p.id && (l.status === 'Active' || l.status === 'Pending Renewal'))
        .reduce((sum, l) => sum + l.monthlyRent, 0);
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        city: p.city,
        imageUrl: p.imageUrl,
        totalUnits: propUnits.length,
        occupiedUnits: occ,
        vacantUnits: propUnits.filter((u) => u.status === 'Vacant').length,
        monthlyRent: propRent,
      };
    }),
  });
});

app.get('/api/search', requireAuth, (req: Request, res: Response) => {
  const q = cleanString(req.query.q, 80).toLowerCase();
  if (!q) {
    res.json({ results: [] });
    return;
  }
  const results: SearchResult[] = [];

  for (const p of readProperties()) {
    if (`${p.name} ${p.address} ${p.city} ${p.code} ${p.category}`.toLowerCase().includes(q)) {
      results.push({ type: 'property', id: p.id, title: p.name, subtitle: `${p.city}, ${p.region} · ${p.category}`, module: 'properties' });
    }
  }
  for (const u of readUnits()) {
    if (`${u.unitNumber} ${u.building} ${u.layout} ${u.status}`.toLowerCase().includes(q)) {
      results.push({ type: 'unit', id: u.id, title: `Unit ${u.unitNumber} · ${u.layout}`, subtitle: `${u.building} · Floor ${u.floor} · ${u.status}`, module: 'units' });
    }
  }
  for (const t of readTenants()) {
    if (`${t.fullName} ${t.email} ${t.occupation}`.toLowerCase().includes(q)) {
      results.push({ type: 'tenant', id: t.id, title: t.fullName, subtitle: `${t.email} · ${t.status}`, module: 'tenants' });
    }
  }
  for (const l of readLeases()) {
    if (`${l.leaseCode} ${l.terms} ${l.status}`.toLowerCase().includes(q)) {
      results.push({ type: 'lease', id: l.id, title: l.leaseCode, subtitle: `${l.startDate} to ${l.endDate} · ${l.status}`, module: 'leases' });
    }
  }
  for (const m of readMaintenance()) {
    if (`${m.ticketCode} ${m.title} ${m.description} ${m.category}`.toLowerCase().includes(q)) {
      results.push({ type: 'maintenance', id: m.id, title: `${m.ticketCode} · ${m.title}`, subtitle: `${m.priority} priority · ${m.status}`, module: 'maintenance' });
    }
  }
  for (const v of readVendors()) {
    if (`${v.companyName} ${v.contactName} ${v.specialty} ${v.city}`.toLowerCase().includes(q)) {
      results.push({ type: 'vendor', id: v.id, title: v.companyName, subtitle: `${v.specialty} · ${v.contactName}`, module: 'vendors' });
    }
  }
  for (const d of readDocuments()) {
    if (`${d.title} ${d.fileName} ${d.category}`.toLowerCase().includes(q)) {
      results.push({ type: 'document', id: d.id, title: d.title, subtitle: `${d.category} · ${d.fileName}`, module: 'documents' });
    }
  }

  res.json({ results: results.slice(0, 20) });
});

// ============================================================
// Properties CRUD
// ============================================================

app.get('/api/properties', requireAuth, (_req, res) => {
  res.json(readProperties());
});

app.post('/api/properties', requireAuth, (req, res) => {
  const name = cleanString(req.body?.name, 100);
  const address = cleanString(req.body?.address, 140);
  const city = cleanString(req.body?.city, 80);
  const imageUrl = cleanString(req.body?.imageUrl, 300);

  if (!name || !address || !city) {
    res.status(400).json({ error: 'Property name, street address, and city are required.' });
    return;
  }
  if (!isValidImageUrl(imageUrl)) {
    res.status(400).json({ error: 'Image URL must use https, http, or a local EstateFlow upload path.' });
    return;
  }

  const now = new Date().toISOString();
  const list = readProperties();
  const item: Property = {
    id: generateId('prop'),
    name,
    code: cleanString(req.body?.code, 20) || `PR ${String(list.length + 1).padStart(2, '0')}`,
    category: ['Residential', 'Commercial', 'Mixed Use'].includes(req.body?.category)
      ? req.body.category
      : 'Residential',
    status: ['Active', 'Under Renovation', 'Listed', 'Archived'].includes(req.body?.status)
      ? req.body.status
      : 'Active',
    address,
    city,
    region: cleanString(req.body?.region, 20) || 'OR',
    postalCode: cleanString(req.body?.postalCode, 20),
    yearBuilt: Math.max(1850, Math.min(2035, Math.round(asNumber(req.body?.yearBuilt, 2020)))),
    floors: Math.max(1, Math.min(120, Math.round(asNumber(req.body?.floors, 2)))),
    totalSqFt: Math.max(100, Math.round(asNumber(req.body?.totalSqFt, 4500))),
    imageUrl: imageUrl || '/src/assets/images/property_meridian_lofts_1798433306293.jpg',
    managerName: cleanString(req.body?.managerName, 80) || 'Hannah Gallagher',
    description: cleanString(req.body?.description, 600),
    createdAt: now,
    updatedAt: now,
  };
  list.push(item);
  writeJson('properties', list);
  res.status(201).json(item);
});

app.put('/api/properties/:id', requireAuth, (req, res) => {
  const list = readProperties();
  const idx = list.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  const imageUrl = req.body?.imageUrl !== undefined ? cleanString(req.body.imageUrl, 300) : list[idx].imageUrl;
  if (!isValidImageUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid property image URL.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    name: cleanString(req.body?.name, 100) || list[idx].name,
    code: cleanString(req.body?.code, 20) || list[idx].code,
    category: ['Residential', 'Commercial', 'Mixed Use'].includes(req.body?.category)
      ? req.body.category
      : list[idx].category,
    status: ['Active', 'Under Renovation', 'Listed', 'Archived'].includes(req.body?.status)
      ? req.body.status
      : list[idx].status,
    address: cleanString(req.body?.address, 140) || list[idx].address,
    city: cleanString(req.body?.city, 80) || list[idx].city,
    region: cleanString(req.body?.region, 20) || list[idx].region,
    postalCode: req.body?.postalCode !== undefined ? cleanString(req.body.postalCode, 20) : list[idx].postalCode,
    yearBuilt: req.body?.yearBuilt !== undefined ? Math.max(1850, Math.min(2035, Math.round(asNumber(req.body.yearBuilt, list[idx].yearBuilt)))) : list[idx].yearBuilt,
    floors: req.body?.floors !== undefined ? Math.max(1, Math.min(120, Math.round(asNumber(req.body.floors, list[idx].floors)))) : list[idx].floors,
    totalSqFt: req.body?.totalSqFt !== undefined ? Math.max(100, Math.round(asNumber(req.body.totalSqFt, list[idx].totalSqFt))) : list[idx].totalSqFt,
    imageUrl,
    managerName: req.body?.managerName !== undefined ? cleanString(req.body.managerName, 80) : list[idx].managerName,
    description: req.body?.description !== undefined ? cleanString(req.body.description, 600) : list[idx].description,
    updatedAt: new Date().toISOString(),
  };
  writeJson('properties', list);
  res.json(list[idx]);
});

app.delete('/api/properties/:id', requireAuth, (req, res) => {
  const units = readUnits();
  if (units.some((u) => u.propertyId === req.params.id)) {
    res.status(409).json({ error: 'Remove or reassign units belonging to this property before deleting it.' });
    return;
  }
  const list = readProperties();
  const next = list.filter((p) => p.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Property not found.' });
    return;
  }
  writeJson('properties', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Units CRUD
// ============================================================

app.get('/api/units', requireAuth, (_req, res) => {
  res.json(readUnits());
});

app.post('/api/units', requireAuth, (req, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  const unitNumber = cleanString(req.body?.unitNumber, 24);
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select an existing property for this unit.' });
    return;
  }
  if (!unitNumber) {
    res.status(400).json({ error: 'Enter a unit number.' });
    return;
  }
  const list = readUnits();
  if (list.some((u) => u.propertyId === propertyId && u.unitNumber.toLowerCase() === unitNumber.toLowerCase())) {
    res.status(409).json({ error: `Unit ${unitNumber} already exists on that property.` });
    return;
  }
  const now = new Date().toISOString();
  const item: Unit = {
    id: generateId('unit'),
    propertyId,
    building: cleanString(req.body?.building, 60) || 'Main Building',
    floor: Math.max(0, Math.round(asNumber(req.body?.floor, 1))),
    unitNumber,
    layout: cleanString(req.body?.layout, 60) || '1 Bed Apartment',
    bedrooms: Math.max(0, asNumber(req.body?.bedrooms, 1)),
    bathrooms: Math.max(0.5, asNumber(req.body?.bathrooms, 1)),
    sizeSqFt: Math.max(100, Math.round(asNumber(req.body?.sizeSqFt, 750))),
    monthlyRent: Math.max(0, asNumber(req.body?.monthlyRent, 1800)),
    depositAmount: Math.max(0, asNumber(req.body?.depositAmount, 1800)),
    status: ['Occupied', 'Vacant', 'Reserved', 'Maintenance'].includes(req.body?.status)
      ? req.body.status
      : 'Vacant',
    notes: cleanString(req.body?.notes, 500),
    createdAt: now,
    updatedAt: now,
  };
  list.push(item);
  writeJson('units', list);
  res.status(201).json(item);
});

app.put('/api/units/:id', requireAuth, (req, res) => {
  const list = readUnits();
  const idx = list.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Unit not found.' });
    return;
  }
  const propertyId = req.body?.propertyId ? cleanString(req.body.propertyId, 60) : list[idx].propertyId;
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Selected property does not exist.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    propertyId,
    building: cleanString(req.body?.building, 60) || list[idx].building,
    floor: req.body?.floor !== undefined ? Math.max(0, Math.round(asNumber(req.body.floor, list[idx].floor))) : list[idx].floor,
    unitNumber: cleanString(req.body?.unitNumber, 24) || list[idx].unitNumber,
    layout: cleanString(req.body?.layout, 60) || list[idx].layout,
    bedrooms: req.body?.bedrooms !== undefined ? Math.max(0, asNumber(req.body.bedrooms, list[idx].bedrooms)) : list[idx].bedrooms,
    bathrooms: req.body?.bathrooms !== undefined ? Math.max(0.5, asNumber(req.body.bathrooms, list[idx].bathrooms)) : list[idx].bathrooms,
    sizeSqFt: req.body?.sizeSqFt !== undefined ? Math.max(100, Math.round(asNumber(req.body.sizeSqFt, list[idx].sizeSqFt))) : list[idx].sizeSqFt,
    monthlyRent: req.body?.monthlyRent !== undefined ? Math.max(0, asNumber(req.body.monthlyRent, list[idx].monthlyRent)) : list[idx].monthlyRent,
    depositAmount: req.body?.depositAmount !== undefined ? Math.max(0, asNumber(req.body.depositAmount, list[idx].depositAmount)) : list[idx].depositAmount,
    status: ['Occupied', 'Vacant', 'Reserved', 'Maintenance'].includes(req.body?.status)
      ? req.body.status
      : list[idx].status,
    notes: req.body?.notes !== undefined ? cleanString(req.body.notes, 500) : list[idx].notes,
    updatedAt: new Date().toISOString(),
  };
  writeJson('units', list);
  res.json(list[idx]);
});

app.delete('/api/units/:id', requireAuth, (req, res) => {
  const leases = readLeases();
  if (leases.some((l) => l.unitId === req.params.id && (l.status === 'Active' || l.status === 'Pending Renewal'))) {
    res.status(409).json({ error: 'Terminate the active lease linked to this unit before deleting it.' });
    return;
  }
  const list = readUnits();
  const next = list.filter((u) => u.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Unit not found.' });
    return;
  }
  writeJson('units', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Tenants CRUD
// ============================================================

app.get('/api/tenants', requireAuth, (_req, res) => {
  res.json(readTenants());
});

app.post('/api/tenants', requireAuth, (req, res) => {
  const fullName = cleanString(req.body?.fullName, 100);
  const email = cleanString(req.body?.email, 120).toLowerCase();
  if (!fullName || !EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Enter a tenant name and a valid email address.' });
    return;
  }
  const now = new Date().toISOString();
  const list = readTenants();
  const item: Tenant = {
    id: generateId('ten'),
    fullName,
    email,
    phone: cleanString(req.body?.phone, 40),
    emergencyContact: cleanString(req.body?.emergencyContact, 80),
    emergencyPhone: cleanString(req.body?.emergencyPhone, 40),
    occupation: cleanString(req.body?.occupation, 80),
    moveInPreference: cleanString(req.body?.moveInPreference, 60) || 'Flexible',
    status: ['Active', 'Prospective', 'Former'].includes(req.body?.status) ? req.body.status : 'Prospective',
    notes: cleanString(req.body?.notes, 500),
    createdAt: now,
    updatedAt: now,
  };
  list.push(item);
  writeJson('tenants', list);
  res.status(201).json(item);
});

app.put('/api/tenants/:id', requireAuth, (req, res) => {
  const list = readTenants();
  const idx = list.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Tenant not found.' });
    return;
  }
  const email = req.body?.email !== undefined ? cleanString(req.body.email, 120).toLowerCase() : list[idx].email;
  if (!EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Enter a valid email address.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    fullName: cleanString(req.body?.fullName, 100) || list[idx].fullName,
    email,
    phone: req.body?.phone !== undefined ? cleanString(req.body.phone, 40) : list[idx].phone,
    emergencyContact: req.body?.emergencyContact !== undefined ? cleanString(req.body.emergencyContact, 80) : list[idx].emergencyContact,
    emergencyPhone: req.body?.emergencyPhone !== undefined ? cleanString(req.body.emergencyPhone, 40) : list[idx].emergencyPhone,
    occupation: req.body?.occupation !== undefined ? cleanString(req.body.occupation, 80) : list[idx].occupation,
    moveInPreference: req.body?.moveInPreference !== undefined ? cleanString(req.body.moveInPreference, 60) : list[idx].moveInPreference,
    status: ['Active', 'Prospective', 'Former'].includes(req.body?.status) ? req.body.status : list[idx].status,
    notes: req.body?.notes !== undefined ? cleanString(req.body.notes, 500) : list[idx].notes,
    updatedAt: new Date().toISOString(),
  };
  writeJson('tenants', list);
  res.json(list[idx]);
});

app.delete('/api/tenants/:id', requireAuth, (req, res) => {
  const leases = readLeases();
  if (leases.some((l) => l.tenantId === req.params.id && (l.status === 'Active' || l.status === 'Pending Renewal'))) {
    res.status(409).json({ error: 'This tenant has an active lease. Terminate the lease before removing the profile.' });
    return;
  }
  const list = readTenants();
  const next = list.filter((t) => t.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Tenant not found.' });
    return;
  }
  writeJson('tenants', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Leases CRUD & Renewal
// ============================================================

app.get('/api/leases', requireAuth, (_req, res) => {
  res.json(readLeases());
});

app.post('/api/leases', requireAuth, (req, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  const unitId = cleanString(req.body?.unitId, 60);
  const tenantId = cleanString(req.body?.tenantId, 60);
  const startDate = cleanString(req.body?.startDate, 20);
  const endDate = cleanString(req.body?.endDate, 20);

  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select a valid property.' });
    return;
  }
  const unit = readUnits().find((u) => u.id === unitId && u.propertyId === propertyId);
  if (!unit) {
    res.status(400).json({ error: 'Select a unit that belongs to the chosen property.' });
    return;
  }
  if (!readTenants().some((t) => t.id === tenantId)) {
    res.status(400).json({ error: 'Select a valid tenant.' });
    return;
  }
  if (!startDate || !endDate || endDate <= startDate) {
    res.status(400).json({ error: 'Lease end date must be after the start date.' });
    return;
  }

  const now = new Date().toISOString();
  const list = readLeases();
  const status = ['Draft', 'Active', 'Pending Renewal', 'Expired', 'Terminated'].includes(req.body?.status)
    ? req.body.status
    : 'Active';

  const item: Lease = {
    id: generateId('lease'),
    propertyId,
    unitId,
    tenantId,
    leaseCode: cleanString(req.body?.leaseCode, 30) || `LSE ${new Date().getFullYear()} ${unit.unitNumber}`,
    startDate,
    endDate,
    monthlyRent: Math.max(0, asNumber(req.body?.monthlyRent, unit.monthlyRent)),
    securityDeposit: Math.max(0, asNumber(req.body?.securityDeposit, unit.depositAmount)),
    paymentDay: Math.max(1, Math.min(28, Math.round(asNumber(req.body?.paymentDay, 1)))),
    terms: cleanString(req.body?.terms, 600),
    status,
    renewalCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  list.push(item);
  writeJson('leases', list);
  syncUnitOccupancy(unitId);

  // Mark tenant active when an active lease is created.
  if (status === 'Active') {
    const tenants = readTenants();
    const ti = tenants.findIndex((t) => t.id === tenantId);
    if (ti !== -1 && tenants[ti].status !== 'Active') {
      tenants[ti] = { ...tenants[ti], status: 'Active', updatedAt: now };
      writeJson('tenants', tenants);
    }

    // Create initial simulated rent schedule entry.
    const rentRecords = readRentRecords();
    const startObj = new Date(`${startDate}T00:00:00Z`);
    const periodLabel = startObj.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    rentRecords.push({
      id: generateId('rent'),
      leaseId: item.id,
      propertyId,
      unitId,
      tenantId,
      periodLabel,
      dueDate: startDate,
      amountDue: item.monthlyRent,
      amountPaid: 0,
      status: 'Scheduled',
      isSimulated: true,
      payments: [],
      notes: 'Auto scheduled from new lease agreement.',
      createdAt: now,
      updatedAt: now,
    });
    writeJson('rentRecords', rentRecords);
  }

  res.status(201).json(item);
});

app.put('/api/leases/:id', requireAuth, (req, res) => {
  const list = readLeases();
  const idx = list.findIndex((l) => l.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Lease not found.' });
    return;
  }
  const prevUnitId = list[idx].unitId;
  const startDate = req.body?.startDate ? cleanString(req.body.startDate, 20) : list[idx].startDate;
  const endDate = req.body?.endDate ? cleanString(req.body.endDate, 20) : list[idx].endDate;
  if (endDate <= startDate) {
    res.status(400).json({ error: 'End date must come after start date.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    startDate,
    endDate,
    monthlyRent: req.body?.monthlyRent !== undefined ? Math.max(0, asNumber(req.body.monthlyRent, list[idx].monthlyRent)) : list[idx].monthlyRent,
    securityDeposit: req.body?.securityDeposit !== undefined ? Math.max(0, asNumber(req.body.securityDeposit, list[idx].securityDeposit)) : list[idx].securityDeposit,
    paymentDay: req.body?.paymentDay !== undefined ? Math.max(1, Math.min(28, Math.round(asNumber(req.body.paymentDay, list[idx].paymentDay)))) : list[idx].paymentDay,
    terms: req.body?.terms !== undefined ? cleanString(req.body.terms, 600) : list[idx].terms,
    status: ['Draft', 'Active', 'Pending Renewal', 'Expired', 'Terminated'].includes(req.body?.status)
      ? req.body.status
      : list[idx].status,
    updatedAt: new Date().toISOString(),
  };
  writeJson('leases', list);
  syncUnitOccupancy(prevUnitId);
  res.json(list[idx]);
});

app.post('/api/leases/:id/renew', requireAuth, (req, res) => {
  const list = readLeases();
  const idx = list.findIndex((l) => l.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Lease not found.' });
    return;
  }
  const current = list[idx];
  const months = Math.max(1, Math.min(60, Math.round(asNumber(req.body?.months, 12))));
  const newMonthlyRent = Math.max(0, asNumber(req.body?.monthlyRent, current.monthlyRent));
  const endObj = new Date(`${current.endDate}T00:00:00Z`);
  endObj.setUTCMonth(endObj.getUTCMonth() + months);
  const newEndDate = endObj.toISOString().slice(0, 10);

  list[idx] = {
    ...current,
    endDate: newEndDate,
    monthlyRent: newMonthlyRent,
    status: 'Active',
    renewalCount: current.renewalCount + 1,
    updatedAt: new Date().toISOString(),
  };
  writeJson('leases', list);
  syncUnitOccupancy(current.unitId);

  const units = readUnits();
  const ui = units.findIndex((u) => u.id === current.unitId);
  if (ui !== -1) {
    units[ui] = { ...units[ui], monthlyRent: newMonthlyRent, updatedAt: new Date().toISOString() };
    writeJson('units', units);
  }

  res.json(list[idx]);
});

app.delete('/api/leases/:id', requireAuth, (req, res) => {
  const list = readLeases();
  const target = list.find((l) => l.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Lease not found.' });
    return;
  }
  writeJson('leases', list.filter((l) => l.id !== req.params.id));
  syncUnitOccupancy(target.unitId);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Simulated Rent Records & Ledger
// ============================================================

app.get('/api/rent', requireAuth, (_req, res) => {
  res.json(readRentRecords());
});

app.post('/api/rent', requireAuth, (req, res) => {
  const leaseId = cleanString(req.body?.leaseId, 60);
  const lease = readLeases().find((l) => l.id === leaseId);
  if (!lease) {
    res.status(400).json({ error: 'Select an existing lease to add a rent schedule entry.' });
    return;
  }
  const dueDate = cleanString(req.body?.dueDate, 20);
  const amountDue = Math.max(1, asNumber(req.body?.amountDue, lease.monthlyRent));
  const periodLabel = cleanString(req.body?.periodLabel, 40) || dueDate.slice(0, 7);
  const now = new Date().toISOString();

  const item: RentRecord = {
    id: generateId('rent'),
    leaseId: lease.id,
    propertyId: lease.propertyId,
    unitId: lease.unitId,
    tenantId: lease.tenantId,
    periodLabel,
    dueDate: dueDate || now.slice(0, 10),
    amountDue,
    amountPaid: 0,
    status: dueDate && dueDate < now.slice(0, 10) ? 'Overdue' : 'Scheduled',
    isSimulated: true,
    payments: [],
    notes: cleanString(req.body?.notes, 400),
    createdAt: now,
    updatedAt: now,
  };
  const list = readRentRecords();
  list.push(item);
  writeJson('rentRecords', list);
  res.status(201).json(item);
});

app.post('/api/rent/:id/record-payment', requireAuth, (req, res) => {
  const list = readRentRecords();
  const idx = list.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Rent record not found.' });
    return;
  }
  const amount = asNumber(req.body?.amount, 0);
  if (amount <= 0) {
    res.status(400).json({ error: 'Enter a simulated payment amount greater than zero.' });
    return;
  }
  const methodInput = cleanString(req.body?.method, 50);
  const method = (
    [
      'Simulated Bank Transfer',
      'Simulated Check Entry',
      'Simulated Cash Log',
      'Simulated Card Log',
    ].includes(methodInput)
      ? methodInput
      : 'Simulated Bank Transfer'
  ) as RentRecord['payments'][number]['method'];

  const paidDate = cleanString(req.body?.paidDate, 20) || new Date().toISOString().slice(0, 10);
  const entry = {
    id: generateId('pay'),
    amount,
    paidDate,
    method,
    reference: cleanString(req.body?.reference, 40) || `SIM ${Date.now().toString().slice(-5)}`,
    note: cleanString(req.body?.note, 200) || 'Simulated demonstration entry',
  };

  const payments = [...list[idx].payments, entry];
  const amountPaid = Math.round(payments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
  const status: RentRecord['status'] =
    amountPaid >= list[idx].amountDue
      ? 'Paid'
      : amountPaid > 0
      ? 'Partial'
      : list[idx].dueDate < new Date().toISOString().slice(0, 10)
      ? 'Overdue'
      : 'Scheduled';

  list[idx] = {
    ...list[idx],
    payments,
    amountPaid,
    status,
    isSimulated: true,
    updatedAt: new Date().toISOString(),
  };
  writeJson('rentRecords', list);
  res.json(list[idx]);
});

app.delete('/api/rent/:id', requireAuth, (req, res) => {
  const list = readRentRecords();
  const next = list.filter((r) => r.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Rent record not found.' });
    return;
  }
  writeJson('rentRecords', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Maintenance Center & Status Transitions
// ============================================================

app.get('/api/maintenance', requireAuth, (_req, res) => {
  res.json(readMaintenance());
});

app.post('/api/maintenance', requireAuth, (req: AuthenticatedRequest, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  const title = cleanString(req.body?.title, 120);
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select an existing property.' });
    return;
  }
  if (!title) {
    res.status(400).json({ error: 'Enter a short summary title for the request.' });
    return;
  }
  const now = new Date().toISOString();
  const list = readMaintenance();
  const item: MaintenanceRequest = {
    id: generateId('mnt'),
    ticketCode: `MNT ${2046 + list.length}`,
    propertyId,
    unitId: cleanString(req.body?.unitId, 60) || undefined,
    vendorId: cleanString(req.body?.vendorId, 60) || undefined,
    title,
    description: cleanString(req.body?.description, 800),
    category: ['Plumbing', 'Electrical', 'HVAC', 'Appliance', 'Structural', 'Grounds', 'Safety'].includes(req.body?.category)
      ? req.body.category
      : 'Plumbing',
    priority: ['Low', 'Medium', 'High', 'Urgent'].includes(req.body?.priority) ? req.body.priority : 'Medium',
    status: 'Open',
    reportedBy: cleanString(req.body?.reportedBy, 80) || req.user?.name || 'Operations Team',
    estimatedCost: Math.max(0, asNumber(req.body?.estimatedCost, 0)),
    actualCost: Math.max(0, asNumber(req.body?.actualCost, 0)),
    scheduledDate: cleanString(req.body?.scheduledDate, 20) || now.slice(0, 10),
    history: [
      {
        id: generateId('mh'),
        timestamp: now,
        author: req.user?.name || 'Property Manager',
        fromStatus: 'Created',
        toStatus: 'Open',
        note: 'Request logged in EstateFlow maintenance center.',
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  list.unshift(item);
  writeJson('maintenance', list);
  res.status(201).json(item);
});

app.put('/api/maintenance/:id', requireAuth, (req, res) => {
  const list = readMaintenance();
  const idx = list.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Maintenance request not found.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    title: cleanString(req.body?.title, 120) || list[idx].title,
    description: req.body?.description !== undefined ? cleanString(req.body.description, 800) : list[idx].description,
    vendorId: req.body?.vendorId !== undefined ? cleanString(req.body.vendorId, 60) || undefined : list[idx].vendorId,
    priority: ['Low', 'Medium', 'High', 'Urgent'].includes(req.body?.priority) ? req.body.priority : list[idx].priority,
    estimatedCost: req.body?.estimatedCost !== undefined ? Math.max(0, asNumber(req.body.estimatedCost, list[idx].estimatedCost)) : list[idx].estimatedCost,
    actualCost: req.body?.actualCost !== undefined ? Math.max(0, asNumber(req.body.actualCost, list[idx].actualCost)) : list[idx].actualCost,
    scheduledDate: req.body?.scheduledDate !== undefined ? cleanString(req.body.scheduledDate, 20) : list[idx].scheduledDate,
    updatedAt: new Date().toISOString(),
  };
  writeJson('maintenance', list);
  res.json(list[idx]);
});

app.post('/api/maintenance/:id/transition', requireAuth, (req: AuthenticatedRequest, res) => {
  const list = readMaintenance();
  const idx = list.findIndex((m) => m.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Maintenance request not found.' });
    return;
  }
  const current = list[idx];
  const nextStatus = cleanString(req.body?.status, 30) as MaintenanceStatus;
  if (!MAINTENANCE_TRANSITIONS[current.status]?.includes(nextStatus)) {
    res.status(400).json({ error: `Cannot move from ${current.status} to ${nextStatus}.` });
    return;
  }
  const now = new Date().toISOString();
  const note = cleanString(req.body?.note, 400) || `Status updated to ${nextStatus}.`;
  const actualCost = req.body?.actualCost !== undefined ? Math.max(0, asNumber(req.body.actualCost, current.actualCost)) : current.actualCost;

  list[idx] = {
    ...current,
    status: nextStatus,
    actualCost,
    resolvedDate: nextStatus === 'Completed' || nextStatus === 'Closed' ? now.slice(0, 10) : current.resolvedDate,
    history: [
      ...current.history,
      {
        id: generateId('mh'),
        timestamp: now,
        author: req.user?.name || 'Property Manager',
        fromStatus: current.status,
        toStatus: nextStatus,
        note,
      },
    ],
    updatedAt: now,
  };
  writeJson('maintenance', list);
  res.json(list[idx]);
});

app.delete('/api/maintenance/:id', requireAuth, (req, res) => {
  const list = readMaintenance();
  const next = list.filter((m) => m.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Maintenance request not found.' });
    return;
  }
  writeJson('maintenance', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Inspections CRUD
// ============================================================

app.get('/api/inspections', requireAuth, (_req, res) => {
  res.json(readInspections());
});

app.post('/api/inspections', requireAuth, (req: AuthenticatedRequest, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select a valid property.' });
    return;
  }
  const now = new Date().toISOString();
  const list = readInspections();
  const rawUrls: string[] = Array.isArray(req.body?.imageUrls) ? req.body.imageUrls : [];
  const safeUrls = rawUrls.map((u) => cleanString(u, 300)).filter((u) => u && isValidImageUrl(u)).slice(0, 8);

  const item: Inspection = {
    id: generateId('ins'),
    inspectionCode: `INS ${405 + list.length}`,
    propertyId,
    unitId: cleanString(req.body?.unitId, 60) || undefined,
    type: ['Move In', 'Move Out', 'Routine Quarterly', 'Safety Compliance', 'Pre Renewal'].includes(req.body?.type)
      ? req.body.type
      : 'Routine Quarterly',
    inspectorName: cleanString(req.body?.inspectorName, 80) || req.user?.name || 'Inspector',
    scheduledDate: cleanString(req.body?.scheduledDate, 20) || now.slice(0, 10),
    completedDate: req.body?.status === 'Completed' ? now.slice(0, 10) : undefined,
    status: ['Scheduled', 'In Progress', 'Completed', 'Follow Up Required'].includes(req.body?.status)
      ? req.body.status
      : 'Scheduled',
    overallCondition: ['Excellent', 'Good', 'Fair', 'Needs Attention'].includes(req.body?.overallCondition)
      ? req.body.overallCondition
      : 'Good',
    findings: cleanString(req.body?.findings, 800),
    followUpAction: cleanString(req.body?.followUpAction, 500),
    followUpDueDate: cleanString(req.body?.followUpDueDate, 20) || undefined,
    imageUrls: safeUrls,
    createdAt: now,
    updatedAt: now,
  };
  list.unshift(item);
  writeJson('inspections', list);
  res.status(201).json(item);
});

app.put('/api/inspections/:id', requireAuth, (req, res) => {
  const list = readInspections();
  const idx = list.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Inspection not found.' });
    return;
  }
  const rawUrls: string[] | undefined = Array.isArray(req.body?.imageUrls) ? req.body.imageUrls : undefined;
  const imageUrls = rawUrls
    ? rawUrls.map((u) => cleanString(u, 300)).filter((u) => u && isValidImageUrl(u)).slice(0, 8)
    : list[idx].imageUrls;

  const status = ['Scheduled', 'In Progress', 'Completed', 'Follow Up Required'].includes(req.body?.status)
    ? req.body.status
    : list[idx].status;

  list[idx] = {
    ...list[idx],
    status,
    overallCondition: ['Excellent', 'Good', 'Fair', 'Needs Attention'].includes(req.body?.overallCondition)
      ? req.body.overallCondition
      : list[idx].overallCondition,
    findings: req.body?.findings !== undefined ? cleanString(req.body.findings, 800) : list[idx].findings,
    followUpAction: req.body?.followUpAction !== undefined ? cleanString(req.body.followUpAction, 500) : list[idx].followUpAction,
    followUpDueDate: req.body?.followUpDueDate !== undefined ? cleanString(req.body.followUpDueDate, 20) || undefined : list[idx].followUpDueDate,
    completedDate: status === 'Completed' && !list[idx].completedDate ? new Date().toISOString().slice(0, 10) : list[idx].completedDate,
    imageUrls,
    updatedAt: new Date().toISOString(),
  };
  writeJson('inspections', list);
  res.json(list[idx]);
});

app.delete('/api/inspections/:id', requireAuth, (req, res) => {
  const list = readInspections();
  const next = list.filter((i) => i.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Inspection not found.' });
    return;
  }
  writeJson('inspections', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Expenses CRUD
// ============================================================

app.get('/api/expenses', requireAuth, (_req, res) => {
  res.json(readExpenses());
});

app.post('/api/expenses', requireAuth, (req, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  const title = cleanString(req.body?.title, 120);
  const amount = asNumber(req.body?.amount, 0);
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select a valid property.' });
    return;
  }
  if (!title || amount <= 0) {
    res.status(400).json({ error: 'Enter an expense title and an amount greater than zero.' });
    return;
  }
  const now = new Date().toISOString();
  const item: Expense = {
    id: generateId('exp'),
    propertyId,
    maintenanceRequestId: cleanString(req.body?.maintenanceRequestId, 60) || undefined,
    vendorId: cleanString(req.body?.vendorId, 60) || undefined,
    category: [
      'Maintenance',
      'Utilities',
      'Insurance',
      'Property Tax',
      'Landscaping',
      'Management Fee',
      'Capital Improvement',
      'Cleaning',
    ].includes(req.body?.category)
      ? req.body.category
      : 'Maintenance',
    title,
    description: cleanString(req.body?.description, 500),
    amount: Math.round(amount * 100) / 100,
    expenseDate: cleanString(req.body?.expenseDate, 20) || now.slice(0, 10),
    paymentReference: cleanString(req.body?.paymentReference, 40) || `EXP ${Date.now().toString().slice(-5)}`,
    recurring: Boolean(req.body?.recurring),
    createdAt: now,
    updatedAt: now,
  };
  const list = readExpenses();
  list.unshift(item);
  writeJson('expenses', list);
  res.status(201).json(item);
});

app.delete('/api/expenses/:id', requireAuth, (req, res) => {
  const list = readExpenses();
  const next = list.filter((e) => e.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Expense record not found.' });
    return;
  }
  writeJson('expenses', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Vendors CRUD
// ============================================================

app.get('/api/vendors', requireAuth, (_req, res) => {
  res.json(readVendors());
});

app.post('/api/vendors', requireAuth, (req, res) => {
  const companyName = cleanString(req.body?.companyName, 100);
  const email = cleanString(req.body?.email, 120).toLowerCase();
  if (!companyName || !EMAIL_RE.test(email)) {
    res.status(400).json({ error: 'Enter a company name and valid email address.' });
    return;
  }
  const now = new Date().toISOString();
  const item: Vendor = {
    id: generateId('ven'),
    companyName,
    contactName: cleanString(req.body?.contactName, 80),
    specialty: [
      'Plumbing',
      'Electrical',
      'HVAC',
      'Landscaping',
      'General Contracting',
      'Roofing',
      'Cleaning',
      'Safety Systems',
    ].includes(req.body?.specialty)
      ? req.body.specialty
      : 'General Contracting',
    email,
    phone: cleanString(req.body?.phone, 40),
    city: cleanString(req.body?.city, 60),
    hourlyRate: Math.max(0, asNumber(req.body?.hourlyRate, 110)),
    preferred: Boolean(req.body?.preferred),
    insuranceExpiry: cleanString(req.body?.insuranceExpiry, 20) || '2027-12-31',
    notes: cleanString(req.body?.notes, 500),
    createdAt: now,
    updatedAt: now,
  };
  const list = readVendors();
  list.push(item);
  writeJson('vendors', list);
  res.status(201).json(item);
});

app.put('/api/vendors/:id', requireAuth, (req, res) => {
  const list = readVendors();
  const idx = list.findIndex((v) => v.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Vendor not found.' });
    return;
  }
  list[idx] = {
    ...list[idx],
    companyName: cleanString(req.body?.companyName, 100) || list[idx].companyName,
    contactName: req.body?.contactName !== undefined ? cleanString(req.body.contactName, 80) : list[idx].contactName,
    phone: req.body?.phone !== undefined ? cleanString(req.body.phone, 40) : list[idx].phone,
    city: req.body?.city !== undefined ? cleanString(req.body.city, 60) : list[idx].city,
    hourlyRate: req.body?.hourlyRate !== undefined ? Math.max(0, asNumber(req.body.hourlyRate, list[idx].hourlyRate)) : list[idx].hourlyRate,
    preferred: req.body?.preferred !== undefined ? Boolean(req.body.preferred) : list[idx].preferred,
    insuranceExpiry: req.body?.insuranceExpiry !== undefined ? cleanString(req.body.insuranceExpiry, 20) : list[idx].insuranceExpiry,
    notes: req.body?.notes !== undefined ? cleanString(req.body.notes, 500) : list[idx].notes,
    updatedAt: new Date().toISOString(),
  };
  writeJson('vendors', list);
  res.json(list[idx]);
});

app.delete('/api/vendors/:id', requireAuth, (req, res) => {
  const list = readVendors();
  const next = list.filter((v) => v.id !== req.params.id);
  if (next.length === list.length) {
    res.status(404).json({ error: 'Vendor not found.' });
    return;
  }
  writeJson('vendors', next);
  res.json({ deleted: req.params.id });
});

// ============================================================
// Documents & Safe Local Uploads
// ============================================================

function saveBase64Upload(originalName: string, base64Data: string): { storedName: string; sizeBytes: number; ext: string } {
  const rawExt = path.extname(originalName).toLowerCase();
  const ext = ALLOWED_UPLOAD_EXT.has(rawExt) ? rawExt : '';
  if (!ext) {
    throw new Error('Unsupported file type. Upload PNG, JPG, WEBP, PDF, TXT, or CSV files.');
  }
  const cleaned = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  const buf = Buffer.from(cleaned, 'base64');
  if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
    throw new Error('Upload failed. Keep files under 5 MB.');
  }
  const storedName = `${crypto.randomUUID()}${ext}`;
  const resolved = path.resolve(UPLOADS_DIR, storedName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.writeFileSync(resolved, buf);
  return { storedName, sizeBytes: buf.length, ext };
}

app.post('/api/uploads', requireAuth, (req, res) => {
  try {
    const fileName = cleanString(req.body?.fileName, 140);
    const dataUrl = String(req.body?.dataUrl ?? '');
    if (!fileName || !dataUrl) {
      res.status(400).json({ error: 'Provide both a file name and file content.' });
      return;
    }
    const { storedName, sizeBytes } = saveBase64Upload(fileName, dataUrl);
    res.status(201).json({
      storedName,
      sizeBytes,
      url: `/api/uploads/${storedName}`,
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
  }
});

app.get('/api/uploads/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  if (!/^[a-f0-9-]+\.(png|jpg|jpeg|webp|pdf|txt|csv)$/i.test(filename)) {
    res.status(400).json({ error: 'Invalid file reference.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  const ext = path.extname(filename).toLowerCase();
  if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  }
  res.sendFile(resolved);
});

app.get('/api/documents', requireAuth, (_req, res) => {
  res.json(readDocuments());
});

app.post('/api/documents', requireAuth, (req: AuthenticatedRequest, res) => {
  const propertyId = cleanString(req.body?.propertyId, 60);
  const title = cleanString(req.body?.title, 120);
  const fileName = cleanString(req.body?.fileName, 140) || 'document.pdf';
  if (!readProperties().some((p) => p.id === propertyId)) {
    res.status(400).json({ error: 'Select a valid property.' });
    return;
  }
  if (!title) {
    res.status(400).json({ error: 'Enter a document title.' });
    return;
  }

  let storedName: string | undefined;
  let sizeBytes = Math.max(0, Math.round(asNumber(req.body?.sizeBytes, 0)));
  if (req.body?.dataUrl) {
    try {
      const saved = saveBase64Upload(fileName, String(req.body.dataUrl));
      storedName = saved.storedName;
      sizeBytes = saved.sizeBytes;
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'File upload failed.' });
      return;
    }
  }

  const now = new Date().toISOString();
  const item: DocumentRecord = {
    id: generateId('doc'),
    propertyId,
    unitId: cleanString(req.body?.unitId, 60) || undefined,
    leaseId: cleanString(req.body?.leaseId, 60) || undefined,
    inspectionId: cleanString(req.body?.inspectionId, 60) || undefined,
    title,
    category: [
      'Lease Agreement',
      'Inspection Report',
      'Property Deed',
      'Insurance Policy',
      'Invoice',
      'Compliance Certificate',
      'Floor Plan',
    ].includes(req.body?.category)
      ? req.body.category
      : 'Lease Agreement',
    fileName,
    storedName,
    mimeType: cleanString(req.body?.mimeType, 80) || 'application/pdf',
    sizeBytes,
    uploadedBy: req.user?.name || 'Property Manager',
    uploadedAt: now,
    notes: cleanString(req.body?.notes, 400),
  };
  const list = readDocuments();
  list.unshift(item);
  writeJson('documents', list);
  res.status(201).json(item);
});

app.delete('/api/documents/:id', requireAuth, (req, res) => {
  const list = readDocuments();
  const target = list.find((d) => d.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  if (target.storedName && /^[a-f0-9-]+\.(png|jpg|jpeg|webp|pdf|txt|csv)$/i.test(target.storedName)) {
    const filePath = path.resolve(UPLOADS_DIR, target.storedName);
    if (filePath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  writeJson('documents', list.filter((d) => d.id !== req.params.id));
  res.json({ deleted: req.params.id });
});

// ============================================================
// Reports, CSV Exports, Settings, Backups, Demo Reset
// ============================================================

app.get('/api/reports/summary', requireAuth, (_req, res) => {
  const properties = readProperties();
  const units = readUnits();
  const leases = readLeases();
  const rentRecords = readRentRecords();
  const expenses = readExpenses();
  const maintenance = readMaintenance();

  const propertyFinancials = properties.map((p) => {
    const propUnits = units.filter((u) => u.propertyId === p.id);
    const occupied = propUnits.filter((u) => u.status === 'Occupied').length;
    const rentCollected = rentRecords.filter((r) => r.propertyId === p.id).reduce((s, r) => s + r.amountPaid, 0);
    const rentDue = rentRecords.filter((r) => r.propertyId === p.id).reduce((s, r) => s + r.amountDue, 0);
    const totalExpenses = expenses.filter((e) => e.propertyId === p.id).reduce((s, e) => s + e.amount, 0);
    const openTickets = maintenance.filter(
      (m) => m.propertyId === p.id && ['Open', 'In Progress', 'Awaiting Parts'].includes(m.status)
    ).length;

    return {
      id: p.id,
      name: p.name,
      category: p.category,
      totalUnits: propUnits.length,
      occupiedUnits: occupied,
      occupancyRate: propUnits.length ? Math.round((occupied / propUnits.length) * 1000) / 10 : 0,
      rentDue,
      rentCollected,
      totalExpenses,
      netOperating: Math.round((rentCollected - totalExpenses) * 100) / 100,
      openTickets,
    };
  });

  const expenseByCategoryMap = new Map<string, number>();
  for (const e of expenses) {
    expenseByCategoryMap.set(e.category, (expenseByCategoryMap.get(e.category) || 0) + e.amount);
  }
  const expenseByCategory = Array.from(expenseByCategoryMap.entries())
    .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);

  const maintenanceByStatusMap = new Map<string, number>();
  for (const m of maintenance) {
    maintenanceByStatusMap.set(m.status, (maintenanceByStatusMap.get(m.status) || 0) + 1);
  }
  const maintenanceByStatus = Array.from(maintenanceByStatusMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  res.json({
    propertyFinancials,
    expenseByCategory,
    maintenanceByStatus,
    totals: {
      totalRentDue: rentRecords.reduce((s, r) => s + r.amountDue, 0),
      totalRentCollected: rentRecords.reduce((s, r) => s + r.amountPaid, 0),
      totalExpenses: Math.round(expenses.reduce((s, e) => s + e.amount, 0) * 100) / 100,
      totalActiveLeases: leases.filter((l) => l.status === 'Active' || l.status === 'Pending Renewal').length,
      totalUnits: units.length,
      occupiedUnits: units.filter((u) => u.status === 'Occupied').length,
    },
  });
});

app.get('/api/export/:entity', requireAuth, (req, res) => {
  const entity = String(req.params.entity).toLowerCase();
  const propMap = new Map(readProperties().map((p) => [p.id, p.name]));
  const unitMap = new Map(readUnits().map((u) => [u.id, u.unitNumber]));
  const tenantMap = new Map(readTenants().map((t) => [t.id, t.fullName]));

  let csv = '';
  let fileName = `estateflow-${entity}.csv`;

  if (entity === 'properties.csv' || entity === 'properties') {
    csv = toCsv(
      ['Code', 'Name', 'Category', 'Status', 'Address', 'City', 'Region', 'Floors', 'SqFt', 'Year Built', 'Manager'],
      readProperties().map((p) => [p.code, p.name, p.category, p.status, p.address, p.city, p.region, p.floors, p.totalSqFt, p.yearBuilt, p.managerName])
    );
    fileName = 'estateflow-properties.csv';
  } else if (entity === 'units.csv' || entity === 'units') {
    csv = toCsv(
      ['Property', 'Building', 'Floor', 'Unit', 'Layout', 'Beds', 'Baths', 'SqFt', 'Monthly Rent', 'Deposit', 'Status'],
      readUnits().map((u) => [propMap.get(u.propertyId) || u.propertyId, u.building, u.floor, u.unitNumber, u.layout, u.bedrooms, u.bathrooms, u.sizeSqFt, u.monthlyRent, u.depositAmount, u.status])
    );
    fileName = 'estateflow-units.csv';
  } else if (entity === 'rent.csv' || entity === 'rent') {
    csv = toCsv(
      ['Period', 'Due Date', 'Property', 'Unit', 'Tenant', 'Amount Due', 'Amount Paid', 'Status', 'Simulated Record'],
      readRentRecords().map((r) => [r.periodLabel, r.dueDate, propMap.get(r.propertyId) || r.propertyId, unitMap.get(r.unitId) || r.unitId, tenantMap.get(r.tenantId) || r.tenantId, r.amountDue, r.amountPaid, r.status, 'Yes'])
    );
    fileName = 'estateflow-rent-ledger.csv';
  } else if (entity === 'expenses.csv' || entity === 'expenses') {
    csv = toCsv(
      ['Date', 'Property', 'Category', 'Title', 'Amount', 'Reference', 'Recurring'],
      readExpenses().map((e) => [e.expenseDate, propMap.get(e.propertyId) || e.propertyId, e.category, e.title, e.amount, e.paymentReference, e.recurring ? 'Yes' : 'No'])
    );
    fileName = 'estateflow-expenses.csv';
  } else if (entity === 'maintenance.csv' || entity === 'maintenance') {
    csv = toCsv(
      ['Ticket', 'Property', 'Unit', 'Title', 'Category', 'Priority', 'Status', 'Scheduled Date', 'Estimated Cost', 'Actual Cost'],
      readMaintenance().map((m) => [m.ticketCode, propMap.get(m.propertyId) || m.propertyId, m.unitId ? unitMap.get(m.unitId) || m.unitId : 'Common Area', m.title, m.category, m.priority, m.status, m.scheduledDate, m.estimatedCost, m.actualCost])
    );
    fileName = 'estateflow-maintenance.csv';
  } else if (entity === 'leases.csv' || entity === 'leases') {
    csv = toCsv(
      ['Lease Code', 'Property', 'Unit', 'Tenant', 'Start Date', 'End Date', 'Monthly Rent', 'Deposit', 'Status', 'Renewals'],
      readLeases().map((l) => [l.leaseCode, propMap.get(l.propertyId) || l.propertyId, unitMap.get(l.unitId) || l.unitId, tenantMap.get(l.tenantId) || l.tenantId, l.startDate, l.endDate, l.monthlyRent, l.securityDeposit, l.status, l.renewalCount])
    );
    fileName = 'estateflow-leases.csv';
  } else {
    res.status(404).json({ error: 'Unknown export dataset.' });
    return;
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.send(csv);
});

app.get('/api/settings', requireAuth, (_req, res) => {
  res.json(readSettings());
});

app.put('/api/settings', requireAuth, (req, res) => {
  const current = readSettings();
  const next: AppSettings = {
    ...current,
    portfolioName: cleanString(req.body?.portfolioName, 100) || current.portfolioName,
    currency: ['USD', 'EUR', 'GBP', 'CAD'].includes(req.body?.currency) ? req.body.currency : current.currency,
    fiscalYearStart: cleanString(req.body?.fiscalYearStart, 20) || current.fiscalYearStart,
    defaultPaymentDay: req.body?.defaultPaymentDay !== undefined ? Math.max(1, Math.min(28, Math.round(asNumber(req.body.defaultPaymentDay, current.defaultPaymentDay)))) : current.defaultPaymentDay,
    lateFeeGraceDays: req.body?.lateFeeGraceDays !== undefined ? Math.max(0, Math.min(30, Math.round(asNumber(req.body.lateFeeGraceDays, current.lateFeeGraceDays)))) : current.lateFeeGraceDays,
    propertyCategories: Array.isArray(req.body?.propertyCategories) ? req.body.propertyCategories.map((c: unknown) => cleanString(c, 40)).filter(Boolean).slice(0, 12) : current.propertyCategories,
    maintenanceCategories: Array.isArray(req.body?.maintenanceCategories) ? req.body.maintenanceCategories.map((c: unknown) => cleanString(c, 40)).filter(Boolean).slice(0, 16) : current.maintenanceCategories,
    expenseCategories: Array.isArray(req.body?.expenseCategories) ? req.body.expenseCategories.map((c: unknown) => cleanString(c, 40)).filter(Boolean).slice(0, 16) : current.expenseCategories,
    demoModeBanner: req.body?.demoModeBanner !== undefined ? Boolean(req.body.demoModeBanner) : current.demoModeBanner,
    dateFormat: ['MMM D, YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY'].includes(req.body?.dateFormat) ? req.body.dateFormat : current.dateFormat,
    updatedAt: new Date().toISOString(),
  };
  writeJson('settings', next);
  res.json(next);
});

app.get('/api/backups', requireAuth, (_req, res) => {
  res.json(listBackups());
});

app.post('/api/backups', requireAuth, (_req, res) => {
  const meta = createBackup('manual');
  res.status(201).json(meta);
});

app.post('/api/demo/reset', requireAuth, (_req, res) => {
  resetPortfolioToSeed();
  res.json({ status: 'reset_complete' });
});

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EstateFlow running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EstateFlow server:', err);
  process.exit(1);
});
