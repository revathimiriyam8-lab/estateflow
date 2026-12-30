import type {
  AppSettings,
  DocumentRecord,
  Expense,
  Inspection,
  Lease,
  MaintenanceRequest,
  Property,
  RentRecord,
  Tenant,
  Unit,
  Vendor,
} from '../src/types';

export interface SeedDataset {
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  leases: Lease[];
  rentRecords: RentRecord[];
  maintenance: MaintenanceRequest[];
  inspections: Inspection[];
  expenses: Expense[];
  vendors: Vendor[];
  documents: DocumentRecord[];
  settings: AppSettings;
}

export function buildSeedDataset(): SeedDataset {
  const now = '2026-12-27T14:20:00.000Z';

  const properties: Property[] = [
    {
      id: 'prop-meridian',
      name: 'Meridian Courtyard Lofts',
      code: 'MCL 01',
      category: 'Residential',
      status: 'Active',
      address: '418 Hawthorne Avenue',
      city: 'Portland',
      region: 'OR',
      postalCode: '97214',
      yearBuilt: 2019,
      floors: 4,
      totalSqFt: 24800,
      imageUrl: '/src/assets/images/property_meridian_lofts_1798433306293.jpg',
      managerName: 'Hannah Gallagher',
      description:
        'Travertine and pale timber courtyard apartments arranged around a mature olive garden with bike storage and ground level mailroom.',
      createdAt: '2024-03-11T09:15:00.000Z',
      updatedAt: now,
    },
    {
      id: 'prop-alder',
      name: 'Alder Row Commons',
      code: 'ARC 02',
      category: 'Mixed Use',
      status: 'Active',
      address: '1209 Alder Street',
      city: 'Seattle',
      region: 'WA',
      postalCode: '98122',
      yearBuilt: 2016,
      floors: 3,
      totalSqFt: 18640,
      imageUrl: '/src/assets/images/property_alder_commons_1798433304001.jpg',
      managerName: 'David Okafor',
      description:
        'Streetfront brick and honed concrete building combining copper framed design studios on grade with two residential floors above.',
      createdAt: '2024-05-04T11:40:00.000Z',
      updatedAt: now,
    },
    {
      id: 'prop-cedar',
      name: 'Cedar Terrace Residences',
      code: 'CTR 03',
