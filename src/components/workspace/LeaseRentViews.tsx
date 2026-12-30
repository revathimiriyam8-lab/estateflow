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
