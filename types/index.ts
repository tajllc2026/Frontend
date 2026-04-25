// User and Auth Types
export type UserRole = "ADMIN" | "EMPLOYEE";

export type Permission =
  | "COMPANY_OVERVIEW"
  | "MANAGE_WORKERS"
  | "MANAGE_EMPLOYEES"
  | "MANAGE_PAYMENTS"
  | "MANAGE_COMPANY";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  Permissions: Permission[];
  is_Active: boolean;
  picture?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  message: string;
  statusCode: number;
  success: boolean;
}

// Worker Types
export interface Worker {
  _id: string;
  visaNumber: string;
  name: string;
  fatherName?: string;
  contactNo: string[];
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  visaStampingDate: string;
  biometricDate?: string;
  visaExpiry: string;
  category: "HVAC Systems" | "Electromechanical" | "Plumbing & Sanitary" | "Floor & Wall Tiling" | "Carpentry & Wood Flooring" | "Engraving & Ornamentation" | "False Ceiling & Partitions" | "Sanitary & Pipes Repairing" | "Plaster Works";
  moneyPerHour: number;
  wpsPayment: number;
  dob: string;
  departureDate?: string;
  companyName: string;
  empCode_id?: string;
  dutyHour: number;
  is_Active: boolean;
  parentCompany?: string;
  referBy?: string;
  campNumber?: string;
  Nationaliy?: string;
  a?: string;
  b?: string;
  c?: string;
  d?: string;
  e?: string;
  documents?: string | string[];
  picture?: string;
  dataEnteredBY?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Worker Summary (from /getWorkerSummary endpoint)
export interface WorkerSummary {
  totalWorkers: number;
  active: number;
  inactive: number;
}

// Employee Stats (from /getEmployeeStats endpoint)
export interface EmployeeStats {
  total: number;
  activeEmployee: number;
  totalAdmin: number;
  totalEmployee: number;
}

// Pagination
export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Generic paginated response — the backend wraps each entity under its own key
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

// Entity-specific paginated responses (matching backend key names)
export interface PaginatedWorkerResponse {
  workers: Worker[];
  pagination: PaginationInfo;
}

export interface PaginatedEmployeeResponse {
  employees: Employee[];
  pagination: PaginationInfo;
}

export interface PaginatedCompanyResponse {
  companies: Company[];
  pagination: PaginationInfo;
}

export interface PaginatedCompanyPaymentResponse {
  payments: CompanyPayment[];
  pagination: PaginationInfo;
}

export interface PaginatedWorkerPaymentResponse {
  payments: WorkerPayment[];
  pagination: PaginationInfo;
}

export interface PaginatedExpenditureResponse {
  payments: CompanyExpenditure[];
  pagination: PaginationInfo;
}

export interface WorkerFormData {
  visaNumber: string;
  name: string;
  fatherName?: string;
  contactNo: string[];
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  visaStampingDate: string;
  biometricDate?: string;
  visaExpiry: string;
  category: string;
  moneyPerHour: number;
  wpsPayment: number;
  dob: string;
  departureDate?: string;
  companyName: string;
  empCode_id?: string;
  dutyHour: number;
  is_Active: boolean;
  parentCompany?: string;
  referBy?: string;
  campNumber?: string;
  Nationaliy?: string;
  a?: string;
  b?: string;
  c?: string;
  d?: string;
  e?: string;
  documents?: File[];
}

// Employee Types (Users managed by admin)
export interface Employee {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  Permissions: Permission[];
  is_Active: boolean;
  picture?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeFormData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  Permissions: Permission[];
}

// Company Types
export interface CompanyDocument {
  _id?: string;
  link: string;
  description: string;
  date: string;
}

export interface Company {
  _id: string;
  companyName: string;
  registrationNo: string;
  phone: string;
  email: string;
  address: string;
  contactPerson: string;
  picture?: string;
  documents?: CompanyDocument[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CompanyFormData {
  companyName: string;
  registrationNo: string;
  phone: string;
  email: string;
  address: string;
  contactPerson: string;
  documents?: File[];
}

// Payment Types - Company Payment to Owner Monthly
export interface CompanyPayment {
  _id: string;
  company_id: string | Company;
  companyInfo?: Company;
  dataEnteredBY: string | User;
  amount: number;
  dateofPayment: string;
  paymentProof?: string;
  month: string;
  year: string;
  paymentMode: "Cheque" | "Bank Transfer" | "Cash" | "UPI";
  transactionId: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CompanyPaymentFormData {
  company_id: string;
  amount: number;
  dateofPayment: string;
  month: string;
  year: string;
  paymentMode: string;
  transactionId: string;
  remarks?: string;
  paymentProof?: File;
}

// Worker Payment - Owner Payment to Worker Monthly
export interface WorkerPayment {
  _id: string;
  worker_id: string | Worker;
  workerInfo?: Worker;
  dataEnteredBY: string | User;
  dateofPayment: string;
  transactionId: string;
  month: string;
  year: string;
  totalHours: number;
  hourRateFromCompany: number;
  hourRateToWorker: number;
  paymentProof?: string;
  paymentMode: "Cheque" | "Bank Transfer" | "Cash" | "UPI";
  companyName: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkerPaymentFormData {
  worker_id: string;
  dateofPayment: string;
  transactionId: string;
  month: string;
  year: string;
  totalHours: number;
  hourRateFromCompany: number;
  hourRateToWorker: number;
  companyName: string;
  paymentMode?: string;
  payment_proof?: File;
}

// Company Expenditure
export interface CompanyExpenditure {
  _id: string;
  amount: number;
  purpose: string;
  dateofPayment: string;
  month: string;
  year: string;
  transactionId: string;
  paymentMode?: string;
  paymentProof?: string;
  remarks?: string;
  dataEnteredBY: string | User;
  createdAt?: string;
  updatedAt?: string;
}

export interface CompanyExpenditureFormData {
  amount: number;
  purpose: string;
  dateofPayment: string;
  month: string;
  year: string;
  transactionId: string;
  paymentMode?: string;
  remarks?: string;
}

export interface DashboardStats {
  income: {
    month: string;
    year: string;
    amount: number;
    companyInfo?: {
      companyName: string;
      registrationNo: string;
    };
  }[];
  workerExpenses: {
    month: string;
    year: string;
    companyName: string;
    amount: number;
  }[];
  internalExpenses: {
    month: string;
    year: string;
    purpose: string;
    amount: number;
  }[];
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode?: number;
}

// Worker with Name and ID for dropdowns
export interface WorkerOption {
  _id: string;
  name: string;
  visaNumber: string;
}

// Company Option for dropdowns
export interface CompanyOption {
  _id: string;
  companyName: string;
}
