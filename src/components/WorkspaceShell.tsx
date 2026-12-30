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
