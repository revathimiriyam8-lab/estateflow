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
    { id: 'lease-04', propertyId: 'prop-meridian', unitId: 'unit-m-401', tenantId: 'ten-04', leaseCode: 'LSE 2025 401', startDate: '2025-11-15', endDate: '2027-11-14', monthlyRent: 4280, securityDeposit: 4280, paymentDay: 1, terms: '24 month residential penthouse term with pet addendum.', status: 'Active', renewalCount: 0, createdAt: '2025-10-28T09:00:00.000Z', updatedAt: now },
    { id: 'lease-05', propertyId: 'prop-alder', unitId: 'unit-a-g01', tenantId: 'ten-05', leaseCode: 'LSE 2025 G01', startDate: '2025-06-01', endDate: '2028-05-31', monthlyRent: 4650, securityDeposit: 6500, paymentDay: 1, terms: '36 month commercial gallery lease with 3 percent annual escalation.', status: 'Active', documentId: 'doc-03', renewalCount: 0, createdAt: '2025-05-10T09:00:00.000Z', updatedAt: now },
    { id: 'lease-06', propertyId: 'prop-alder', unitId: 'unit-a-201', tenantId: 'ten-06', leaseCode: 'LSE 2026 A201', startDate: '2026-02-01', endDate: '2027-01-31', monthlyRent: 2040, securityDeposit: 2040, paymentDay: 1, terms: '12 month residential flat lease.', status: 'Pending Renewal', renewalCount: 1, createdAt: '2026-01-19T09:00:00.000Z', updatedAt: now },
    { id: 'lease-07', propertyId: 'prop-alder', unitId: 'unit-a-301', tenantId: 'ten-07', leaseCode: 'LSE 2026 A301', startDate: '2026-03-15', endDate: '2027-03-14', monthlyRent: 2890, securityDeposit: 2890, paymentDay: 15, terms: '12 month live work lease permitting quiet studio visits.', status: 'Active', renewalCount: 1, createdAt: '2026-02-27T09:00:00.000Z', updatedAt: now },
    { id: 'lease-08', propertyId: 'prop-cedar', unitId: 'unit-c-t1', tenantId: 'ten-08', leaseCode: 'LSE 2025 T1', startDate: '2025-10-01', endDate: '2027-09-30', monthlyRent: 4850, securityDeposit: 4850, paymentDay: 1, terms: '24 month townhome lease. Landscaping maintenance included quarterly.', status: 'Active', documentId: 'doc-04', renewalCount: 0, createdAt: '2025-09-12T09:00:00.000Z', updatedAt: now },
    { id: 'lease-09', propertyId: 'prop-cedar', unitId: 'unit-c-t2', tenantId: 'ten-09', leaseCode: 'LSE 2026 T2', startDate: '2026-05-01', endDate: '2027-04-30', monthlyRent: 4920, securityDeposit: 4920, paymentDay: 1, terms: '12 month townhome lease.', status: 'Active', renewalCount: 0, createdAt: '2026-04-14T09:00:00.000Z', updatedAt: now },
    { id: 'lease-10', propertyId: 'prop-harbor', unitId: 'unit-h-s1', tenantId: 'ten-10', leaseCode: 'LSE 2025 S1', startDate: '2025-03-01', endDate: '2028-02-29', monthlyRent: 3820, securityDeposit: 5200, paymentDay: 1, terms: '36 month modified gross commercial office lease.', status: 'Active', renewalCount: 0, createdAt: '2025-02-11T09:00:00.000Z', updatedAt: now },
  ];

  const rentRecords: RentRecord[] = [
    { id: 'rent-o01', leaseId: 'lease-01', propertyId: 'prop-meridian', unitId: 'unit-m-101', tenantId: 'ten-01', periodLabel: 'October 2026', dueDate: '2026-10-01', amountDue: 2180, amountPaid: 2180, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-o01', amount: 2180, paidDate: '2026-10-01', method: 'Simulated Bank Transfer', reference: 'SIM OCT 101', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-09-25T09:00:00.000Z', updatedAt: '2026-10-01T11:00:00.000Z' },
    { id: 'rent-o05', leaseId: 'lease-05', propertyId: 'prop-alder', unitId: 'unit-a-g01', tenantId: 'ten-05', periodLabel: 'October 2026', dueDate: '2026-10-01', amountDue: 4650, amountPaid: 4650, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-o05', amount: 4650, paidDate: '2026-10-01', method: 'Simulated Bank Transfer', reference: 'SIM OCT G01', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-09-25T09:00:00.000Z', updatedAt: '2026-10-01T11:00:00.000Z' },
    { id: 'rent-o08', leaseId: 'lease-08', propertyId: 'prop-cedar', unitId: 'unit-c-t1', tenantId: 'ten-08', periodLabel: 'October 2026', dueDate: '2026-10-01', amountDue: 4850, amountPaid: 4850, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-o08', amount: 4850, paidDate: '2026-10-02', method: 'Simulated Bank Transfer', reference: 'SIM OCT T1', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-09-25T09:00:00.000Z', updatedAt: '2026-10-02T11:00:00.000Z' },

    { id: 'rent-n01', leaseId: 'lease-01', propertyId: 'prop-meridian', unitId: 'unit-m-101', tenantId: 'ten-01', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 2180, amountPaid: 2180, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n01', amount: 2180, paidDate: '2026-10-30', method: 'Simulated Bank Transfer', reference: 'SIM NOV 101', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-10-30T11:00:00.000Z' },
    { id: 'rent-n02', leaseId: 'lease-02', propertyId: 'prop-meridian', unitId: 'unit-m-102', tenantId: 'ten-02', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 2940, amountPaid: 2940, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n02', amount: 2940, paidDate: '2026-11-01', method: 'Simulated Bank Transfer', reference: 'SIM NOV 102', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-11-01T11:00:00.000Z' },
    { id: 'rent-n03', leaseId: 'lease-03', propertyId: 'prop-meridian', unitId: 'unit-m-201', tenantId: 'ten-03', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 2310, amountPaid: 2310, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n03', amount: 2310, paidDate: '2026-11-02', method: 'Simulated Check Entry', reference: 'SIM CHK 842', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-11-02T11:00:00.000Z' },
    { id: 'rent-n04', leaseId: 'lease-04', propertyId: 'prop-meridian', unitId: 'unit-m-401', tenantId: 'ten-04', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 4280, amountPaid: 4280, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n04', amount: 4280, paidDate: '2026-11-01', method: 'Simulated Bank Transfer', reference: 'SIM NOV 401', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-11-01T11:00:00.000Z' },
    { id: 'rent-n05', leaseId: 'lease-05', propertyId: 'prop-alder', unitId: 'unit-a-g01', tenantId: 'ten-05', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 4650, amountPaid: 4650, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n05', amount: 4650, paidDate: '2026-10-31', method: 'Simulated Bank Transfer', reference: 'SIM NOV G01', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-10-31T11:00:00.000Z' },
    { id: 'rent-n08', leaseId: 'lease-08', propertyId: 'prop-cedar', unitId: 'unit-c-t1', tenantId: 'ten-08', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 4850, amountPaid: 4850, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n08', amount: 4850, paidDate: '2026-11-01', method: 'Simulated Bank Transfer', reference: 'SIM NOV T1', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-11-01T11:00:00.000Z' },
    { id: 'rent-n09', leaseId: 'lease-09', propertyId: 'prop-cedar', unitId: 'unit-c-t2', tenantId: 'ten-09', periodLabel: 'November 2026', dueDate: '2026-11-01', amountDue: 4920, amountPaid: 4920, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-n09', amount: 4920, paidDate: '2026-11-03', method: 'Simulated Bank Transfer', reference: 'SIM NOV T2', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-10-25T09:00:00.000Z', updatedAt: '2026-11-03T11:00:00.000Z' },

    { id: 'rent-d01', leaseId: 'lease-01', propertyId: 'prop-meridian', unitId: 'unit-m-101', tenantId: 'ten-01', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 2180, amountPaid: 2180, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d01', amount: 2180, paidDate: '2026-12-01', method: 'Simulated Bank Transfer', reference: 'SIM DEC 101', note: 'Recorded on due date' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-01T09:00:00.000Z' },
    { id: 'rent-d02', leaseId: 'lease-02', propertyId: 'prop-meridian', unitId: 'unit-m-102', tenantId: 'ten-02', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 2940, amountPaid: 2940, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d02', amount: 2940, paidDate: '2026-12-02', method: 'Simulated Bank Transfer', reference: 'SIM DEC 102', note: 'Recorded' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-02T09:00:00.000Z' },
    { id: 'rent-d03', leaseId: 'lease-03', propertyId: 'prop-meridian', unitId: 'unit-m-201', tenantId: 'ten-03', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 2310, amountPaid: 1200, status: 'Partial', isSimulated: true, payments: [{ id: 'pay-d03', amount: 1200, paidDate: '2026-12-04', method: 'Simulated Check Entry', reference: 'SIM CHK 915', note: 'Remaining balance expected January 2' }], notes: 'Split installment agreed in writing.', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-04T15:30:00.000Z' },
    { id: 'rent-d04', leaseId: 'lease-04', propertyId: 'prop-meridian', unitId: 'unit-m-401', tenantId: 'ten-04', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 4280, amountPaid: 4280, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d04', amount: 4280, paidDate: '2026-12-01', method: 'Simulated Bank Transfer', reference: 'SIM DEC 401', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-01T12:00:00.000Z' },
    { id: 'rent-d05', leaseId: 'lease-05', propertyId: 'prop-alder', unitId: 'unit-a-g01', tenantId: 'ten-05', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 4650, amountPaid: 4650, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d05', amount: 4650, paidDate: '2026-11-30', method: 'Simulated Bank Transfer', reference: 'SIM DEC G01', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-11-30T14:00:00.000Z' },
    { id: 'rent-d06', leaseId: 'lease-06', propertyId: 'prop-alder', unitId: 'unit-a-201', tenantId: 'ten-06', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 2040, amountPaid: 2040, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d06', amount: 2040, paidDate: '2026-12-01', method: 'Simulated Bank Transfer', reference: 'SIM DEC A201', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-01T08:40:00.000Z' },
    { id: 'rent-d07', leaseId: 'lease-07', propertyId: 'prop-alder', unitId: 'unit-a-301', tenantId: 'ten-07', periodLabel: 'December 2026', dueDate: '2026-12-15', amountDue: 2890, amountPaid: 0, status: 'Overdue', isSimulated: true, payments: [], notes: 'Friendly reminder sent December 19.', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-19T10:15:00.000Z' },
    { id: 'rent-d08', leaseId: 'lease-08', propertyId: 'prop-cedar', unitId: 'unit-c-t1', tenantId: 'ten-08', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 4850, amountPaid: 4850, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d08', amount: 4850, paidDate: '2026-12-02', method: 'Simulated Bank Transfer', reference: 'SIM DEC T1', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-02T10:00:00.000Z' },
    { id: 'rent-d09', leaseId: 'lease-09', propertyId: 'prop-cedar', unitId: 'unit-c-t2', tenantId: 'ten-09', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 4920, amountPaid: 4920, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d09', amount: 4920, paidDate: '2026-12-01', method: 'Simulated Bank Transfer', reference: 'SIM DEC T2', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' },
    { id: 'rent-d10', leaseId: 'lease-10', propertyId: 'prop-harbor', unitId: 'unit-h-s1', tenantId: 'ten-10', periodLabel: 'December 2026', dueDate: '2026-12-01', amountDue: 3820, amountPaid: 3820, status: 'Paid', isSimulated: true, payments: [{ id: 'pay-d10', amount: 3820, paidDate: '2026-12-01', method: 'Simulated Bank Transfer', reference: 'SIM DEC S1', note: 'Demonstration ledger entry' }], notes: '', createdAt: '2026-11-25T09:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' },

    { id: 'rent-j01', leaseId: 'lease-01', propertyId: 'prop-meridian', unitId: 'unit-m-101', tenantId: 'ten-01', periodLabel: 'January 2027', dueDate: '2027-01-01', amountDue: 2180, amountPaid: 0, status: 'Scheduled', isSimulated: true, payments: [], notes: '', createdAt: now, updatedAt: now },
    { id: 'rent-j02', leaseId: 'lease-02', propertyId: 'prop-meridian', unitId: 'unit-m-102', tenantId: 'ten-02', periodLabel: 'January 2027', dueDate: '2027-01-01', amountDue: 2940, amountPaid: 0, status: 'Scheduled', isSimulated: true, payments: [], notes: '', createdAt: now, updatedAt: now },
    { id: 'rent-j05', leaseId: 'lease-05', propertyId: 'prop-alder', unitId: 'unit-a-g01', tenantId: 'ten-05', periodLabel: 'January 2027', dueDate: '2027-01-01', amountDue: 4650, amountPaid: 0, status: 'Scheduled', isSimulated: true, payments: [], notes: '', createdAt: now, updatedAt: now },
  ];

  const vendors: Vendor[] = [
    { id: 'ven-01', companyName: 'Willamette Climate Systems', contactName: 'Grant Miller', specialty: 'HVAC', email: 'dispatch@willametteclimate.example.com', phone: '503 555 0214', city: 'Portland', hourlyRate: 138, preferred: true, insuranceExpiry: '2027-09-30', notes: 'Primary heat pump and duct balancing contractor.', createdAt: '2024-04-12T09:00:00.000Z', updatedAt: now },
    { id: 'ven-02', companyName: 'Pacific Brass Plumbing', contactName: 'Tanya Brooks', specialty: 'Plumbing', email: 'service@pacificbrass.example.com', phone: '206 555 0248', city: 'Seattle', hourlyRate: 125, preferred: true, insuranceExpiry: '2027-06-15', notes: 'Reliable emergency response within 2 hours.', createdAt: '2024-05-20T09:00:00.000Z', updatedAt: now },
    { id: 'ven-03', companyName: 'Northside Electrical Co', contactName: 'Hector Ruiz', specialty: 'Electrical', email: 'hector@northsideelec.example.com', phone: '503 555 0291', city: 'Portland', hourlyRate: 142, preferred: true, insuranceExpiry: '2027-11-01', notes: 'Handles EV chargers, lighting relays, and panels.', createdAt: '2024-07-08T09:00:00.000Z', updatedAt: now },
    { id: 'ven-04', companyName: 'Olive & Stone Grounds', contactName: 'Leah Mercer', specialty: 'Landscaping', email: 'care@oliveandstone.example.com', phone: '415 555 0233', city: 'Marin', hourlyRate: 92, preferred: true, insuranceExpiry: '2027-08-20', notes: 'Monthly courtyard pruning and drip irrigation checks.', createdAt: '2024-09-04T09:00:00.000Z', updatedAt: now },
    { id: 'ven-05', companyName: 'Cascade Architectural Glass', contactName: 'Victor Sato', specialty: 'General Contracting', email: 'quotes@cascadeglass.example.com', phone: '206 555 0276', city: 'Tacoma', hourlyRate: 118, preferred: false, insuranceExpiry: '2027-04-30', notes: 'Steel frame glazing and custom seal replacements.', createdAt: '2025-01-22T09:00:00.000Z', updatedAt: now },
    { id: 'ven-06', companyName: 'Sentinel Fire & Safety', contactName: 'Rebecca Cho', specialty: 'Safety Systems', email: 'inspections@sentinelfire.example.com', phone: '206 555 0209', city: 'Seattle', hourlyRate: 130, preferred: true, insuranceExpiry: '2027-12-31', notes: 'Annual sprinkler and alarm compliance testing.', createdAt: '2024-06-03T09:00:00.000Z', updatedAt: now },
  ];

  const maintenance: MaintenanceRequest[] = [
    {
      id: 'mnt-01',
      ticketCode: 'MNT 2041',
      propertyId: 'prop-harbor',
      unitId: 'unit-h-s2',
      vendorId: 'ven-01',
      title: 'HVAC duct balancing in atelier ceiling',
      description: 'Airflow reads low at the north glazing wall. Balance dampers and verify thermostat calibration prior to tenant handover.',
      category: 'HVAC',
      priority: 'High',
      status: 'In Progress',
      reportedBy: 'David Okafor',
      estimatedCost: 1480,
      actualCost: 920,
      scheduledDate: '2026-12-28',
      history: [
        { id: 'mh-01', timestamp: '2026-12-18T10:12:00.000Z', author: 'David Okafor', fromStatus: 'Created', toStatus: 'Open', note: 'Logged during renovation walkthrough.' },
        { id: 'mh-02', timestamp: '2026-12-22T14:40:00.000Z', author: 'Grant Miller', fromStatus: 'Open', toStatus: 'In Progress', note: 'Damper access panel opened and balancing started.' },
      ],
      createdAt: '2026-12-18T10:12:00.000Z',
      updatedAt: '2026-12-22T14:40:00.000Z',
    },
    {
      id: 'mnt-02',
      ticketCode: 'MNT 2042',
      propertyId: 'prop-meridian',
      unitId: 'unit-m-102',
      vendorId: 'ven-02',
      title: 'Kitchen mixer valve minor drip',
      description: 'Slow drip from cartridge beneath sink when hot line runs. Replace ceramic disc cartridge and inspect braided supply line.',
      category: 'Plumbing',
      priority: 'Medium',
      status: 'Open',
      reportedBy: 'Samuel Boateng',
      estimatedCost: 245,
      actualCost: 0,
      scheduledDate: '2026-12-29',
      history: [
        { id: 'mh-03', timestamp: '2026-12-24T08:50:00.000Z', author: 'Samuel Boateng', fromStatus: 'Created', toStatus: 'Open', note: 'Submitted with tenant note.' },
      ],
      createdAt: '2026-12-24T08:50:00.000Z',
      updatedAt: '2026-12-24T08:50:00.000Z',
    },
    {
      id: 'mnt-03',
      ticketCode: 'MNT 2043',
      propertyId: 'prop-alder',
      unitId: 'unit-a-g01',
      vendorId: 'ven-05',
      title: 'Copper door pivot adjustment',
      description: 'Streetfront gallery entry door drags softly on the lower brass threshold during cold mornings.',
      category: 'Structural',
      priority: 'Medium',
      status: 'Awaiting Parts',
      reportedBy: 'Ruthie Chen',
      estimatedCost: 410,
      actualCost: 165,
      scheduledDate: '2027-01-04',
      history: [
        { id: 'mh-04', timestamp: '2026-12-12T11:20:00.000Z', author: 'Ruthie Chen', fromStatus: 'Created', toStatus: 'Open', note: 'Reported subtle drag on storefront door.' },
        { id: 'mh-05', timestamp: '2026-12-16T09:15:00.000Z', author: 'Victor Sato', fromStatus: 'Open', toStatus: 'Awaiting Parts', note: 'Ordered bronze shim set from distributor.' },
      ],
      createdAt: '2026-12-12T11:20:00.000Z',
      updatedAt: '2026-12-16T09:15:00.000Z',
    },
    {
      id: 'mnt-04',
      ticketCode: 'MNT 2044',
      propertyId: 'prop-cedar',
      unitId: 'unit-c-t3',
      vendorId: 'ven-05',
      title: 'Upper terrace window perimeter reseal',
      description: 'Preventive silicone reseal around east corner slider before new tenant move in.',
      category: 'Structural',
      priority: 'Low',
      status: 'Open',
      reportedBy: 'Claire Takahashi',
      estimatedCost: 340,
      actualCost: 0,
      scheduledDate: '2027-01-06',
      history: [
        { id: 'mh-06', timestamp: '2026-12-20T13:05:00.000Z', author: 'Claire Takahashi', fromStatus: 'Created', toStatus: 'Open', note: 'Flagged during routine turnover checklist.' },
      ],
      createdAt: '2026-12-20T13:05:00.000Z',
      updatedAt: '2026-12-20T13:05:00.000Z',
    },
    {
      id: 'mnt-05',
      ticketCode: 'MNT 2045',
      propertyId: 'prop-meridian',
      vendorId: 'ven-03',
      title: 'Courtyard bollard timer recalibration',
      description: 'Pathway bollards turn on 45 minutes after sunset. Adjust astronomical timer for winter dusk.',
      category: 'Electrical',
      priority: 'Urgent',
      status: 'In Progress',
      reportedBy: 'Hannah Gallagher',
      estimatedCost: 290,
      actualCost: 140,
      scheduledDate: '2026-12-27',
      history: [
        { id: 'mh-07', timestamp: '2026-12-26T17:45:00.000Z', author: 'Hannah Gallagher', fromStatus: 'Created', toStatus: 'Open', note: 'Safety request for evening foot traffic.' },
        { id: 'mh-08', timestamp: '2026-12-27T08:30:00.000Z', author: 'Hector Ruiz', fromStatus: 'Open', toStatus: 'In Progress', note: 'Replacing backup battery in relay box.' },
