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
  };

  const openDetail = (item: MaintenanceRequest) => {
    setDetailTarget(item);
    const allowed = ALLOWED_TRANSITIONS[item.status];
    setNextStatus(allowed[0] || 'Completed');
    setTransitionNote('');
    setActualCost(item.actualCost || item.estimatedCost);
  };

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailTarget) return;
    try {
      await api.transitionMaintenance(detailTarget.id, {
        status: nextStatus,
        note: transitionNote || `Moved to ${nextStatus}.`,
        actualCost,
      });
      onNotify('success', `${detailTarget.ticketCode} moved to ${nextStatus}.`);
      setDetailTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Transition failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Maintenance center</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Assign contractors, track priority requests, and preserve full resolution history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('maintenance').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            <span>New request</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select className={`${inputClass} sm:max-w-[160px]`} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="All">All priorities</option>
          <option value="Urgent">Urgent</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <div className="flex items-center gap-1 p-1 rounded-[var(--radius-8)] bg-[var(--surface-secondary)] flex-wrap">
          {['All', 'Open', 'In Progress', 'Awaiting Parts', 'Completed', 'Closed'].map((s) => (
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

      <div className="space-y-3">
        {filtered.map((req) => (
          <article
            key={req.id}
            className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1">
              <p className="caption-4 text-[var(--text-tertiary)] tabular-nums">
                {req.ticketCode} · {propMap.get(req.propertyId) || 'Property'}
                {req.unitId ? ` · Unit ${unitMap.get(req.unitId) || '—'}` : ' · Common area'} · {req.category}
              </p>
              <h2 className="title-2 text-[var(--text-primary)] mt-1">{req.title}</h2>
              <p className="body-6 text-[var(--text-secondary)] mt-1">{req.description}</p>
              <p className="caption-5 text-[var(--text-tertiary)] mt-2 tabular-nums">
                Vendor: {req.vendorId ? vendorMap.get(req.vendorId) || 'Assigned' : 'Unassigned'} · Scheduled {formatDate(req.scheduledDate)} · Est. {formatCurrency(req.estimatedCost, settings.currency)}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <StatusLabel value={req.priority} />
                <p className="mt-1"><StatusLabel value={req.status} /></p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => openDetail(req)}>
                Update & history
              </Button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={createOpen} title="Log maintenance request" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={labelClass}>Request title</label>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Inspect exterior drain spout" required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select className={inputClass} value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value, unitId: '' })}>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Unit (optional)</label>
              <select className={inputClass} value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })}>
                <option value="">Common area</option>
                {units.filter((u) => u.propertyId === form.propertyId).map((u) => (
                  <option key={u.id} value={u.id}>Unit {u.unitNumber}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Category</label>
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as MaintenanceRequest['category'] })}>
                {settings.maintenanceCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Priority</label>
              <select className={inputClass} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as MaintenancePriority })}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Est. cost</label>
              <input type="number" className={inputClass} value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Assign vendor</label>
              <select className={inputClass} value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })}>
                <option value="">Unassigned</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.companyName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Scheduled date</label>
              <input type="date" className={inputClass} value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create request</Button>
          </div>
        </form>
      </Modal>

      <Modal open={detailTarget !== null} title={detailTarget ? `${detailTarget.ticketCode} · Status & history` : ''} onClose={() => setDetailTarget(null)}>
        {detailTarget && (
          <div className="space-y-6">
            <div>
              <p className="title-3 text-[var(--text-primary)]">{detailTarget.title}</p>
              <p className="body-6 text-[var(--text-secondary)] mt-1">{detailTarget.description}</p>
            </div>
            <form onSubmit={handleTransition} className="space-y-4 pt-4 border-t border-[var(--border-primary)]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Move status to</label>
                  <select className={inputClass} value={nextStatus} onChange={(e) => setNextStatus(e.target.value as MaintenanceStatus)}>
                    {ALLOWED_TRANSITIONS[detailTarget.status].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Actual cost ({settings.currency})</label>
                  <input type="number" className={inputClass} value={actualCost} onChange={(e) => setActualCost(Number(e.target.value))} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Resolution or progress note</label>
                <input className={inputClass} value={transitionNote} onChange={(e) => setTransitionNote(e.target.value)} placeholder="Describe work completed or parts ordered" required />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setDetailTarget(null)}>Close</Button>
                <Button type="submit" variant="primary">Apply status transition</Button>
              </div>
            </form>

            <div className="pt-4 border-t border-[var(--border-primary)]">
              <h3 className="caption-3 text-[var(--text-tertiary)] mb-3">History timeline</h3>
              <div className="space-y-3">
                {detailTarget.history.map((h) => (
                  <div key={h.id} className="rounded-[var(--radius-8)] bg-[var(--surface-primary-subtle)] p-3 caption-2">
                    <p className="text-[var(--text-primary)] font-medium">
                      {h.fromStatus} → {h.toStatus} · {h.author}
                    </p>
                    <p className="text-[var(--text-secondary)] mt-0.5">{h.note}</p>
                    <p className="caption-5 text-[var(--text-tertiary)] mt-1">{formatDate(h.timestamp)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ============================================================
   8. Inspection Manager (with local image attachments)
   ============================================================ */
export function InspectionsView({
  inspections,
  properties,
  units,
  onRefresh,
  onNotify,
}: {
  inspections: Inspection[];
  properties: Property[];
  units: Unit[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u.unitNumber])), [units]);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    unitId: '',
    type: 'Routine Quarterly' as InspectionType,
    inspectorName: 'Hannah Gallagher',
    scheduledDate: '2027-01-12',
    status: 'Scheduled' as InspectionStatus,
    overallCondition: 'Good' as Inspection['overallCondition'],
    findings: '',
    followUpAction: '',
    imageUrls: [] as string[],
  });

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await api.uploadFile(file.name, dataUrl);
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, uploaded.url] }));
      onNotify('success', 'Inspection photograph attached locally.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createInspection(form);
      onNotify('success', 'Inspection scheduled.');
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save inspection.');
    }
  };

  const markComplete = async (item: Inspection) => {
    try {
      await api.updateInspection(item.id, { status: 'Completed' });
      onNotify('success', `${item.inspectionCode} marked Completed.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Inspection manager</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Schedule walkthroughs, record findings, attach images, and close follow up actions.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          <span>Schedule inspection</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {inspections.map((item) => (
          <article key={item.id} className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="caption-4 text-[var(--text-tertiary)] tabular-nums">
                  {item.inspectionCode} · {item.type} · {formatDate(item.scheduledDate)}
                </p>
                <h2 className="title-2 text-[var(--text-primary)] mt-1">
                  {propMap.get(item.propertyId) || 'Property'}
                  {item.unitId ? ` · Unit ${unitMap.get(item.unitId) || '—'}` : ''}
                </h2>
              </div>
              <StatusLabel value={item.status} />
            </div>

            {item.imageUrls.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {item.imageUrls.map((url, idx) => (
                  <PropertyImage
                    key={`${item.id}-img-${idx}`}
                    src={url}
                    alt={`${item.inspectionCode} photo ${idx + 1}`}
                    className="w-full h-32 rounded-[var(--radius-8)] object-cover bg-[var(--surface-secondary)]"
                  />
                ))}
              </div>
            )}

            <div className="space-y-2 body-6 text-[var(--text-secondary)] flex-1">
              <p><strong className="text-[var(--text-primary)]">Findings:</strong> {item.findings || 'Pending walkthrough notes.'}</p>
              {item.followUpAction && (
                <p><strong className="text-[var(--text-primary)]">Follow up:</strong> {item.followUpAction}</p>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-primary)] flex items-center justify-between gap-3">
              <span className="caption-4 text-[var(--text-tertiary)]">
                Inspector: {item.inspectorName} · Condition: {item.overallCondition}
              </span>
              {item.status !== 'Completed' && (
                <Button variant="secondary" size="sm" onClick={() => markComplete(item)}>
                  Mark completed
                </Button>
              )}
            </div>
          </article>
        ))}
      </div>

      <Modal open={createOpen} title="Schedule inspection" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select className={inputClass} value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value, unitId: '' })}>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Inspection type</label>
              <select className={inputClass} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as InspectionType })}>
                <option value="Move In">Move In</option>
                <option value="Move Out">Move Out</option>
                <option value="Routine Quarterly">Routine Quarterly</option>
                <option value="Safety Compliance">Safety Compliance</option>
                <option value="Pre Renewal">Pre Renewal</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Inspector</label>
              <input className={inputClass} value={form.inspectorName} onChange={(e) => setForm({ ...form, inspectorName: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Scheduled date</label>
              <input type="date" className={inputClass} value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Findings</label>
            <textarea rows={2} className={inputClass} value={form.findings} onChange={(e) => setForm({ ...form, findings: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Follow up action</label>
            <input className={inputClass} value={form.followUpAction} onChange={(e) => setForm({ ...form, followUpAction: e.target.value })} />
          </div>
          <div>
            <label className={labelClass}>Attach inspection image</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-[var(--radius-8)] border border-[var(--border-primary)] bg-[var(--surface-secondary)] button-sm cursor-pointer">
              <UploadSimple size={14} />
              <span>Upload image ({form.imageUrls.length} attached)</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handlePhotoUpload} />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save inspection</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   9. Expense Tracker
   ============================================================ */
export function ExpensesView({
  expenses,
  properties,
  maintenance,
  vendors,
  settings,
  onRefresh,
  onNotify,
}: {
  expenses: Expense[];
  properties: Property[];
  maintenance: MaintenanceRequest[];
  vendors: Vendor[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const [catFilter, setCatFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    maintenanceRequestId: '',
    vendorId: '',
    category: 'Maintenance' as ExpenseCategory,
    title: '',
    description: '',
    amount: 0,
    expenseDate: '2026-12-27',
    paymentReference: '',
    recurring: false,
  });

  const filtered = expenses.filter((e) => catFilter === 'All' || e.category === catFilter);
  const totalAmount = filtered.reduce((sum, e) => sum + e.amount, 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createExpense(form);
      onNotify('success', 'Expense recorded.');
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save expense.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteExpense(id);
      onNotify('success', 'Expense removed.');
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Expense tracker</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1 tabular-nums">
            {filtered.length} entries · {formatCurrency(totalAmount, settings.currency)} logged
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('expenses').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            <span>Record expense</span>
          </Button>
        </div>
      </div>

      <select className={`${inputClass} sm:max-w-[220px]`} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
        <option value="All">All categories</option>
        {settings.expenseCategories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Date</th>
              <th className="py-3 px-4 font-medium">Expense</th>
              <th className="py-3 px-4 font-medium">Property</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Reference</th>
              <th className="py-3 px-4 font-medium text-right">Amount</th>
              <th className="py-3 px-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {filtered.map((e) => (
              <tr key={e.id} className="hover:bg-[var(--surface-primary-subtle)]">
                <td className="py-3 px-4 text-[var(--text-secondary)] tabular-nums">{formatDate(e.expenseDate)}</td>
                <td className="py-3 px-4">
                  <p className="font-medium text-[var(--text-primary)]">{e.title}</p>
                  {e.recurring && <p className="caption-5 text-[var(--text-tertiary)]">Recurring</p>}
                </td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{propMap.get(e.propertyId) || '—'}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{e.category}</td>
                <td className="py-3 px-4 text-[var(--text-tertiary)] tabular-nums">{e.paymentReference}</td>
                <td className="py-3 px-4 text-right font-medium text-[var(--text-primary)] tabular-nums">{formatCurrency(e.amount, settings.currency)}</td>
                <td className="py-3 px-4 text-right">
                  <Button variant="tertiary" size="sm" onClick={() => handleDelete(e.id)} aria-label={`Delete ${e.title}`}>
                    <Trash size={14} className="text-[var(--text-error)]" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={createOpen} title="Record operating expense" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={labelClass}>Title</label>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select className={inputClass} value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })}>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ExpenseCategory })}>
                {settings.expenseCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Amount ({settings.currency})</label>
              <input type="number" step="0.01" className={inputClass} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required />
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input type="date" className={inputClass} value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Link maintenance ticket (optional)</label>
              <select className={inputClass} value={form.maintenanceRequestId} onChange={(e) => setForm({ ...form, maintenanceRequestId: e.target.value })}>
                <option value="">None</option>
                {maintenance.map((m) => (
                  <option key={m.id} value={m.id}>{m.ticketCode} · {m.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Vendor (optional)</label>
              <select className={inputClass} value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })}>
                <option value="">None</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.companyName}</option>
                ))}
              </select>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 body-6 text-[var(--text-secondary)]">
            <input type="checkbox" checked={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.checked })} />
            <span>Mark as recurring operating cost</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save expense</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   10. Vendor Directory
   ============================================================ */
export function VendorsView({
  vendors,
  settings,
  onRefresh,
  onNotify,
}: {
  vendors: Vendor[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    specialty: 'General Contracting' as Vendor['specialty'],
    email: '',
    phone: '',
    city: 'Portland',
    hourlyRate: 115,
    preferred: true,
    insuranceExpiry: '2027-12-31',
    notes: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createVendor(form);
      onNotify('success', `Added vendor ${form.companyName}.`);
      setCreateOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not add vendor.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Vendor directory</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Contractors, service specialists, hourly rates, and insurance renewal dates.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={16} />
          <span>Add vendor</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vendors.map((v) => (
          <article key={v.id} className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <p className="caption-4 text-[var(--text-accent)]">{v.specialty}</p>
                {v.preferred && <StatusLabel value="Preferred" />}
              </div>
              <h2 className="title-2 text-[var(--text-primary)] mt-1">{v.companyName}</h2>
              <p className="body-6 text-[var(--text-secondary)] mt-1">{v.contactName} · {v.city}</p>
              <div className="mt-3 space-y-1 caption-2 text-[var(--text-tertiary)]">
                <p>{v.email}</p>
                <p>{v.phone}</p>
              </div>
            </div>
            <div className="pt-3 border-t border-[var(--border-primary)] flex items-center justify-between caption-4 text-[var(--text-secondary)] tabular-nums">
              <span>{formatCurrency(v.hourlyRate, settings.currency)}/hr</span>
              <span>Insured until {formatDate(v.insuranceExpiry)}</span>
            </div>
          </article>
        ))}
      </div>

      <Modal open={createOpen} title="Add contractor or vendor" onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Company name</label>
              <input className={inputClass} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Specialty</label>
              <select className={inputClass} value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value as Vendor['specialty'] })}>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="HVAC">HVAC</option>
                <option value="Landscaping">Landscaping</option>
                <option value="General Contracting">General Contracting</option>
                <option value="Roofing">Roofing</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Safety Systems">Safety Systems</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Contact name</label>
              <input className={inputClass} value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>City</label>
              <input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Hourly rate</label>
              <input type="number" className={inputClass} value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Insurance expiry</label>
              <input type="date" className={inputClass} value={form.insuranceExpiry} onChange={(e) => setForm({ ...form, insuranceExpiry: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save vendor</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   11. Document Vault (with real local file uploads)
   ============================================================ */
export function DocumentsView({
  documents,
  properties,
  onRefresh,
  onNotify,
}: {
  documents: DocumentRecord[];
  properties: Property[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const [catFilter, setCatFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ name: string; dataUrl: string; type: string; size: number } | null>(null);
  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    title: '',
    category: 'Lease Agreement' as DocumentCategory,
    notes: '',
  });

  const filtered = documents.filter((d) => catFilter === 'All' || d.category === catFilter);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSelectedFile({ name: file.name, dataUrl, type: file.type, size: file.size });
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'File could not be read.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createDocument({
        ...form,
        fileName: selectedFile?.name || `${form.title.replace(/\s+/g, '_')}.pdf`,
        mimeType: selectedFile?.type || 'application/pdf',
        sizeBytes: selectedFile?.size || 0,
        dataUrl: selectedFile?.dataUrl,
      });
      onNotify('success', 'Document saved to local vault.');
      setCreateOpen(false);
      setSelectedFile(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not upload document.');
    }
  };

  const handleDelete = async (doc: DocumentRecord) => {
    try {
      await api.deleteDocument(doc.id);
      onNotify('success', `Removed ${doc.title}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Document vault</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Store executed leases, inspection reports, deeds, floor plans, and insurance policies locally.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          <UploadSimple size={16} />
          <span>Upload document</span>
        </Button>
      </div>

      <select className={`${inputClass} sm:max-w-[220px]`} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
        <option value="All">All document types</option>
        <option value="Lease Agreement">Lease Agreement</option>
        <option value="Inspection Report">Inspection Report</option>
        <option value="Property Deed">Property Deed</option>
        <option value="Insurance Policy">Insurance Policy</option>
        <option value="Invoice">Invoice</option>
        <option value="Compliance Certificate">Compliance Certificate</option>
        <option value="Floor Plan">Floor Plan</option>
      </select>

      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Document</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Property</th>
              <th className="py-3 px-4 font-medium">Uploaded</th>
              <th className="py-3 px-4 font-medium text-right">Size</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {filtered.map((doc) => (
              <tr key={doc.id} className="hover:bg-[var(--surface-primary-subtle)]">
                <td className="py-3 px-4">
                  <p className="font-medium text-[var(--text-primary)]">{doc.title}</p>
                  <p className="caption-5 text-[var(--text-tertiary)]">{doc.fileName}</p>
                </td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{doc.category}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{propMap.get(doc.propertyId) || '—'}</td>
                <td className="py-3 px-4 text-[var(--text-tertiary)] tabular-nums">{formatDate(doc.uploadedAt)}</td>
                <td className="py-3 px-4 text-right text-[var(--text-tertiary)] tabular-nums">{formatBytes(doc.sizeBytes)}</td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    {doc.storedName && (
                      <a
                        href={`/api/uploads/${encodeURIComponent(doc.storedName)}`}
                        download={doc.fileName}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-[var(--radius-6)] caption-3 text-[var(--text-olive)] hover:bg-[var(--surface-secondary)]"
                      >
                        <DownloadSimple size={14} />
                        <span>Download</span>
                      </a>
                    )}
                    <Button variant="tertiary" size="sm" onClick={() => handleDelete(doc)} aria-label={`Delete ${doc.title}`}>
                      <Trash size={14} className="text-[var(--text-error)]" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={createOpen} title="Upload document to vault" description="Supports PNG, JPG, WEBP, PDF, TXT, and CSV files up to 5 MB." onClose={() => setCreateOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={labelClass}>Document title</label>
            <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select className={inputClass} value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })}>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as DocumentCategory })}>
                <option value="Lease Agreement">Lease Agreement</option>
                <option value="Inspection Report">Inspection Report</option>
                <option value="Property Deed">Property Deed</option>
                <option value="Insurance Policy">Insurance Policy</option>
                <option value="Invoice">Invoice</option>
                <option value="Compliance Certificate">Compliance Certificate</option>
                <option value="Floor Plan">Floor Plan</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>File (optional metadata record or local upload)</label>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv" onChange={handleFilePick} className="body-6 text-[var(--text-secondary)]" />
            {selectedFile && (
              <p className="caption-5 text-[var(--text-success)] mt-1">
                Ready: {selectedFile.name} ({formatBytes(selectedFile.size)})
              </p>
            )}
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save document</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
