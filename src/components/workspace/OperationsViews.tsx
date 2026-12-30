import React, { useMemo, useState } from 'react';
import {
  DownloadSimple,
  Plus,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import type {
  AppSettings,
  DocumentCategory,
  DocumentRecord,
  Expense,
  ExpenseCategory,
  Inspection,
  InspectionStatus,
  InspectionType,
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceStatus,
  Property,
  Unit,
  Vendor,
} from '../../types';
import { api, formatBytes, formatCurrency, formatDate, readFileAsDataUrl } from '../../api';
import { Button, inputClass, labelClass, Modal, PropertyImage, StatusLabel } from '../ui';

const ALLOWED_TRANSITIONS: Record<MaintenanceStatus, MaintenanceStatus[]> = {
  Open: ['In Progress', 'Awaiting Parts', 'Completed', 'Closed'],
  'In Progress': ['Awaiting Parts', 'Completed', 'Open', 'Closed'],
  'Awaiting Parts': ['In Progress', 'Completed', 'Open', 'Closed'],
  Completed: ['Closed', 'In Progress'],
  Closed: ['Open'],
};

/* ============================================================
   7. Maintenance Center
   ============================================================ */
export function MaintenanceView({
  maintenance,
  properties,
  units,
  vendors,
  settings,
  onRefresh,
  onNotify,
}: {
  maintenance: MaintenanceRequest[];
  properties: Property[];
  units: Unit[];
  vendors: Vendor[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u.unitNumber])), [units]);
  const vendorMap = useMemo(() => new Map(vendors.map((v) => [v.id, v.companyName])), [vendors]);

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<MaintenanceRequest | null>(null);
  const [nextStatus, setNextStatus] = useState<MaintenanceStatus>('In Progress');
  const [transitionNote, setTransitionNote] = useState('');
  const [actualCost, setActualCost] = useState(0);

  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    unitId: '',
    vendorId: vendors[0]?.id || '',
    title: '',
    description: '',
    category: 'Plumbing' as MaintenanceRequest['category'],
    priority: 'Medium' as MaintenancePriority,
    estimatedCost: 250,
    scheduledDate: '2026-12-30',
  });

  const filtered = maintenance.filter((m) => {
    if (statusFilter !== 'All' && m.status !== statusFilter) return false;
    if (priorityFilter !== 'All' && m.priority !== priorityFilter) return false;
    return true;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMaintenance(form);
      onNotify('success', 'Maintenance request logged.');
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not log request.');
    }
