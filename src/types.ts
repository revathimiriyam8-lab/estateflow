export type PropertyCategory = 'Residential' | 'Commercial' | 'Mixed Use';
export type PropertyStatus = 'Active' | 'Under Renovation' | 'Listed' | 'Archived';

export type UnitStatus = 'Occupied' | 'Vacant' | 'Reserved' | 'Maintenance';

export type LeaseStatus = 'Draft' | 'Active' | 'Pending Renewal' | 'Expired' | 'Terminated';

export type RentStatus = 'Scheduled' | 'Partial' | 'Paid' | 'Overdue';

export type MaintenancePriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type MaintenanceStatus = 'Open' | 'In Progress' | 'Awaiting Parts' | 'Completed' | 'Closed';

export type InspectionType = 'Move In' | 'Move Out' | 'Routine Quarterly' | 'Safety Compliance' | 'Pre Renewal';
export type InspectionStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Follow Up Required';

export type ExpenseCategory =
  | 'Maintenance'
  | 'Utilities'
  | 'Insurance'
  | 'Property Tax'
  | 'Landscaping'
  | 'Management Fee'
  | 'Capital Improvement'
  | 'Cleaning';

export type DocumentCategory =
  | 'Lease Agreement'
  | 'Inspection Report'
  | 'Property Deed'
  | 'Insurance Policy'
  | 'Invoice'
  | 'Compliance Certificate'
  | 'Floor Plan';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Property Manager' | 'Operations Lead';
  company: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Property Manager' | 'Operations Lead';
  company: string;
  phone: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  name: string;
  code: string;
  category: PropertyCategory;
  status: PropertyStatus;
  address: string;
  city: string;
  region: string;
  postalCode: string;
  yearBuilt: number;
  floors: number;
  totalSqFt: number;
  imageUrl: string;
  managerName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Unit {
  id: string;
  propertyId: string;
  building: string;
  floor: number;
  unitNumber: string;
  layout: string;
  bedrooms: number;
  bathrooms: number;
  sizeSqFt: number;
  monthlyRent: number;
  depositAmount: number;
  status: UnitStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tenant {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  emergencyContact: string;
  emergencyPhone: string;
  occupation: string;
  moveInPreference: string;
  status: 'Active' | 'Prospective' | 'Former';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Lease {
  id: string;
  propertyId: string;
  unitId: string;
  tenantId: string;
  leaseCode: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  paymentDay: number;
  terms: string;
  status: LeaseStatus;
  documentId?: string;
  renewalCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RentPaymentEntry {
  id: string;
  amount: number;
  paidDate: string;
  method:
    | 'Simulated Bank Transfer'
    | 'Simulated Check Entry'
    | 'Simulated Cash Log'
    | 'Simulated Card Log';
  reference: string;
  note: string;
}

export interface RentRecord {
  id: string;
  leaseId: string;
  propertyId: string;
  unitId: string;
  tenantId: string;
  periodLabel: string;
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  status: RentStatus;
  isSimulated: true;
  payments: RentPaymentEntry[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceHistoryItem {
