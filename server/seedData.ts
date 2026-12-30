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
      category: 'Residential',
      status: 'Active',
      address: '87 Westover Lane',
      city: 'Marin',
      region: 'CA',
      postalCode: '94941',
      yearBuilt: 2021,
      floors: 2,
      totalSqFt: 14320,
      imageUrl: '/src/assets/images/property_cedar_terrace_1798433304139.jpg',
      managerName: 'Claire Takahashi',
      description:
        'Stepped hillside terrace townhomes finished in warm lime stucco with private limestone entries and solar ready roof assemblies.',
      createdAt: '2024-08-19T16:05:00.000Z',
      updatedAt: now,
    },
    {
      id: 'prop-harbor',
      name: 'Harbor Quarter Studios',
      code: 'HQS 04',
      category: 'Commercial',
      status: 'Under Renovation',
      address: '62 Foundry Wharf',
      city: 'Tacoma',
      region: 'WA',
      postalCode: '98402',
      yearBuilt: 1998,
      floors: 2,
      totalSqFt: 11950,
      imageUrl: '/src/assets/images/property_harbor_quarter_1798433306542.jpg',
      managerName: 'David Okafor',
      description:
        'Adaptive reuse studio spaces featuring tall steel glazing, wide plank oak flooring, and quiet garden meeting rooms.',
      createdAt: '2025-01-14T10:30:00.000Z',
      updatedAt: now,
    },
  ];

  const units: Unit[] = [
    { id: 'unit-m-101', propertyId: 'prop-meridian', building: 'West Wing', floor: 1, unitNumber: '101', layout: '1 Bed Garden', bedrooms: 1, bathrooms: 1, sizeSqFt: 742, monthlyRent: 2180, depositAmount: 2180, status: 'Occupied', notes: 'Direct courtyard patio access and cedar planter.', createdAt: '2024-03-11T09:20:00.000Z', updatedAt: now },
    { id: 'unit-m-102', propertyId: 'prop-meridian', building: 'West Wing', floor: 1, unitNumber: '102', layout: '2 Bed Corner', bedrooms: 2, bathrooms: 2, sizeSqFt: 1148, monthlyRent: 2940, depositAmount: 2940, status: 'Occupied', notes: 'Includes EV ready underground bay B4.', createdAt: '2024-03-11T09:21:00.000Z', updatedAt: now },
    { id: 'unit-m-201', propertyId: 'prop-meridian', building: 'West Wing', floor: 2, unitNumber: '201', layout: '1 Bed Loft', bedrooms: 1, bathrooms: 1, sizeSqFt: 815, monthlyRent: 2310, depositAmount: 2310, status: 'Occupied', notes: 'South facing louvered balcony.', createdAt: '2024-03-11T09:22:00.000Z', updatedAt: now },
    { id: 'unit-m-302', propertyId: 'prop-meridian', building: 'East Wing', floor: 3, unitNumber: '302', layout: '2 Bed Terrace', bedrooms: 2, bathrooms: 2, sizeSqFt: 1210, monthlyRent: 3175, depositAmount: 3175, status: 'Vacant', notes: 'Fresh limewash paint finished December 19. Ready to lease.', createdAt: '2024-03-11T09:23:00.000Z', updatedAt: now },
    { id: 'unit-m-401', propertyId: 'prop-meridian', building: 'East Wing', floor: 4, unitNumber: '401', layout: '3 Bed Penthouse', bedrooms: 3, bathrooms: 2.5, sizeSqFt: 1680, monthlyRent: 4280, depositAmount: 4280, status: 'Occupied', notes: 'Rooftop herb terrace and private storage room.', createdAt: '2024-03-11T09:24:00.000Z', updatedAt: now },

    { id: 'unit-a-g01', propertyId: 'prop-alder', building: 'Streetfront', floor: 1, unitNumber: 'G01', layout: 'Retail Gallery', bedrooms: 0, bathrooms: 1, sizeSqFt: 1460, monthlyRent: 4650, depositAmount: 6500, status: 'Occupied', notes: 'Copper storefront glazing facing Alder Street.', createdAt: '2024-05-04T11:45:00.000Z', updatedAt: now },
    { id: 'unit-a-g02', propertyId: 'prop-alder', building: 'Streetfront', floor: 1, unitNumber: 'G02', layout: 'Corner Studio', bedrooms: 0, bathrooms: 1, sizeSqFt: 980, monthlyRent: 3390, depositAmount: 4500, status: 'Reserved', notes: 'Architectural print workshop holding start date for February.', createdAt: '2024-05-04T11:46:00.000Z', updatedAt: now },
    { id: 'unit-a-201', propertyId: 'prop-alder', building: 'Upper Row', floor: 2, unitNumber: '201', layout: '1 Bed Flat', bedrooms: 1, bathrooms: 1, sizeSqFt: 695, monthlyRent: 2040, depositAmount: 2040, status: 'Occupied', notes: 'Quiet rear garden exposure.', createdAt: '2024-05-04T11:47:00.000Z', updatedAt: now },
    { id: 'unit-a-301', propertyId: 'prop-alder', building: 'Upper Row', floor: 3, unitNumber: '301', layout: '2 Bed Live Work', bedrooms: 2, bathrooms: 1.5, sizeSqFt: 1090, monthlyRent: 2890, depositAmount: 2890, status: 'Occupied', notes: 'Acoustic double glazed windows.', createdAt: '2024-05-04T11:48:00.000Z', updatedAt: now },

    { id: 'unit-c-t1', propertyId: 'prop-cedar', building: 'Lower Ridge', floor: 1, unitNumber: 'T1', layout: '3 Bed Townhome', bedrooms: 3, bathrooms: 2.5, sizeSqFt: 1840, monthlyRent: 4850, depositAmount: 4850, status: 'Occupied', notes: 'Private terraced patio and dual car garage.', createdAt: '2024-08-19T16:10:00.000Z', updatedAt: now },
    { id: 'unit-c-t2', propertyId: 'prop-cedar', building: 'Lower Ridge', floor: 1, unitNumber: 'T2', layout: '3 Bed Townhome', bedrooms: 3, bathrooms: 2.5, sizeSqFt: 1890, monthlyRent: 4920, depositAmount: 4920, status: 'Occupied', notes: 'West canyon sunset terrace.', createdAt: '2024-08-19T16:11:00.000Z', updatedAt: now },
    { id: 'unit-c-t3', propertyId: 'prop-cedar', building: 'Upper Ridge', floor: 2, unitNumber: 'T3', layout: '2 Bed Terrace', bedrooms: 2, bathrooms: 2, sizeSqFt: 1380, monthlyRent: 3740, depositAmount: 3740, status: 'Vacant', notes: 'Scheduled for window seal inspection before listing.', createdAt: '2024-08-19T16:12:00.000Z', updatedAt: now },

    { id: 'unit-h-s1', propertyId: 'prop-harbor', building: 'North Hall', floor: 1, unitNumber: 'S1', layout: 'Design Office', bedrooms: 0, bathrooms: 1, sizeSqFt: 1620, monthlyRent: 3820, depositAmount: 5200, status: 'Occupied', notes: 'Dedicated garden courtyard entry.', createdAt: '2025-01-14T10:35:00.000Z', updatedAt: now },
    { id: 'unit-h-s2', propertyId: 'prop-harbor', building: 'North Hall', floor: 2, unitNumber: 'S2', layout: 'Daylight Atelier', bedrooms: 0, bathrooms: 1, sizeSqFt: 1290, monthlyRent: 3120, depositAmount: 4000, status: 'Maintenance', notes: 'HVAC duct balancing and oak floor refinishing underway.', createdAt: '2025-01-14T10:36:00.000Z', updatedAt: now },
  ];

  const tenants: Tenant[] = [
    { id: 'ten-01', fullName: 'Maya Lindholm', email: 'maya.lindholm@example.com', phone: '503 555 0142', emergencyContact: 'Jonas Lindholm', emergencyPhone: '503 555 0198', occupation: 'Industrial Designer', moveInPreference: 'Immediate', status: 'Active', notes: 'Prefers email statements on the 25th.', createdAt: '2024-04-02T10:00:00.000Z', updatedAt: now },
    { id: 'ten-02', fullName: 'Samuel Boateng', email: 's.boateng@example.com', phone: '503 555 0184', emergencyContact: 'Abena Boateng', emergencyPhone: '503 555 0167', occupation: 'Civic Architect', moveInPreference: 'Immediate', status: 'Active', notes: 'Uses EV parking bay B4.', createdAt: '2024-06-15T10:00:00.000Z', updatedAt: now },
    { id: 'ten-03', fullName: 'Nora Kowalski', email: 'nora.kowalski@example.com', phone: '503 555 0129', emergencyContact: 'Tomasz Kowalski', emergencyPhone: '503 555 0173', occupation: 'Botanical Illustrator', moveInPreference: 'Immediate', status: 'Active', notes: 'Interested in renewing 12 months early.', createdAt: '2024-09-01T10:00:00.000Z', updatedAt: now },
    { id: 'ten-04', fullName: 'Elena & Marco Bellini', email: 'bellini.home@example.com', phone: '503 555 0161', emergencyContact: 'Sofia Bellini', emergencyPhone: '503 555 0118', occupation: 'Restaurateurs', moveInPreference: 'Immediate', status: 'Active', notes: 'Two adult occupants, one small terrier.', createdAt: '2024-11-10T10:00:00.000Z', updatedAt: now },
    { id: 'ten-05', fullName: 'Kestrel Fine Press LLC', email: 'studio@kestrelpress.example.com', phone: '206 555 0136', emergencyContact: 'Ruthie Chen', emergencyPhone: '206 555 0190', occupation: 'Independent Bookbindery & Gallery', moveInPreference: 'Immediate', status: 'Active', notes: 'Commercial gallery open Tuesday through Saturday.', createdAt: '2024-05-18T10:00:00.000Z', updatedAt: now },
    { id: 'ten-06', fullName: 'Daniel Park', email: 'dpark@example.com', phone: '206 555 0154', emergencyContact: 'Grace Park', emergencyPhone: '206 555 0120', occupation: 'Physical Therapist', moveInPreference: 'Immediate', status: 'Active', notes: 'Consistent early rent record.', createdAt: '2025-02-01T10:00:00.000Z', updatedAt: now },
    { id: 'ten-07', fullName: 'Priya Narayanan', email: 'priya.n@example.com', phone: '206 555 0177', emergencyContact: 'Arjun Narayanan', emergencyPhone: '206 555 0144', occupation: 'Urban Planner', moveInPreference: 'Immediate', status: 'Active', notes: 'Studio workspace in second bedroom.', createdAt: '2025-03-12T10:00:00.000Z', updatedAt: now },
    { id: 'ten-08', fullName: 'Owen & Tessa Gallagher', email: 'gallagher.family@example.com', phone: '415 555 0131', emergencyContact: 'Patrick Gallagher', emergencyPhone: '415 555 0193', occupation: 'Landscape Consultants', moveInPreference: 'Immediate', status: 'Active', notes: 'Maintains terrace irrigation thoughtfully.', createdAt: '2024-10-01T10:00:00.000Z', updatedAt: now },
    { id: 'ten-09', fullName: 'Farah Al Mansoor', email: 'farah.m@example.com', phone: '415 555 0169', emergencyContact: 'Tariq Al Mansoor', emergencyPhone: '415 555 0115', occupation: 'Radiologist', moveInPreference: 'Immediate', status: 'Active', notes: 'Requested quiet hours notice for roof maintenance.', createdAt: '2025-04-15T10:00:00.000Z', updatedAt: now },
    { id: 'ten-10', fullName: 'Alder & Beam Architecture', email: 'ops@alderbeam.example.com', phone: '253 555 0148', emergencyContact: 'Martin Hale', emergencyPhone: '253 555 0182', occupation: 'Architectural Studio', moveInPreference: 'Immediate', status: 'Active', notes: 'Commercial tenant on 36 month term.', createdAt: '2025-02-10T10:00:00.000Z', updatedAt: now },
    { id: 'ten-11', fullName: 'Keiko Watanabe', email: 'keiko.w@example.com', phone: '503 555 0195', emergencyContact: 'Kenji Watanabe', emergencyPhone: '503 555 0139', occupation: 'Ceramicist', moveInPreference: 'February 2027', status: 'Prospective', notes: 'Completed tour of Meridian unit 302 and Alder G02.', createdAt: '2026-12-10T14:20:00.000Z', updatedAt: now },
  ];

  const leases: Lease[] = [
    { id: 'lease-01', propertyId: 'prop-meridian', unitId: 'unit-m-101', tenantId: 'ten-01', leaseCode: 'LSE 2026 101', startDate: '2026-04-01', endDate: '2027-03-31', monthlyRent: 2180, securityDeposit: 2180, paymentDay: 1, terms: '12 month residential term. Landlord covers water and courtyard upkeep.', status: 'Active', documentId: 'doc-01', renewalCount: 1, createdAt: '2026-03-14T09:00:00.000Z', updatedAt: now },
    { id: 'lease-02', propertyId: 'prop-meridian', unitId: 'unit-m-102', tenantId: 'ten-02', leaseCode: 'LSE 2026 102', startDate: '2026-02-01', endDate: '2027-01-31', monthlyRent: 2940, securityDeposit: 2940, paymentDay: 1, terms: '12 month residential term including underground bay B4.', status: 'Pending Renewal', documentId: 'doc-02', renewalCount: 1, createdAt: '2026-01-12T09:00:00.000Z', updatedAt: now },
    { id: 'lease-03', propertyId: 'prop-meridian', unitId: 'unit-m-201', tenantId: 'ten-03', leaseCode: 'LSE 2026 201', startDate: '2026-09-01', endDate: '2027-08-31', monthlyRent: 2310, securityDeposit: 2310, paymentDay: 1, terms: '12 month residential term. No subleasing without written consent.', status: 'Active', renewalCount: 2, createdAt: '2026-08-18T09:00:00.000Z', updatedAt: now },
