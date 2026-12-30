import React, { useEffect, useState } from 'react';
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
  ArrowCounterClockwise,
  DownloadSimple,
  Moon,
  Printer,
  Sun,
} from '@phosphor-icons/react';
import type { AppSettings, BackupMeta, SafeUser } from '../../types';
import { api, formatBytes, formatCurrency, formatDate, type ReportsSummary } from '../../api';
import { Button, inputClass, labelClass, Modal } from '../ui';

/* ============================================================
   12. Reports & Analytics (with Printable Layout & CSV Exports)
   ============================================================ */
export function ReportsView({
  settings,
  onNotify,
}: {
  settings: AppSettings;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [summary, setSummary] = useState<ReportsSummary | null>(null);

  useEffect(() => {
    api.getReportsSummary().then(setSummary).catch((err) => onNotify('error', err.message));
  }, [onNotify]);

  if (!summary) {
    return <div className="body-6 text-[var(--text-secondary)]">Loading portfolio report...</div>;
  }

  const netTotal = summary.totals.totalRentCollected - summary.totals.totalExpenses;

  return (
    <div className="space-y-8 print-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Reports and analytics</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            {settings.portfolioName} · Portfolio occupancy, simulated rent, expenses, and maintenance summaries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Print report</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => api.downloadCsv('rent').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export rent CSV</span>
          </Button>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Portfolio occupancy</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">
            {summary.totals.totalUnits ? Math.round((summary.totals.occupiedUnits / summary.totals.totalUnits) * 1000) / 10 : 0}%
          </p>
          <p className="caption-5 text-[var(--text-secondary)] mt-1 tabular-nums">
            {summary.totals.occupiedUnits} / {summary.totals.totalUnits} units occupied
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Simulated rent collected</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">
            {formatCurrency(summary.totals.totalRentCollected, settings.currency)}
          </p>
          <p className="caption-5 text-[var(--text-secondary)] mt-1 tabular-nums">
            of {formatCurrency(summary.totals.totalRentDue, settings.currency)} scheduled
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Recorded expenses</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">
            {formatCurrency(summary.totals.totalExpenses, settings.currency)}
          </p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5">
          <p className="caption-4 text-[var(--text-tertiary)]">Net simulated balance</p>
          <p className={`heading-4 mt-2 tabular-nums ${netTotal >= 0 ? 'text-[var(--text-success)]' : 'text-[var(--text-error)]'}`}>
            {formatCurrency(netTotal, settings.currency)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <h2 className="title-2 text-[var(--text-primary)] mb-4">Rent versus expenses by property</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.propertyFinancials} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
                <XAxis dataKey="name" tickFormatter={(v: string) => v.split(' ')[0]} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} width={56} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-primary)', borderColor: 'var(--border-primary)', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="rentCollected" name="Simulated rent" fill="#465344" radius={[6, 6, 0, 0]} />
                <Bar dataKey="totalExpenses" name="Expenses" fill="#B67B55" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <h2 className="title-2 text-[var(--text-primary)] mb-4">Expenses by category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.expenseByCategory} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="category" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={116} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-primary)', borderColor: 'var(--border-primary)', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="amount" name="Amount" fill="#63735e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Property Performance Table */}
      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Property</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium text-right">Occupancy</th>
              <th className="py-3 px-4 font-medium text-right">Simulated rent</th>
              <th className="py-3 px-4 font-medium text-right">Expenses</th>
              <th className="py-3 px-4 font-medium text-right">Net operating</th>
              <th className="py-3 px-4 font-medium text-right">Open tickets</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {summary.propertyFinancials.map((row) => (
              <tr key={row.id}>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{row.name}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{row.category}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-secondary)]">{row.occupancyRate}% ({row.occupiedUnits}/{row.totalUnits})</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-primary)]">{formatCurrency(row.rentCollected, settings.currency)}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-secondary)]">{formatCurrency(row.totalExpenses, settings.currency)}</td>
                <td className="py-3 px-4 text-right tabular-nums font-semibold text-[var(--text-primary)]">{formatCurrency(row.netOperating, settings.currency)}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-secondary)]">{row.openTickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Export Center */}
      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6 no-print">
        <h2 className="title-2 text-[var(--text-primary)]">CSV export center</h2>
        <p className="caption-2 text-[var(--text-secondary)] mt-1">
          Download formula safe CSV snapshots generated directly from local JSON storage.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(['properties', 'units', 'leases', 'rent', 'maintenance', 'expenses'] as const).map((entity) => (
            <Button
              key={entity}
              variant="secondary"
              size="sm"
              onClick={() => api.downloadCsv(entity).catch((e) => onNotify('error', e.message))}
            >
              <DownloadSimple size={14} />
              <span className="capitalize">{entity} CSV</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   13. Settings, Profile, Backups & Demo Reset
   ============================================================ */
export function SettingsView({
  user,
  settings,
  dark,
  onToggleTheme,
  onUserUpdate,
  onRefresh,
  onNotify,
}: {
  user: SafeUser;
  settings: AppSettings;
  dark: boolean;
  onToggleTheme: () => void;
  onUserUpdate: (u: SafeUser) => void;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [profile, setProfile] = useState({
    name: user.name,
    company: user.company,
    phone: user.phone,
    role: user.role,
  });
  const [config, setConfig] = useState({
    portfolioName: settings.portfolioName,
    currency: settings.currency,
    defaultPaymentDay: settings.defaultPaymentDay,
    lateFeeGraceDays: settings.lateFeeGraceDays,
    demoModeBanner: settings.demoModeBanner,
