import apiClient from "./axios";
import type {
  Worker,
  PaginatedWorkerResponse,
  PaginatedEmployeeResponse,
  PaginatedCompanyResponse,
  PaginatedCompanyPaymentResponse,
  PaginatedWorkerPaymentResponse,
  PaginatedExpenditureResponse,
  Employee,
  Company,
  CompanyPayment,
  WorkerPayment,
  CompanyExpenditure,
  CompanyExpenditureFormData,
  DashboardStats,
  LoginCredentials,
  LoginResponse,
  WorkerOption,
  CompanyOption,
} from "@/types";

// Auth API
export const authApi = {
  login: async (credentials: LoginCredentials) => {
    const { data } = await apiClient.post<LoginResponse>(
      "/user/login",
      credentials
    );
    return data;
  },
  logout: async () => {
    const { data } = await apiClient.post("/user/logout");
    return data;
  },
  getCurrentUser: async () => {
    const { data } = await apiClient.get("/user/currentUser");
    return data;
  },
  refreshToken: async () => {
    const { data } = await apiClient.post("/user/refreshAccessToken");
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await apiClient.post("/user/forgotPassword", { email });
    return data;
  },
  resetPassword: async (token: string, newPassword: string) => {
    const { data } = await apiClient.patch(`/user/resetPassword/${token}`, {
      newPassword,
    });
    return data;
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (year?: string): Promise<DashboardStats> => {
    const url = year ? `/company_Overview?year=${year}` : "/company_Overview";
    const { data } = await apiClient.get(url);
    return data.data || data;
  },
};

// Workers API
export const workersApi = {
  getAll: async (page = 1, limit = 15): Promise<PaginatedWorkerResponse> => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("limit", String(limit));
    const url = `/worker/viewAllWorker?${params.toString()}`;
    const { data } = await apiClient.get(url);
    return data.data || data;
  },
  searchByName: async (name: string): Promise<Worker[]> => {
    const params = new URLSearchParams();
    params.append("name", name);
    const { data } = await apiClient.get(`/worker/viewOneWorker?${params.toString()}`);
    return data.data || data;
  },
  searchByPassport: async (passportNumber: string): Promise<Worker[]> => {
    const params = new URLSearchParams();
    params.append("passportNumber", passportNumber);
    const { data } = await apiClient.get(`/worker/viewOneWorker?${params.toString()}`);
    return data.data || data;
  },
  getOne: async (passportNumber?: string, name?: string): Promise<Worker> => {
    const params = new URLSearchParams();
    if (passportNumber) params.append("passportNumber", passportNumber);
    if (name) params.append("name", name);
    const { data } = await apiClient.get(`/worker/viewOneWorker?${params.toString()}`);
    return data.data || data;
  },
  create: async (formData: FormData): Promise<Worker> => {
    const { data } = await apiClient.post("/worker/addNewWorker", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data || data;
  },
  update: async (formData: FormData): Promise<Worker> => {
    const { data } = await apiClient.patch(
      "/worker/updateWorkerdetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  getWorkerSummary: async (): Promise<{ totalWorkers: number; active: number; inactive: number }> => {
    const { data } = await apiClient.get("/worker/getWorkerSummary");
    return data.data || data;
  },
};

// Employees API
export const employeesApi = {
  getAll: async (page = 1, limit = 15): Promise<PaginatedEmployeeResponse> => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("limit", String(limit));
    const { data } = await apiClient.get(`/employee/viewAllEmployee?${params.toString()}`);
    return data.data || data;
  },
  create: async (formData: FormData): Promise<Employee> => {
    const { data } = await apiClient.post(
      "/employee/addNewEmployee",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  update: async (formData: FormData): Promise<Employee> => {
    const { data } = await apiClient.patch(
      "/employee/updateEmployeeDetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  getEmployeeStats: async (): Promise<{ total: number; activeEmployee: number; totalAdmin: number; totalEmployee: number }> => {
    const { data } = await apiClient.get("/employee/getEmployeeStats");
    return data.data || data;
  },
};

// Companies API
export const companiesApi = {
  getAll: async (page = 1, limit = 15): Promise<PaginatedCompanyResponse> => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("limit", String(limit));
    const { data } = await apiClient.get(`/company/viewAllCompany?${params.toString()}`);
    return data.data || data;
  },
  getCompanyStats: async (): Promise<{ totalCompanies: number }> => {
    const { data } = await apiClient.get("/company/viewCompanyStats");
    return data.data || data;
  },
  getById: async (id: string): Promise<Company | null> => {
    // Fetch all companies (no pagination limit) and find by ID
    const { data } = await apiClient.get(`/company/viewAllCompany?page=1&limit=10000`);
    const payload = data.data || data;
    const companies = payload.companies || [];
    return companies.find((c: Company) => c._id === id) || null;
  },
  getAllCompanysWithNameId: async (): Promise<CompanyOption[]> => {
    const { data } = await apiClient.get("/company/viewAllCompanywithName_Id");
    return data.data || data;
  },
  create: async (formData: FormData): Promise<Company> => {
    const { data } = await apiClient.post("/company/addNewCompany", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data || data;
  },
  update: async (formData: FormData): Promise<Company> => {
    const { data } = await apiClient.patch(
      "/company/updateCompanydetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  addDocuments: async (formData: FormData): Promise<Company> => {
    const { data } = await apiClient.post(
      "/company/addCompanyDocuments",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  addDocumentsWithProgress: async (
    formData: FormData,
    onUploadProgress: (progress: number) => void
  ): Promise<Company> => {
    const { data } = await apiClient.post(
      "/company/addCompanyDocuments",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onUploadProgress(percent);
          }
        },
      }
    );
    return data.data || data;
  },
  deleteDocument: async (id: string, fileUrl: string): Promise<void> => {
    await apiClient.patch("/company/deleteAdocument", { id, Fileurl: fileUrl });
  },
};

// Company Payment to Owner Monthly API
export const companyPaymentsApi = {
  getAll: async (
    month?: string,
    year?: string,
    page = 1,
    limit = 15
  ): Promise<PaginatedCompanyPaymentResponse> => {
    const params = new URLSearchParams();
    if (month) params.append("month", month.toLowerCase());
    if (year) params.append("year", year);
    params.append("page", String(page));
    params.append("limit", String(limit));
    const { data } = await apiClient.get(
      `/companyPaymentToOwner_Monthly/viewAllPayment?${params.toString()}`
    );
    return data.data || data;
  },
  create: async (formData: FormData): Promise<CompanyPayment> => {
    const { data } = await apiClient.post(
      "/companyPaymentToOwner_Monthly/addPayment",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  update: async (
    formData: FormData
  ): Promise<CompanyPayment> => {
    const { data } = await apiClient.patch(
      "/companyPaymentToOwner_Monthly/updatePaymentdetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
};

// Worker Payment API (Owner Payment to Worker Monthly)
export const workerPaymentsApi = {
  getAll: async (month?: string, year?: string, passportNumber?: string, page = 1, limit = 15): Promise<PaginatedWorkerPaymentResponse> => {
    const params = new URLSearchParams();
    if (month) params.append("month", month.toLowerCase());
    if (year) params.append("year", year);
    if (passportNumber) params.append("passportNumber", passportNumber);
    params.append("page", String(page));
    params.append("limit", String(limit));
    const { data } = await apiClient.get(
      `/ownerPaymentToWorker_Monthly/viewAllPayment?${params.toString()}`
    );
    return data.data || data;
  },
  create: async (formData: FormData): Promise<WorkerPayment> => {
    const { data } = await apiClient.post(
      "/ownerPaymentToWorker_Monthly/addPayment",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  update: async (
    formData: FormData
  ): Promise<WorkerPayment> => {
    const { data } = await apiClient.patch(
      "/ownerPaymentToWorker_Monthly/updatePaymentdetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
};

// Company Expenditure API
export const expenditureApi = {
  getAll: async (
    year: string,
    month?: string,
    page = 1,
    limit = 15
  ): Promise<PaginatedExpenditureResponse> => {
    const params = new URLSearchParams();
    params.append("year", year);
    if (month) params.append("month", month);
    params.append("page", String(page));
    params.append("limit", String(limit));
    const { data } = await apiClient.get(
      `/companyExpenditure/viewAllPayment?${params.toString()}`
    );
    return data.data || data;
  },
  create: async (
    formData: FormData
  ): Promise<CompanyExpenditure> => {
    const { data } = await apiClient.post(
      "/companyExpenditure/addPayment",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
  update: async (
    formData: FormData
  ): Promise<CompanyExpenditure> => {
    const { data } = await apiClient.patch(
      "/companyExpenditure/updatePaymentdetails",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return data.data || data;
  },
};
