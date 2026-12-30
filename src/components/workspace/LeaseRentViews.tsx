import React, { useMemo, useState } from 'react';
import { ArrowsClockwise, DownloadSimple, Plus, Trash } from '@phosphor-icons/react';
import type {
  AppSettings,
  Lease,
  LeaseStatus,
  Property,
  RentRecord,
  Tenant,
  Unit,
} from '../../types';
import { api, formatCurrency, formatDate } from '../../api';
import { Button, inputClass, labelClass, Modal, StatusLabel } from '../ui';

/* ============================================================
   5. Lease Management
   ============================================================ */
export function LeasesView({
  leases,
  properties,
  units,
  tenants,
  settings,
  onRefresh,
  onNotify,
}: {
  leases: Lease[];
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const tenantMap = useMemo(() => new Map(tenants.map((t) => [t.id, t.fullName])), [tenants]);

  const [statusFilter, setStatusFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [renewTarget, setRenewTarget] = useState<Lease | null>(null);
  const [renewMonths, setRenewMonths] = useState(12);
  const [renewRent, setRenewRent] = useState(0);

  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    unitId: units[0]?.id || '',
    tenantId: tenants[0]?.id || '',
    leaseCode: '',
    startDate: '2027-01-01',
    endDate: '2027-12-31',
    monthlyRent: units[0]?.monthlyRent || 2200,
    securityDeposit: units[0]?.depositAmount || 2200,
    paymentDay: settings.defaultPaymentDay,
    terms: '12 month residential term.',
    status: 'Active' as LeaseStatus,
  });

  const filtered = leases.filter((l) => statusFilter === 'All' || l.status === statusFilter);
  const propertyUnits = units.filter((u) => u.propertyId === form.propertyId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createLease(form);
      onNotify('success', 'Lease created and unit occupancy updated.');
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not create lease.');
    }
  };

  const handleRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewTarget) return;
    try {
      await api.renewLease(renewTarget.id, { months: renewMonths, monthlyRent: renewRent });
      onNotify('success', `Renewed ${renewTarget.leaseCode} for ${renewMonths} months.`);
      setRenewTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Renewal failed.');
    }
  };

  const handleTerminate = async (lease: Lease) => {
    try {
      await api.updateLease(lease.id, { status: 'Terminated' });
      onNotify('success', `${lease.leaseCode} marked Terminated and unit availability updated.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not update lease.');
    }
  };

  const handleDelete = async (lease: Lease) => {
    try {
      await api.deleteLease(lease.id);
      onNotify('success', `Removed ${lease.leaseCode}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not delete lease.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Lease management</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Track agreements, terms, renewal dates, and automatic unit occupancy syncing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('leases').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            <span>New lease</span>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-[var(--radius-8)] bg-[var(--surface-secondary)] w-fit flex-wrap">
        {['All', 'Active', 'Pending Renewal', 'Draft', 'Expired', 'Terminated'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-[var(--radius-6)] caption-3 cursor-pointer ${
              statusFilter === s ? 'bg-[var(--surface-primary)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Lease</th>
              <th className="py-3 px-4 font-medium">Property / Unit</th>
              <th className="py-3 px-4 font-medium">Tenant</th>
              <th className="py-3 px-4 font-medium">Term</th>
              <th className="py-3 px-4 font-medium text-right">Monthly rent</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-[var(--surface-primary-subtle)] transition-colors">
                <td className="py-3 px-4">
                  <p className="font-semibold text-[var(--text-primary)] tabular-nums">{l.leaseCode}</p>
                  <p className="caption-5 text-[var(--text-tertiary)]">{l.renewalCount} renewal{l.renewalCount === 1 ? '' : 's'}</p>
                </td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">
                  {propMap.get(l.propertyId) || '—'} · Unit {unitMap.get(l.unitId)?.unitNumber || '—'}
                </td>
                <td className="py-3 px-4 text-[var(--text-primary)]">{tenantMap.get(l.tenantId) || '—'}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)] tabular-nums">
                  {formatDate(l.startDate)} – {formatDate(l.endDate)}
                </td>
                <td className="py-3 px-4 text-right font-medium text-[var(--text-primary)] tabular-nums">
                  {formatCurrency(l.monthlyRent, settings.currency)}
                </td>
                <td className="py-3 px-4"><StatusLabel value={l.status} /></td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    {(l.status === 'Active' || l.status === 'Pending Renewal') && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setRenewTarget(l);
                            setRenewMonths(12);
                            setRenewRent(l.monthlyRent);
                          }}
                        >
                          <ArrowsClockwise size={14} />
                          <span>Renew</span>
                        </Button>
                        <Button variant="tertiary" size="sm" onClick={() => handleTerminate(l)}>
                          End
                        </Button>
                      </>
                    )}
                    <Button variant="tertiary" size="sm" onClick={() => handleDelete(l)} aria-label={`Delete ${l.leaseCode}`}>
                      <Trash size={14} className="text-[var(--text-error)]" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={createOpen} title="New lease agreement" description="Creates the lease, updates unit occupancy, and schedules the initial simulated rent entry." onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select
                className={inputClass}
                value={form.propertyId}
                onChange={(e) => {
                  const nextProp = e.target.value;
                  const firstUnit = units.find((u) => u.propertyId === nextProp);
                  setForm({
                    ...form,
                    propertyId: nextProp,
                    unitId: firstUnit?.id || '',
                    monthlyRent: firstUnit?.monthlyRent || 0,
                    securityDeposit: firstUnit?.depositAmount || 0,
                  });
                }}
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Unit</label>
              <select
                className={inputClass}
                value={form.unitId}
                onChange={(e) => {
                  const u = units.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    unitId: e.target.value,
                    monthlyRent: u?.monthlyRent || form.monthlyRent,
                    securityDeposit: u?.depositAmount || form.securityDeposit,
                  });
                }}
              >
                {propertyUnits.map((u) => (
                  <option key={u.id} value={u.id}>Unit {u.unitNumber} · {u.layout} ({u.status})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Tenant</label>
              <select className={inputClass} value={form.tenantId} onChange={(e) => setForm({ ...form, tenantId: e.target.value })}>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>{t.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LeaseStatus })}>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Pending Renewal">Pending Renewal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Start date</label>
              <input type="date" className={inputClass} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>End date</label>
              <input type="date" className={inputClass} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Monthly rent</label>
              <input type="number" className={inputClass} value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Deposit</label>
              <input type="number" className={inputClass} value={form.securityDeposit} onChange={(e) => setForm({ ...form, securityDeposit: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Due day</label>
              <input type="number" min={1} max={28} className={inputClass} value={form.paymentDay} onChange={(e) => setForm({ ...form, paymentDay: Number(e.target.value) })} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Lease terms</label>
            <textarea rows={2} className={inputClass} value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create lease</Button>
          </div>
        </form>
      </Modal>

      <Modal open={renewTarget !== null} title={renewTarget ? `Renew ${renewTarget.leaseCode}` : 'Renew lease'} onClose={() => setRenewTarget(null)}>
        <form onSubmit={handleRenew} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Extension (months)</label>
              <input type="number" min={1} max={60} className={inputClass} value={renewMonths} onChange={(e) => setRenewMonths(Number(e.target.value))} />
            </div>
            <div>
              <label className={labelClass}>Renewed monthly rent</label>
              <input type="number" className={inputClass} value={renewRent} onChange={(e) => setRenewRent(Number(e.target.value))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setRenewTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm renewal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   6. Rent Management (Simulated Demonstration Ledger)
   ============================================================ */
export function RentView({
  rentRecords,
  leases,
  properties,
  units,
  tenants,
  settings,
  onRefresh,
  onNotify,
}: {
  rentRecords: RentRecord[];
  leases: Lease[];
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u.unitNumber])), [units]);
  const tenantMap = useMemo(() => new Map(tenants.map((t) => [t.id, t.fullName])), [tenants]);

  const [statusFilter, setStatusFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [payTarget, setPayTarget] = useState<RentRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [payForm, setPayForm] = useState({
    amount: 0,
    paidDate: '2026-12-27',
    method: 'Simulated Bank Transfer',
    reference: '',
    note: 'Simulated demonstration entry',
  });

  const [newForm, setNewForm] = useState({
    leaseId: leases[0]?.id || '',
    periodLabel: 'January 2027',
    dueDate: '2027-01-01',
    amountDue: leases[0]?.monthlyRent || 2180,
    notes: '',
  });

  const periods = useMemo(
    () => Array.from(new Set(rentRecords.map((r) => r.periodLabel))),
    [rentRecords]
  );

  const filtered = rentRecords
    .filter((r) => (statusFilter === 'All' || r.status === statusFilter) && (periodFilter === 'All' || r.periodLabel === periodFilter))
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

  const totals = filtered.reduce(
    (acc, r) => ({
      due: acc.due + r.amountDue,
      paid: acc.paid + r.amountPaid,
      open: acc.open + Math.max(0, r.amountDue - r.amountPaid),
    }),
    { due: 0, paid: 0, open: 0 }
  );

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await api.recordPayment(payTarget.id, payForm);
      onNotify('success', 'Simulated payment entry logged in local rent ledger.');
      setPayTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not record payment entry.');
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRent(newForm);
      onNotify('success', `Scheduled rent entry for ${newForm.periodLabel}.`);
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not add schedule.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Rent management</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Simulated rent schedules, demonstration payment entries, and open balances.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('rent').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            <span>Schedule rent</span>
          </Button>
        </div>
      </div>

      {/* Clear Simulated Ledger Notice */}
      <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-warning-subtle)] px-4 py-3 caption-2 text-[var(--text-warning)]">
        Demonstration ledger only. Payment entries recorded here are simulated local JSON records and do not process real banking or card transactions.
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-4">
          <p className="caption-4 text-[var(--text-tertiary)]">Filtered scheduled due</p>
          <p className="heading-5 text-[var(--text-primary)] mt-1 tabular-nums">{formatCurrency(totals.due, settings.currency)}</p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-4">
          <p className="caption-4 text-[var(--text-tertiary)]">Simulated collected</p>
          <p className="heading-5 text-[var(--text-success)] mt-1 tabular-nums">{formatCurrency(totals.paid, settings.currency)}</p>
        </div>
        <div className="rounded-[var(--radius-12)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-4">
          <p className="caption-4 text-[var(--text-tertiary)]">Outstanding balance</p>
          <p className="heading-5 text-[var(--text-error)] mt-1 tabular-nums">{formatCurrency(totals.open, settings.currency)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select className={`${inputClass} sm:max-w-[180px]`} value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}>
          <option value="All">All periods</option>
          {periods.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <div className="flex items-center gap-1 p-1 rounded-[var(--radius-8)] bg-[var(--surface-secondary)] flex-wrap">
          {['All', 'Paid', 'Partial', 'Overdue', 'Scheduled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-[var(--radius-6)] caption-3 cursor-pointer ${
                statusFilter === s ? 'bg-[var(--surface-primary)] text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Period</th>
              <th className="py-3 px-4 font-medium">Property / Unit</th>
              <th className="py-3 px-4 font-medium">Tenant</th>
              <th className="py-3 px-4 font-medium">Due date</th>
              <th className="py-3 px-4 font-medium text-right">Due</th>
              <th className="py-3 px-4 font-medium text-right">Simulated paid</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {filtered.map((r) => {
              const balance = Math.max(0, r.amountDue - r.amountPaid);
              return (
                <tr key={r.id} className="hover:bg-[var(--surface-primary-subtle)] transition-colors">
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{r.periodLabel}</td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    {propMap.get(r.propertyId) || '—'} · {unitMap.get(r.unitId) || '—'}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-primary)]">{tenantMap.get(r.tenantId) || '—'}</td>
                  <td className="py-3 px-4 text-[var(--text-secondary)] tabular-nums">{formatDate(r.dueDate)}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-[var(--text-secondary)]">{formatCurrency(r.amountDue, settings.currency)}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-medium text-[var(--text-primary)]">{formatCurrency(r.amountPaid, settings.currency)}</td>
                  <td className="py-3 px-4"><StatusLabel value={r.status} /></td>
                  <td className="py-3 px-4 text-right">
                    {balance > 0 ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setPayTarget(r);
                          setPayForm({
                            amount: balance,
                            paidDate: '2026-12-27',
                            method: 'Simulated Bank Transfer',
                            reference: `SIM ${unitMap.get(r.unitId) || 'LOG'}`,
                            note: 'Simulated demonstration entry',
                          });
                        }}
                      >
                        Log entry
                      </Button>
                    ) : (
                      <span className="caption-5 text-[var(--text-tertiary)]">
                        {r.payments.length} log{r.payments.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={payTarget !== null}
        title={payTarget ? `Log simulated payment · ${payTarget.periodLabel}` : 'Log simulated payment'}
        description="Records a fictional payment log in local JSON storage. No real funds move."
        onClose={() => setPayTarget(null)}
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Simulated amount</label>
              <input type="number" step="0.01" className={inputClass} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} required />
            </div>
            <div>
              <label className={labelClass}>Date logged</label>
              <input type="date" className={inputClass} value={payForm.paidDate} onChange={(e) => setPayForm({ ...payForm, paidDate: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Simulated method</label>
              <select className={inputClass} value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                <option value="Simulated Bank Transfer">Simulated Bank Transfer</option>
                <option value="Simulated Check Entry">Simulated Check Entry</option>
                <option value="Simulated Cash Log">Simulated Cash Log</option>
                <option value="Simulated Card Log">Simulated Card Log</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Reference label</label>
              <input className={inputClass} value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Note</label>
            <input className={inputClass} value={payForm.note} onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setPayTarget(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save simulated entry</Button>
          </div>
        </form>
      </Modal>

      <Modal open={createOpen} title="Schedule rent entry" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreateSchedule} className="space-y-4">
          <div>
            <label className={labelClass}>Lease</label>
            <select
              className={inputClass}
              value={newForm.leaseId}
              onChange={(e) => {
                const l = leases.find((x) => x.id === e.target.value);
                setNewForm({ ...newForm, leaseId: e.target.value, amountDue: l?.monthlyRent || newForm.amountDue });
              }}
            >
              {leases.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.leaseCode} · {tenantMap.get(l.tenantId) || 'Tenant'} ({formatCurrency(l.monthlyRent, settings.currency)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Period label</label>
              <input className={inputClass} value={newForm.periodLabel} onChange={(e) => setNewForm({ ...newForm, periodLabel: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Due date</label>
              <input type="date" className={inputClass} value={newForm.dueDate} onChange={(e) => setNewForm({ ...newForm, dueDate: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Amount due</label>
              <input type="number" className={inputClass} value={newForm.amountDue} onChange={(e) => setNewForm({ ...newForm, amountDue: Number(e.target.value) })} required />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create schedule</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
