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
