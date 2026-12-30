import type {
  AppSettings,
  BackupMeta,
  DocumentRecord,
  Expense,
  Inspection,
  Lease,
  MaintenanceRequest,
  MaintenanceStatus,
  Property,
  RentRecord,
  SafeUser,
  SearchResult,
  Tenant,
  Unit,
  Vendor,
} from './types';

// Keep auth token strictly in memory (never in localStorage).
let sessionToken: string | null = null;

export function setAuthToken(token: string | null): void {
  sessionToken = token;
}

export function getAuthToken(): string | null {
  return sessionToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (sessionToken) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  }
  const response = await fetch(path, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = 'Something went wrong. Please try again.';
    try {
      const data = (await response.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // Keep default message.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export interface DashboardPayload {
  metrics: {
    totalProperties: number;
    totalUnits: number;
    occupiedUnits: number;
    vacantUnits: number;
    reservedUnits: number;
    maintenanceUnits: number;
    occupancyRate: number;
    activeTenants: number;
    activeLeases: number;
    pendingRenewals: number;
    monthlyScheduledRent: number;
    decemberCollected: number;
    outstandingRent: number;
    decemberExpenses: number;
    openMaintenanceCount: number;
    urgentMaintenanceCount: number;
    followUpInspectionsCount: number;
    vendorCount: number;
    documentCount: number;
  };
  cashflowSeries: Array<{
    month: string;
    collected: number;
    due: number;
    expenses: number;
  }>;
  recentMaintenance: MaintenanceRequest[];
  upcomingLeases: Lease[];
  upcomingInspections: Inspection[];
  propertyBreakdown: Array<{
    id: string;
    name: string;
    category: string;
    city: string;
    imageUrl: string;
    totalUnits: number;
    occupiedUnits: number;
    vacantUnits: number;
    monthlyRent: number;
  }>;
}

export interface PublicShowcase {
  summary: {
    propertyCount: number;
    unitCount: number;
    occupiedCount: number;
    occupancyRate: number;
    cities: string[];
  };
  previews: Array<{
    id: string;
    name: string;
    category: string;
    city: string;
    region: string;
    yearBuilt: number;
    totalSqFt: number;
    unitCount: number;
    occupiedCount: number;
    imageUrl: string;
    description: string;
  }>;
}

export interface ReportsSummary {
  propertyFinancials: Array<{
    id: string;
    name: string;
    category: string;
    totalUnits: number;
    occupiedUnits: number;
    occupancyRate: number;
    rentDue: number;
    rentCollected: number;
    totalExpenses: number;
    netOperating: number;
    openTickets: number;
  }>;
  expenseByCategory: Array<{ category: string; amount: number }>;
  maintenanceByStatus: Array<{ status: string; count: number }>;
  totals: {
    totalRentDue: number;
    totalRentCollected: number;
    totalExpenses: number;
    totalActiveLeases: number;
    totalUnits: number;
    occupiedUnits: number;
  };
}

export const api = {
  getPublicShowcase: () => request<PublicShowcase>('/api/public/showcase'),

  register: (body: { name: string; email: string; password: string; company?: string; phone?: string; role?: string }) =>
    request<{ token: string; user: SafeUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: SafeUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  startDemo: () =>
    request<{ token: string; user: SafeUser }>('/api/auth/demo', { method: 'POST' }),
  logout: () => request<{ status: string }>('/api/auth/logout', { method: 'POST' }),
  updateProfile: (body: Partial<SafeUser>) =>
    request<{ user: SafeUser }>('/api/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  updatePassword: (body: { currentPassword: string; newPassword: string }) =>
    request<{ status: string }>('/api/auth/password', { method: 'PUT', body: JSON.stringify(body) }),

  getDashboard: () => request<DashboardPayload>('/api/dashboard'),
  search: (q: string) => request<{ results: SearchResult[] }>(`/api/search?q=${encodeURIComponent(q)}`),

  getProperties: () => request<Property[]>('/api/properties'),
  createProperty: (body: Partial<Property>) =>
    request<Property>('/api/properties', { method: 'POST', body: JSON.stringify(body) }),
  updateProperty: (id: string, body: Partial<Property>) =>
    request<Property>(`/api/properties/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProperty: (id: string) =>
    request<{ deleted: string }>(`/api/properties/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getUnits: () => request<Unit[]>('/api/units'),
  createUnit: (body: Partial<Unit>) =>
    request<Unit>('/api/units', { method: 'POST', body: JSON.stringify(body) }),
  updateUnit: (id: string, body: Partial<Unit>) =>
    request<Unit>(`/api/units/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteUnit: (id: string) =>
    request<{ deleted: string }>(`/api/units/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getTenants: () => request<Tenant[]>('/api/tenants'),
  createTenant: (body: Partial<Tenant>) =>
    request<Tenant>('/api/tenants', { method: 'POST', body: JSON.stringify(body) }),
  updateTenant: (id: string, body: Partial<Tenant>) =>
    request<Tenant>(`/api/tenants/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTenant: (id: string) =>
    request<{ deleted: string }>(`/api/tenants/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getLeases: () => request<Lease[]>('/api/leases'),
  createLease: (body: Partial<Lease>) =>
    request<Lease>('/api/leases', { method: 'POST', body: JSON.stringify(body) }),
  updateLease: (id: string, body: Partial<Lease>) =>
    request<Lease>(`/api/leases/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  renewLease: (id: string, body: { months: number; monthlyRent: number }) =>
    request<Lease>(`/api/leases/${encodeURIComponent(id)}/renew`, { method: 'POST', body: JSON.stringify(body) }),
  deleteLease: (id: string) =>
    request<{ deleted: string }>(`/api/leases/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getRent: () => request<RentRecord[]>('/api/rent'),
  createRent: (body: { leaseId: string; dueDate: string; amountDue: number; periodLabel: string; notes?: string }) =>
    request<RentRecord>('/api/rent', { method: 'POST', body: JSON.stringify(body) }),
  recordPayment: (id: string, body: { amount: number; paidDate: string; method: string; reference?: string; note?: string }) =>
    request<RentRecord>(`/api/rent/${encodeURIComponent(id)}/record-payment`, { method: 'POST', body: JSON.stringify(body) }),
  deleteRent: (id: string) =>
    request<{ deleted: string }>(`/api/rent/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getMaintenance: () => request<MaintenanceRequest[]>('/api/maintenance'),
  createMaintenance: (body: Partial<MaintenanceRequest>) =>
    request<MaintenanceRequest>('/api/maintenance', { method: 'POST', body: JSON.stringify(body) }),
  updateMaintenance: (id: string, body: Partial<MaintenanceRequest>) =>
    request<MaintenanceRequest>(`/api/maintenance/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  transitionMaintenance: (id: string, body: { status: MaintenanceStatus; note: string; actualCost?: number }) =>
    request<MaintenanceRequest>(`/api/maintenance/${encodeURIComponent(id)}/transition`, { method: 'POST', body: JSON.stringify(body) }),
  deleteMaintenance: (id: string) =>
    request<{ deleted: string }>(`/api/maintenance/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getInspections: () => request<Inspection[]>('/api/inspections'),
  createInspection: (body: Partial<Inspection>) =>
    request<Inspection>('/api/inspections', { method: 'POST', body: JSON.stringify(body) }),
  updateInspection: (id: string, body: Partial<Inspection>) =>
    request<Inspection>(`/api/inspections/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteInspection: (id: string) =>
    request<{ deleted: string }>(`/api/inspections/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getExpenses: () => request<Expense[]>('/api/expenses'),
  createExpense: (body: Partial<Expense>) =>
    request<Expense>('/api/expenses', { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (id: string) =>
    request<{ deleted: string }>(`/api/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getVendors: () => request<Vendor[]>('/api/vendors'),
