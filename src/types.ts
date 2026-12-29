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
  id: string;
  timestamp: string;
  author: string;
  fromStatus: MaintenanceStatus | 'Created';
  toStatus: MaintenanceStatus;
  note: string;
}

export interface MaintenanceRequest {
  id: string;
  ticketCode: string;
  propertyId: string;
  unitId?: string;
  vendorId?: string;
  title: string;
  description: string;
  category:
    | 'Plumbing'
    | 'Electrical'
    | 'HVAC'
    | 'Appliance'
    | 'Structural'
    | 'Grounds'
    | 'Safety';
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  reportedBy: string;
  estimatedCost: number;
  actualCost: number;
  scheduledDate: string;
  resolvedDate?: string;
  history: MaintenanceHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Inspection {
  id: string;
  inspectionCode: string;
  propertyId: string;
  unitId?: string;
  type: InspectionType;
  inspectorName: string;
  scheduledDate: string;
  completedDate?: string;
  status: InspectionStatus;
  overallCondition: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
  findings: string;
  followUpAction: string;
  followUpDueDate?: string;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  propertyId: string;
  maintenanceRequestId?: string;
  vendorId?: string;
  category: ExpenseCategory;
  title: string;
  description: string;
  amount: number;
  expenseDate: string;
  paymentReference: string;
  recurring: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Vendor {
  id: string;
  companyName: string;
  contactName: string;
  specialty:
    | 'Plumbing'
    | 'Electrical'
    | 'HVAC'
    | 'Landscaping'
    | 'General Contracting'
    | 'Roofing'
    | 'Cleaning'
    | 'Safety Systems';
  email: string;
  phone: string;
  city: string;
  hourlyRate: number;
  preferred: boolean;
  insuranceExpiry: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRecord {
  id: string;
  propertyId: string;
  unitId?: string;
  leaseId?: string;
  inspectionId?: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  storedName?: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  uploadedAt: string;
  notes: string;
}

export interface AppSettings {
  portfolioName: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'CAD';
  fiscalYearStart: string;
  defaultPaymentDay: number;
  lateFeeGraceDays: number;
  propertyCategories: string[];
  maintenanceCategories: string[];
  expenseCategories: string[];
  demoModeBanner: boolean;
  dateFormat: 'MMM D, YYYY' | 'YYYY-MM-DD' | 'DD/MM/YYYY';
  updatedAt: string;
}

export interface BackupMeta {
  fileName: string;
  createdAt: string;
  sizeBytes: number;
}

export interface SearchResult {
  type:
    | 'property'
    | 'unit'
    | 'tenant'
    | 'lease'
    | 'maintenance'
    | 'vendor'
    | 'document'
    | 'expense'
    | 'inspection';
  id: string;
  title: string;
  subtitle: string;
  module: AppModule;
}

export type AppModule =
  | 'dashboard'
  | 'properties'
  | 'units'
  | 'tenants'
  | 'leases'
  | 'rent'
  | 'maintenance'
  | 'inspections'
  | 'expenses'
  | 'vendors'
  | 'documents'
  | 'reports'
  | 'settings';
