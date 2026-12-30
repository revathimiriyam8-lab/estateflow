import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  DownloadSimple,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import type {
  AppModule,
  AppSettings,
  Lease,
  Property,
  PropertyCategory,
  PropertyStatus,
  Tenant,
  Unit,
  UnitStatus,
} from '../../types';
import { api, type DashboardPayload, formatCurrency, formatDate, readFileAsDataUrl } from '../../api';
import {
  Button,
  EmptyState,
  inputClass,
  labelClass,
  Modal,
  PropertyImage,
  StatusLabel,
} from '../ui';

const PRESET_PROPERTY_IMAGES = [
  { label: 'Courtyard Lofts', url: '/src/assets/images/property_meridian_lofts_1798433306293.jpg' },
  { label: 'Mixed Use Streetfront', url: '/src/assets/images/property_alder_commons_1798433304001.jpg' },
  { label: 'Hillside Townhomes', url: '/src/assets/images/property_cedar_terrace_1798433304139.jpg' },
  { label: 'Daylight Studio Interior', url: '/src/assets/images/property_harbor_quarter_1798433306542.jpg' },
];

export function DashboardView({
  dashboard,
  settings,
  properties,
  units,
  tenants,
  onNavigate,
}: {
  dashboard: DashboardPayload;
  settings: AppSettings;
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  onNavigate: (module: AppModule) => void;
}) {
  const m = dashboard.metrics;
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u.unitNumber])), [units]);
  const tenantMap = useMemo(() => new Map(tenants.map((t) => [t.id, t.fullName])), [tenants]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Portfolio overview</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Live summary across {settings.portfolioName} · Local JSON records
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => onNavigate('reports')}>
            View reports
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate('properties')}>
            <Plus size={16} />
            <span>Add property</span>
          </Button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Properties</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">{m.totalProperties}</p>
          <p className="caption-5 text-[var(--text-secondary)] mt-2 tabular-nums">
            {m.totalUnits} total units · {m.activeTenants} active tenants
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Occupancy</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">{m.occupancyRate}%</p>
          <p className="caption-5 text-[var(--text-secondary)] mt-2 tabular-nums">
            {m.occupiedUnits} occupied · {m.vacantUnits} vacant · {m.reservedUnits} reserved
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Simulated December rent</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">
            {formatCurrency(m.decemberCollected, settings.currency)}
          </p>
          <p className="caption-5 text-[var(--text-secondary)] mt-2 tabular-nums">
            {formatCurrency(m.outstandingRent, settings.currency)} open balance
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
