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
