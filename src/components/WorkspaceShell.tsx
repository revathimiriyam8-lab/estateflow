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
