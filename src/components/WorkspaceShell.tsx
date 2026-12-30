import React, { useCallback, useEffect, useState } from 'react';
import {
  Buildings,
  ChartBar,
  ClipboardText,
  DoorOpen,
  FileText,
  FolderOpen,
  Gear,
  HouseLine,
  List,
  MagnifyingGlass,
  Moon,
  Receipt,
  SignOut,
  Sun,
  UsersThree,
  Wallet,
  Wrench,
  X,
} from '@phosphor-icons/react';
import type {
  AppModule,
  AppSettings,
  DocumentRecord,
  Expense,
  Inspection,
  Lease,
  MaintenanceRequest,
  Property,
  RentRecord,
  SafeUser,
  SearchResult,
  Tenant,
  Unit,
  Vendor,
} from '../types';
import { api, type DashboardPayload, setAuthToken } from '../api';
import { EstateFlowMark, ToastBanner, WorkspaceSkeleton } from './ui';
import { DashboardView, PropertiesView, TenantsView, UnitsView } from './workspace/PortfolioViews';
import { LeasesView, RentView } from './workspace/LeaseRentViews';
import {
  DocumentsView,
  ExpensesView,
  InspectionsView,
  MaintenanceView,
  VendorsView,
} from './workspace/OperationsViews';
import { ReportsView, SettingsView } from './workspace/ReportsSettingsViews';

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: AppModule; label: string; icon: React.ComponentType<{ size?: number }> }>;
}> = [
  {
    label: 'Portfolio',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: HouseLine },
      { id: 'properties', label: 'Properties', icon: Buildings },
      { id: 'units', label: 'Units', icon: DoorOpen },
      { id: 'tenants', label: 'Tenants', icon: UsersThree },
    ],
  },
  {
    label: 'Leasing and rent',
    items: [
      { id: 'leases', label: 'Leases', icon: FileText },
      { id: 'rent', label: 'Rent ledger', icon: Wallet },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'maintenance', label: 'Maintenance', icon: Wrench },
      { id: 'inspections', label: 'Inspections', icon: ClipboardText },
      { id: 'expenses', label: 'Expenses', icon: Receipt },
      { id: 'vendors', label: 'Vendors', icon: UsersThree },
      { id: 'documents', label: 'Documents', icon: FolderOpen },
    ],
  },
  {
    label: 'Insights',
    items: [
      { id: 'reports', label: 'Reports', icon: ChartBar },
      { id: 'settings', label: 'Settings', icon: Gear },
    ],
  },
];

export function WorkspaceShell({
  user,
  dark,
  onToggleTheme,
  onUserUpdate,
  onSignOut,
}: {
  user: SafeUser;
  dark: boolean;
  onToggleTheme: () => void;
  onUserUpdate: (u: SafeUser) => void;
  onSignOut: () => void;
}) {
  const [activeModule, setActiveModule] = useState<AppModule>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [rentRecords, setRentRecords] = useState<RentRecord[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceRequest[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [
        dash,
        props,
        unt,
        ten,
        lse,
        rnt,
        mnt,
        ins,
        exp,
        ven,
        doc,
        set,
      ] = await Promise.all([
        api.getDashboard(),
        api.getProperties(),
        api.getUnits(),
        api.getTenants(),
        api.getLeases(),
        api.getRent(),
        api.getMaintenance(),
        api.getInspections(),
        api.getExpenses(),
        api.getVendors(),
        api.getDocuments(),
        api.getSettings(),
      ]);
      setDashboard(dash);
      setProperties(props);
      setUnits(unt);
      setTenants(ten);
      setLeases(lse);
      setRentRecords(rnt);
      setMaintenance(mnt);
      setInspections(ins);
      setExpenses(exp);
      setVendors(ven);
      setDocuments(doc);
      setSettings(set);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not load workspace records.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      api
        .search(trimmed)
        .then((res) => setSearchResults(res.results))
        .catch(() => setSearchResults([]));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const handleSignOut = async () => {
    try {
      await api.logout();
    } catch {
      // Clear local session regardless.
    }
    setAuthToken(null);
    onSignOut();
  };

  const navigate = (mod: AppModule) => {
    setActiveModule(mod);
    setMobileNavOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const currentLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeModule)?.label || 'Dashboard';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[var(--border-primary)] flex items-center justify-between">
        <EstateFlowMark compact />
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-[var(--radius-8)] text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <nav aria-label="Workspace modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 caption-4 text-[var(--text-tertiary)]">{group.label}</p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-[var(--radius-8)] body-5 transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-primary-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon size={18} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
