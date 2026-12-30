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
          <p className="caption-4 text-[var(--text-tertiary)]">Operations queue</p>
          <p className="heading-4 text-[var(--text-primary)] mt-2 tabular-nums">{m.openMaintenanceCount}</p>
          <p className="caption-5 text-[var(--text-secondary)] mt-2 tabular-nums">
            {m.urgentMaintenanceCount} high or urgent · {m.followUpInspectionsCount} inspection items
          </p>
        </div>
      </div>

      {/* Cashflow chart + Lease summary split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-7 rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="title-2 text-[var(--text-primary)]">Simulated rent versus operating costs</h2>
              <p className="caption-2 text-[var(--text-tertiary)] mt-1">
                Monthly comparison of recorded demonstration rent entries and logged expenses
              </p>
            </div>
            <span className="caption-4 text-[var(--text-tertiary)] whitespace-nowrap">
              {settings.currency}
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.cashflowSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} width={56} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-primary)',
                    borderColor: 'var(--border-primary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="collected" name="Collected rent (sim)" fill="#465344" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Operating expenses" fill="#B67B55" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-primary)]">
            <h2 className="title-2 text-[var(--text-primary)]">Upcoming lease expirations</h2>
            <button
              type="button"
              onClick={() => onNavigate('leases')}
              className="caption-3 text-[var(--text-olive)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>All leases</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-[var(--border-primary)] flex-1">
            {dashboard.upcomingLeases.map((lease) => (
              <div key={lease.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="body-5 text-[var(--text-primary)] truncate">
                    {tenantMap.get(lease.tenantId) || 'Tenant'} · Unit {unitMap.get(lease.unitId) || '—'}
                  </p>
                  <p className="caption-5 text-[var(--text-tertiary)] truncate">
                    {propMap.get(lease.propertyId) || 'Property'} · Ends {formatDate(lease.endDate)}
                  </p>
                </div>
                <StatusLabel value={lease.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Maintenance activity + Property cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-primary)]">
            <h2 className="title-2 text-[var(--text-primary)]">Open maintenance requests</h2>
            <button
              type="button"
              onClick={() => onNavigate('maintenance')}
              className="caption-3 text-[var(--text-olive)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Open center</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-[var(--border-primary)]">
            {dashboard.recentMaintenance.length === 0 ? (
              <p className="py-6 body-6 text-[var(--text-secondary)]">No open maintenance work orders.</p>
            ) : (
              dashboard.recentMaintenance.map((req) => (
                <div key={req.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="body-5 text-[var(--text-primary)] truncate">{req.title}</p>
                    <p className="caption-5 text-[var(--text-tertiary)] truncate">
                      {propMap.get(req.propertyId) || 'Property'} · {req.priority} priority · {formatDate(req.scheduledDate)}
                    </p>
                  </div>
                  <StatusLabel value={req.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="xl:col-span-6 rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-primary)]">
            <h2 className="title-2 text-[var(--text-primary)]">Property occupancy snapshot</h2>
            <button
              type="button"
              onClick={() => onNavigate('properties')}
              className="caption-3 text-[var(--text-olive)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <span>Manage portfolio</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="divide-y divide-[var(--border-primary)]">
            {dashboard.propertyBreakdown.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-4">
                <PropertyImage
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-14 h-11 rounded-[var(--radius-8)] object-cover shrink-0 bg-[var(--surface-secondary)]"
                />
                <div className="min-w-0 flex-1">
                  <p className="body-5 text-[var(--text-primary)] truncate">{item.name}</p>
                  <p className="caption-5 text-[var(--text-tertiary)] tabular-nums">
                    {item.category} · {item.occupiedUnits}/{item.totalUnits} occupied
                  </p>
                </div>
                <span className="body-5 text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                  {formatCurrency(item.monthlyRent, settings.currency)}/mo
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   2. Property Portfolio
   ============================================================ */
export function PropertiesView({
  properties,
  units,
  settings,
  onRefresh,
  onNotify,
}: {
  properties: Property[];
  units: Unit[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [editing, setEditing] = useState<Property | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    code: '',
    category: 'Residential' as PropertyCategory,
    status: 'Active' as PropertyStatus,
    address: '',
    city: '',
    region: 'OR',
    postalCode: '',
    yearBuilt: 2022,
    floors: 3,
    totalSqFt: 8500,
    imageUrl: PRESET_PROPERTY_IMAGES[0].url,
    managerName: 'Hannah Gallagher',
    description: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.code} ${p.city} ${p.address} ${p.managerName}`.toLowerCase().includes(q);
    });
  }, [properties, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      code: '',
      category: 'Residential',
      status: 'Active',
      address: '',
      city: '',
      region: 'OR',
      postalCode: '',
      yearBuilt: 2022,
      floors: 3,
      totalSqFt: 8500,
      imageUrl: PRESET_PROPERTY_IMAGES[0].url,
      managerName: 'Hannah Gallagher',
      description: '',
    });
    setModalOpen(true);
  };

  const openEdit = (prop: Property) => {
    setEditing(prop);
    setForm({
      name: prop.name,
      code: prop.code,
      category: prop.category,
      status: prop.status,
      address: prop.address,
      city: prop.city,
      region: prop.region,
      postalCode: prop.postalCode,
      yearBuilt: prop.yearBuilt,
      floors: prop.floors,
      totalSqFt: prop.totalSqFt,
      imageUrl: prop.imageUrl,
      managerName: prop.managerName,
      description: prop.description,
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await api.uploadFile(file.name, dataUrl);
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      onNotify('success', 'Property photograph uploaded locally.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.updateProperty(editing.id, form);
        onNotify('success', `Updated ${form.name}.`);
      } else {
        await api.createProperty(form);
        onNotify('success', `Added ${form.name} to portfolio.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save property.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prop: Property) => {
    try {
      await api.deleteProperty(prop.id);
      onNotify('success', `Removed ${prop.name}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not delete property.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Property portfolio</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Manage residential, commercial, and mixed use buildings.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('properties').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={16} />
            <span>Add property</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search properties by name, city, or manager..."
          className={`${inputClass} md:max-w-xs`}
        />
        <div className="flex items-center gap-1 p-1 rounded-[var(--radius-8)] bg-[var(--surface-secondary)] w-fit">
          {['All', ...settings.propertyCategories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-[var(--radius-6)] caption-3 whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--surface-primary)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching properties"
          description="Add a new building or adjust your search filter to inspect the portfolio."
          actionLabel="Add property"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((prop) => {
            const propUnits = units.filter((u) => u.propertyId === prop.id);
            const occupied = propUnits.filter((u) => u.status === 'Occupied').length;
            return (
              <article
                key={prop.id}
                className="flex flex-col rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-2"
              >
                <div className="overflow-hidden rounded-[var(--radius-8)] bg-[var(--surface-secondary)]">
                  <PropertyImage
                    src={prop.imageUrl}
                    alt={`${prop.name} exterior`}
                    className="w-full aspect-[16/9] object-cover block"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="caption-4 text-[var(--text-tertiary)]">
                        {prop.code} · {prop.category} · {prop.city}, {prop.region}
                      </p>
                      <h2 className="heading-6 text-[var(--text-primary)] mt-1">{prop.name}</h2>
                    </div>
                    <StatusLabel value={prop.status} />
                  </div>
                  <p className="body-6 text-[var(--text-secondary)] mt-2 flex-1">{prop.description}</p>
                  <div className="mt-4 pt-4 border-t border-[var(--border-primary)] flex flex-wrap items-center justify-between gap-3">
                    <p className="caption-3 text-[var(--text-secondary)] tabular-nums">
                      {occupied}/{propUnits.length} units occupied · {prop.totalSqFt.toLocaleString()} sq ft · {prop.floors} floors
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => openEdit(prop)}>
                        <PencilSimple size={14} />
                        <span>Edit</span>
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(prop)} aria-label={`Delete ${prop.name}`}>
                        <Trash size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : 'Add property'}
        description="Configure building details, category, square footage, and photograph."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property name</label>
              <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Property code</label>
              <input className={inputClass} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="MCL 05" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Category</label>
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as PropertyCategory })}>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Mixed Use">Mixed Use</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PropertyStatus })}>
                <option value="Active">Active</option>
                <option value="Under Renovation">Under Renovation</option>
                <option value="Listed">Listed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Street address</label>
            <input className={inputClass} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>City</label>
              <input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>State / Region</label>
              <input className={inputClass} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Postal code</label>
              <input className={inputClass} value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Year built</label>
              <input type="number" className={inputClass} value={form.yearBuilt} onChange={(e) => setForm({ ...form, yearBuilt: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Floors</label>
              <input type="number" className={inputClass} value={form.floors} onChange={(e) => setForm({ ...form, floors: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Total sq ft</label>
              <input type="number" className={inputClass} value={form.totalSqFt} onChange={(e) => setForm({ ...form, totalSqFt: Number(e.target.value) })} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Manager</label>
            <input className={inputClass} value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} />
          </div>

          <div>
            <label className={labelClass}>Photograph</label>
            <div className="flex flex-wrap items-center gap-2">
              <select className={`${inputClass} flex-1`} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}>
                {PRESET_PROPERTY_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>{img.label}</option>
                ))}
                {!PRESET_PROPERTY_IMAGES.some((p) => p.url === form.imageUrl) && form.imageUrl && (
                  <option value={form.imageUrl}>Uploaded local photo</option>
                )}
              </select>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-[var(--radius-8)] border border-[var(--border-primary)] bg-[var(--surface-secondary)] button-sm cursor-pointer hover:bg-[var(--surface-secondary-hover)]">
                <UploadSimple size={14} />
                <span>Upload</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleUploadImage} />
              </label>
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea rows={3} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : 'Save property'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   3. Unit Management
   ============================================================ */
export function UnitsView({
  units,
  properties,
  settings,
  onRefresh,
  onNotify,
}: {
  units: Unit[];
  properties: Property[];
  settings: AppSettings;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const [search, setSearch] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'unitNumber' | 'monthlyRent' | 'sizeSqFt'>('unitNumber');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Unit | null>(null);
  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    building: 'Main Wing',
    floor: 1,
    unitNumber: '',
    layout: '1 Bed Apartment',
    bedrooms: 1,
    bathrooms: 1,
    sizeSqFt: 820,
    monthlyRent: 2200,
    depositAmount: 2200,
    status: 'Vacant' as UnitStatus,
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return units
      .filter((u) => {
        if (propertyFilter !== 'All' && u.propertyId !== propertyFilter) return false;
        if (statusFilter !== 'All' && u.status !== statusFilter) return false;
        if (!q) return true;
        return `${u.unitNumber} ${u.building} ${u.layout} ${propMap.get(u.propertyId) || ''}`.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'monthlyRent') return b.monthlyRent - a.monthlyRent;
        if (sortBy === 'sizeSqFt') return b.sizeSqFt - a.sizeSqFt;
        return a.unitNumber.localeCompare(b.unitNumber);
      });
  }, [units, propertyFilter, statusFilter, search, sortBy, propMap]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      propertyId: properties[0]?.id || '',
      building: 'West Wing',
      floor: 1,
      unitNumber: '',
      layout: '1 Bed Apartment',
      bedrooms: 1,
      bathrooms: 1,
      sizeSqFt: 820,
      monthlyRent: 2200,
      depositAmount: 2200,
      status: 'Vacant',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (u: Unit) => {
    setEditing(u);
    setForm({
      propertyId: u.propertyId,
      building: u.building,
      floor: u.floor,
      unitNumber: u.unitNumber,
      layout: u.layout,
      bedrooms: u.bedrooms,
      bathrooms: u.bathrooms,
      sizeSqFt: u.sizeSqFt,
      monthlyRent: u.monthlyRent,
      depositAmount: u.depositAmount,
      status: u.status,
      notes: u.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.updateUnit(editing.id, form);
        onNotify('success', `Updated unit ${form.unitNumber}.`);
      } else {
        await api.createUnit(form);
        onNotify('success', `Created unit ${form.unitNumber}.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save unit.');
    }
  };

  const handleDelete = async (u: Unit) => {
    try {
      await api.deleteUnit(u.id);
      onNotify('success', `Removed unit ${u.unitNumber}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not delete unit.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Unit management</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Configure buildings, floors, unit layouts, asking rent, and occupancy availability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => api.downloadCsv('units').catch((e) => onNotify('error', e.message))}>
            <DownloadSimple size={16} />
            <span>Export CSV</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus size={16} />
            <span>Add unit</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search units..."
          className={`${inputClass} sm:max-w-[220px]`}
        />
        <select className={`${inputClass} sm:max-w-[220px]`} value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)}>
          <option value="All">All properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select className={`${inputClass} sm:max-w-[160px]`} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All statuses</option>
          <option value="Occupied">Occupied</option>
          <option value="Vacant">Vacant</option>
          <option value="Reserved">Reserved</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <select className={`${inputClass} sm:max-w-[180px]`} value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
          <option value="unitNumber">Sort by unit number</option>
          <option value="monthlyRent">Sort by rent (high to low)</option>
          <option value="sizeSqFt">Sort by size (sq ft)</option>
        </select>
      </div>

      <div className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-[var(--border-primary)] caption-4 text-[var(--text-tertiary)]">
              <th className="py-3 px-4 font-medium">Unit</th>
              <th className="py-3 px-4 font-medium">Property</th>
              <th className="py-3 px-4 font-medium">Wing / Floor</th>
              <th className="py-3 px-4 font-medium">Layout</th>
              <th className="py-3 px-4 font-medium text-right">Size</th>
              <th className="py-3 px-4 font-medium text-right">Monthly rent</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-primary)] body-6">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-[var(--surface-primary-subtle)] transition-colors">
                <td className="py-3 px-4 font-semibold text-[var(--text-primary)] tabular-nums">{u.unitNumber}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{propMap.get(u.propertyId) || '—'}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)] tabular-nums">{u.building} · Floor {u.floor}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)]">{u.layout}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-secondary)]">{u.sizeSqFt.toLocaleString()} sq ft</td>
                <td className="py-3 px-4 text-right tabular-nums text-[var(--text-primary)] font-medium">{formatCurrency(u.monthlyRent, settings.currency)}</td>
                <td className="py-3 px-4"><StatusLabel value={u.status} /></td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button variant="tertiary" size="sm" onClick={() => openEdit(u)} aria-label={`Edit unit ${u.unitNumber}`}>
                      <PencilSimple size={14} />
                    </Button>
                    <Button variant="tertiary" size="sm" onClick={() => handleDelete(u)} aria-label={`Delete unit ${u.unitNumber}`}>
                      <Trash size={14} className="text-[var(--text-error)]" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-8 text-center body-6 text-[var(--text-secondary)]">No units match your current filters.</div>
        )}
      </div>

      <Modal open={modalOpen} title={editing ? `Edit unit ${editing.unitNumber}` : 'Add unit'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Property</label>
              <select className={inputClass} value={form.propertyId} onChange={(e) => setForm({ ...form, propertyId: e.target.value })} required>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Unit number</label>
              <input className={inputClass} value={form.unitNumber} onChange={(e) => setForm({ ...form, unitNumber: e.target.value })} placeholder="304" required />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Building wing</label>
              <input className={inputClass} value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Floor</label>
              <input type="number" className={inputClass} value={form.floor} onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Availability</label>
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as UnitStatus })}>
                <option value="Vacant">Vacant</option>
                <option value="Occupied">Occupied</option>
                <option value="Reserved">Reserved</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Layout</label>
              <input className={inputClass} value={form.layout} onChange={(e) => setForm({ ...form, layout: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Size (sq ft)</label>
              <input type="number" className={inputClass} value={form.sizeSqFt} onChange={(e) => setForm({ ...form, sizeSqFt: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelClass}>Monthly rent</label>
              <input type="number" className={inputClass} value={form.monthlyRent} onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save unit</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   4. Tenant Directory
   ============================================================ */
export function TenantsView({
  tenants,
  leases,
  units,
  properties,
  onRefresh,
  onNotify,
}: {
  tenants: Tenant[];
  leases: Lease[];
  units: Unit[];
  properties: Property[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const propMap = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    emergencyContact: '',
    emergencyPhone: '',
    occupation: '',
    moveInPreference: 'Immediate',
    status: 'Prospective' as Tenant['status'],
    notes: '',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tenants.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (!q) return true;
      return `${t.fullName} ${t.email} ${t.occupation}`.toLowerCase().includes(q);
    });
  }, [tenants, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      fullName: '',
      email: '',
      phone: '',
      emergencyContact: '',
      emergencyPhone: '',
      occupation: '',
      moveInPreference: 'Immediate',
      status: 'Prospective',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (t: Tenant) => {
    setEditing(t);
    setForm({
      fullName: t.fullName,
      email: t.email,
      phone: t.phone,
      emergencyContact: t.emergencyContact,
      emergencyPhone: t.emergencyPhone,
      occupation: t.occupation,
      moveInPreference: t.moveInPreference,
      status: t.status,
      notes: t.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.updateTenant(editing.id, form);
        onNotify('success', `Updated ${form.fullName}.`);
      } else {
        await api.createTenant(form);
        onNotify('success', `Added ${form.fullName}.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not save tenant.');
    }
  };

  const handleDelete = async (t: Tenant) => {
    try {
      await api.deleteTenant(t.id);
      onNotify('success', `Removed ${t.fullName}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not delete tenant.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="heading-4 text-[var(--text-primary)]">Tenant directory</h1>
          <p className="body-6 text-[var(--text-secondary)] mt-1">
            Contact details, emergency contacts, occupancy status, and linked leases.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} />
          <span>Add tenant</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tenants by name or email..."
          className={`${inputClass} sm:max-w-xs`}
        />
        <div className="flex items-center gap-1 p-1 rounded-[var(--radius-8)] bg-[var(--surface-secondary)]">
          {['All', 'Active', 'Prospective', 'Former'].map((s) => (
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((t) => {
          const tenantLeases = leases.filter((l) => l.tenantId === t.id);
          const primaryLease = tenantLeases.find((l) => l.status === 'Active' || l.status === 'Pending Renewal') || tenantLeases[0];
          const unit = primaryLease ? unitMap.get(primaryLease.unitId) : undefined;
          return (
            <article key={t.id} className="rounded-[var(--radius-16)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="title-2 text-[var(--text-primary)]">{t.fullName}</h2>
                    <p className="caption-4 text-[var(--text-tertiary)] mt-0.5">{t.occupation || 'Resident'}</p>
                  </div>
                  <StatusLabel value={t.status} />
                </div>
                <div className="mt-4 space-y-1 caption-2 text-[var(--text-secondary)]">
                  <p>{t.email} · {t.phone || 'No phone'}</p>
                  {primaryLease && (
                    <p className="text-[var(--text-primary)]">
                      {propMap.get(primaryLease.propertyId)} · Unit {unit?.unitNumber || '—'} · Lease ends {formatDate(primaryLease.endDate)}
                    </p>
                  )}
                  {t.emergencyContact && (
                    <p className="text-[var(--text-tertiary)]">
                      Emergency contact: {t.emergencyContact} ({t.emergencyPhone})
                    </p>
                  )}
                </div>
              </div>
              <div className="pt-3 border-t border-[var(--border-primary)] flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(t)}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(t)} aria-label={`Delete ${t.fullName}`}>
                  <Trash size={14} />
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <Modal open={modalOpen} title={editing ? `Edit ${editing.fullName}` : 'Add tenant'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full name</label>
              <input className={inputClass} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Tenant['status'] })}>
                <option value="Prospective">Prospective</option>
                <option value="Active">Active</option>
                <option value="Former">Former</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Occupation</label>
              <input className={inputClass} value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Move in preference</label>
              <input className={inputClass} value={form.moveInPreference} onChange={(e) => setForm({ ...form, moveInPreference: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Emergency contact</label>
              <input className={inputClass} value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
            </div>
            <div>
              <label className={labelClass}>Emergency phone</label>
              <input className={inputClass} value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea rows={2} className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save tenant</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
