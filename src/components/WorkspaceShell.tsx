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
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-[var(--border-primary)] space-y-3">
        <div className="px-2">
          <p className="body-5 text-[var(--text-primary)] truncate">{user.name}</p>
          <p className="caption-5 text-[var(--text-tertiary)] truncate">
            {user.role}{user.isDemo ? ' · Demo mode' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius-8)] border border-[var(--border-primary)] caption-3 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            {dark ? <Sun size={14} /> : <Moon size={14} />}
            <span>{dark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius-8)] border border-[var(--border-primary)] caption-3 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            <SignOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 border-r border-[var(--border-primary)] bg-[var(--surface-primary)] sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full bg-[var(--surface-primary)] border-r border-[var(--border-primary)]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-primary)] bg-[var(--surface-primary)] px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-[var(--radius-8)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
            >
              <List size={20} />
            </button>
            <p className="caption-2 text-[var(--text-tertiary)] truncate hidden sm:block">
              EstateFlow <span aria-hidden="true">/</span>{' '}
              <span className="text-[var(--text-primary)] font-medium">{currentLabel}</span>
            </p>
            <p className="body-4 text-[var(--text-primary)] sm:hidden truncate">{currentLabel}</p>
          </div>

          {/* Global Search */}
          <div className="relative w-full max-w-sm">
            <MagnifyingGlass
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search properties, units, tenants, leases..."
              aria-label="Global workspace search"
              className="w-full rounded-[var(--radius-8)] border border-[var(--border-primary)] bg-[var(--surface-canvas)] pl-9 pr-3 py-1.5 body-6 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none"
            />
            {searchOpen && searchQuery.trim().length > 0 && (
              <div
                className="absolute right-0 mt-2 w-full sm:w-96 rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-2 z-50 max-h-80 overflow-y-auto"
                onMouseLeave={() => setSearchOpen(false)}
              >
                {searchResults.length === 0 ? (
                  <p className="px-3 py-4 caption-2 text-[var(--text-tertiary)]">
                    No matching records for "{searchQuery}".
                  </p>
                ) : (
                  searchResults.map((res) => (
                    <button
                      key={`${res.type}-${res.id}`}
                      type="button"
                      onClick={() => navigate(res.module)}
                      className="w-full text-left px-3 py-2 rounded-[var(--radius-8)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                    >
                      <p className="body-5 text-[var(--text-primary)] truncate">{res.title}</p>
                      <p className="caption-5 text-[var(--text-tertiary)] truncate">{res.subtitle}</p>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </header>

        {/* Optional Demo Notice */}
        {(user.isDemo || settings?.demoModeBanner) && (
          <div className="bg-[var(--surface-secondary)] border-b border-[var(--border-primary)] px-4 lg:px-8 py-2 caption-4 text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2 no-print">
            <span>
              Local portfolio demonstration mode · Rent payment entries are simulated records, not real financial transactions.
            </span>
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="underline underline-offset-2 text-[var(--text-primary)] cursor-pointer"
            >
              Manage backups
            </button>
          </div>
        )}

        {/* Active Module Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1360px] w-full mx-auto">
          {loading || !dashboard || !settings ? (
            <WorkspaceSkeleton />
          ) : activeModule === 'dashboard' ? (
            <DashboardView
              dashboard={dashboard}
              settings={settings}
              properties={properties}
              units={units}
              tenants={tenants}
              onNavigate={navigate}
            />
          ) : activeModule === 'properties' ? (
            <PropertiesView
              properties={properties}
              units={units}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'units' ? (
            <UnitsView
              units={units}
              properties={properties}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'tenants' ? (
            <TenantsView
              tenants={tenants}
              leases={leases}
              units={units}
              properties={properties}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'leases' ? (
            <LeasesView
              leases={leases}
              properties={properties}
              units={units}
              tenants={tenants}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'rent' ? (
            <RentView
              rentRecords={rentRecords}
              leases={leases}
              properties={properties}
              units={units}
              tenants={tenants}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'maintenance' ? (
            <MaintenanceView
              maintenance={maintenance}
              properties={properties}
              units={units}
              vendors={vendors}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'inspections' ? (
            <InspectionsView
              inspections={inspections}
              properties={properties}
              units={units}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'expenses' ? (
            <ExpensesView
              expenses={expenses}
              properties={properties}
              maintenance={maintenance}
              vendors={vendors}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'vendors' ? (
            <VendorsView
              vendors={vendors}
              settings={settings}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'documents' ? (
            <DocumentsView
              documents={documents}
              properties={properties}
              onRefresh={loadAll}
              onNotify={notify}
            />
          ) : activeModule === 'reports' ? (
            <ReportsView settings={settings} onNotify={notify} />
          ) : (
            <SettingsView
              user={user}
              settings={settings}
              dark={dark}
              onToggleTheme={onToggleTheme}
              onUserUpdate={onUserUpdate}
              onRefresh={loadAll}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
