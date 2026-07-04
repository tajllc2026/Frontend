"use client";

import { toast } from "sonner";

import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { TablePagination } from "@/components/ui/table-pagination";
import { extractArray, extractPagination } from "@/lib/pagination-helpers";
import {
  DollarSign,
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Edit2,
  Trash2,
  Building2,
  Users,
  Receipt,
  Calendar,
  CreditCard,
  Banknote,
  FileText,
  ChevronDown,
  X,
  Check,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/providers/auth-provider";
import { canEdit, hasPermission } from "@/lib/rbac";
import { companyPaymentsApi, workerPaymentsApi, expenditureApi, workersApi, companiesApi } from "@/lib/api";
import type {
  CompanyPayment as CompanyPaymentToOwner,
  WorkerPayment as OwnerPaymentToWorker,
  CompanyExpenditure,
  Worker,
  CompanyOption,
  PaginatedCompanyPaymentResponse,
  PaginatedWorkerPaymentResponse,
  PaginatedExpenditureResponse,
  PaginatedWorkerResponse,
} from "@/types";

type PaymentMode = "Cheque" | "Bank Transfer" | "Cash" | "UPI";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEARS = Array.from({ length: new Date().getFullYear() - 2024 + 1 }, (_, i) => (new Date().getFullYear() - i).toString());

export default function PaymentsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("company-payments");

  // Per-section filter state
  const [companyMonthFilter, setCompanyMonthFilter] = useState<string>("all");
  const [companyYearFilter, setCompanyYearFilter] = useState<string>(new Date().getFullYear().toString());
  const [companySearch, setCompanySearch] = useState("");

  const [workerMonthFilter, setWorkerMonthFilter] = useState<string>("all");
  const [workerYearFilter, setWorkerYearFilter] = useState<string>(new Date().getFullYear().toString());
  const [workerPassportSearch, setWorkerPassportSearch] = useState("");
  const [workerSearchType, setWorkerSearchType] = useState<"passport" | "company">("passport");

  const [expMonthFilter, setExpMonthFilter] = useState<string>("all");
  const [expYearFilter, setExpYearFilter] = useState<string>(new Date().getFullYear().toString());
  const [expSearch, setExpSearch] = useState("");

  // Server-side pagination state for all 3 tables
  const [companyPayPage, setCompanyPayPage] = useState(1);
  const [companyPayPageSize, setCompanyPayPageSize] = useState(15);
  const [workerPayPage, setWorkerPayPage] = useState(1);
  const [workerPayPageSize, setWorkerPayPageSize] = useState(15);
  const [expPage, setExpPage] = useState(1);
  const [expPageSize, setExpPageSize] = useState(15);

  // Company Payments State
  const [showCompanyPaymentDialog, setShowCompanyPaymentDialog] =
    useState(false);
  const [editingCompanyPayment, setEditingCompanyPayment] =
    useState<CompanyPaymentToOwner | null>(null);
  const [viewingCompanyPayment, setViewingCompanyPayment] =
    useState<CompanyPaymentToOwner | null>(null);

  // Worker Payments State
  const [showWorkerPaymentDialog, setShowWorkerPaymentDialog] = useState(false);
  const [editingWorkerPayment, setEditingWorkerPayment] =
    useState<OwnerPaymentToWorker | null>(null);
  const [viewingWorkerPayment, setViewingWorkerPayment] =
    useState<OwnerPaymentToWorker | null>(null);

  // Expenditure State
  const [showExpenditureDialog, setShowExpenditureDialog] = useState(false);
  const [editingExpenditure, setEditingExpenditure] =
    useState<CompanyExpenditure | null>(null);
  const [viewingExpenditure, setViewingExpenditure] =
    useState<CompanyExpenditure | null>(null);

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    type: string;
    id: string;
  }>({ open: false, type: "", id: "" });

  const canUserEdit = user ? canEdit(user) : false;
  const hasPaymentPermission = user
    ? hasPermission(user, "MANAGE_PAYMENTS")
    : false;

  // Queries — each uses its own filters + server-side pagination
  const { data: companyPaymentsResponse, isLoading: loadingCompanyPayments, isFetching: fetchingCompanyPayments } =
    useQuery<PaginatedCompanyPaymentResponse>({
      queryKey: ["companyPayments", companyMonthFilter, companyYearFilter, companyPayPage, companyPayPageSize],
      queryFn: () =>
        companyPaymentsApi.getAll(
          companyMonthFilter !== "all" ? companyMonthFilter : undefined,
          companyYearFilter,
          companyPayPage,
          companyPayPageSize,
        ),
      placeholderData: (prev) => prev,
    });

  // Normalise company payments
  const companyPayments: CompanyPaymentToOwner[] = extractArray<CompanyPaymentToOwner>(companyPaymentsResponse);
  const companyPayPagination = extractPagination(companyPaymentsResponse);

  const { data: workerPaymentsResponse, isLoading: loadingWorkerPayments, isFetching: fetchingWorkerPayments } =
    useQuery<PaginatedWorkerPaymentResponse>({
      queryKey: ["workerPayments", workerMonthFilter, workerYearFilter, workerPassportSearch, workerSearchType, workerPayPage, workerPayPageSize],
      queryFn: () =>
        workerPaymentsApi.getAll(
          workerMonthFilter !== "all" ? workerMonthFilter : undefined,
          workerYearFilter,
          workerSearchType === "passport" ? (workerPassportSearch.trim() || undefined) : undefined,
          workerPayPage,
          workerPayPageSize,
          workerSearchType === "company" ? (workerPassportSearch.trim() || undefined) : undefined,
        ),
      placeholderData: (prev) => prev,
    });

  // Normalise worker payments
  const workerPayments: OwnerPaymentToWorker[] = extractArray<OwnerPaymentToWorker>(workerPaymentsResponse);
  const workerPayPagination = extractPagination(workerPaymentsResponse);

  const { data: expendituresResponse, isLoading: loadingExpenditures, isFetching: fetchingExpenditures } = useQuery<PaginatedExpenditureResponse>({
    queryKey: ["expenditures", expMonthFilter, expYearFilter, expPage, expPageSize],
    queryFn: () =>
      expenditureApi.getAll(
        expYearFilter,
        expMonthFilter !== "all" ? expMonthFilter : undefined,
        expPage,
        expPageSize,
      ),
    placeholderData: (prev) => prev,
  });

  // Normalise expenditures
  const expenditures: CompanyExpenditure[] = extractArray<CompanyExpenditure>(expendituresResponse);
  const expPagination = extractPagination(expendituresResponse);

  // Frontend filtering for company payments
  const filteredCompanyPayments = useMemo(() => {
    if (!companySearch.trim()) return companyPayments;
    const q = companySearch.toLowerCase();
    return companyPayments.filter((p) =>
      (p.companyInfo?.companyName || "").toLowerCase().includes(q) ||
      (p.transactionId || "").toLowerCase().includes(q) ||
      (p.remarks || "").toLowerCase().includes(q)
    );
  }, [companyPayments, companySearch]);

  // Frontend filtering for expenditures
  const filteredExpenditures = useMemo(() => {
    if (!expSearch.trim()) return expenditures;
    const q = expSearch.toLowerCase();
    return expenditures.filter((e) =>
      (e.purpose || "").toLowerCase().includes(q) ||
      (e.transactionId || "").toLowerCase().includes(q) ||
      (e.remarks || "").toLowerCase().includes(q)
    );
  }, [expenditures, expSearch]);

  // Pagination totals
  const companyPayTotalItems = companyPayPagination ? companyPayPagination.totalRecords : filteredCompanyPayments.length;
  const workerPayTotalItems = workerPayPagination ? workerPayPagination.totalRecords : workerPayments.length;
  const expTotalItems = expPagination ? expPagination.totalRecords : filteredExpenditures.length;

  // Reset pages when filters change
  useEffect(() => {
    setCompanyPayPage(1);
  }, [companyMonthFilter, companyYearFilter, companySearch]);

  useEffect(() => {
    setWorkerPayPage(1);
  }, [workerMonthFilter, workerYearFilter, workerPassportSearch, workerSearchType]);

  useEffect(() => {
    setExpPage(1);
  }, [expMonthFilter, expYearFilter, expSearch]);

  const { data: workersResponse } = useQuery<PaginatedWorkerResponse>({
    queryKey: ["workers"],
    queryFn: () => workersApi.getAll(1, 10000),
  });
  const workers: Worker[] = extractArray<Worker>(workersResponse);

  const { data: companiesResponse } = useQuery<CompanyOption[]>({
    queryKey: ["companies"],
    queryFn: () => companiesApi.getAllCompanysWithNameId(),
  });
  const companies: CompanyOption[] = extractArray<CompanyOption>(companiesResponse);

  // Mutations
  const createCompanyPaymentMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value instanceof File) {
          formData.append(key, value);
        } else if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      return companyPaymentsApi.create(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyPayments"] });
      setShowCompanyPaymentDialog(false);
      toast.success("Company payment added successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add company payment.");
    },
  });

  const updateCompanyPaymentMutation = useMutation({
    mutationFn: (formData: FormData) => companyPaymentsApi.update(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyPayments"] });
      setShowCompanyPaymentDialog(false);
      setEditingCompanyPayment(null);
      toast.success("Company payment updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update company payment.");
    },
  });

  const deleteCompanyPaymentMutation = useMutation({
    mutationFn: (_id: string) => {
      const formData = new FormData();
      formData.append("_id", _id);
      return companyPaymentsApi.update(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companyPayments"] });
      setDeleteDialog({ open: false, type: "", id: "" });
    },
  });

  const createWorkerPaymentMutation = useMutation({
    mutationFn: (formData: FormData) => workerPaymentsApi.create(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workerPayments"] });
      setShowWorkerPaymentDialog(false);
      toast.success("Worker payment added successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add worker payment.");
    },
  });

  const updateWorkerPaymentMutation = useMutation({
    mutationFn: (formData: FormData) => workerPaymentsApi.update(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workerPayments"] });
      setShowWorkerPaymentDialog(false);
      setEditingWorkerPayment(null);
      toast.success("Worker payment updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update worker payment.");
    },
  });

  const deleteWorkerPaymentMutation = useMutation({
    mutationFn: (_id: string) => {
      const formData = new FormData();
      formData.append("_id", _id);
      return workerPaymentsApi.update(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workerPayments"] });
      setDeleteDialog({ open: false, type: "", id: "" });
    },
  });

  const createExpenditureMutation = useMutation({
    mutationFn: (data: { fields: Record<string, string>; file?: File }) => {
      const formData = new FormData();
      Object.entries(data.fields).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (data.file) formData.append("paymentProof", data.file);
      return expenditureApi.create(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenditures"] });
      setShowExpenditureDialog(false);
      toast.success("Expenditure added successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add expenditure.");
    },
  });

  const updateExpenditureMutation = useMutation({
    mutationFn: (data: { fields: Record<string, string>; file?: File; oldFileUrl?: string }) => {
      const formData = new FormData();
      Object.entries(data.fields).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (data.file) {
        formData.append("document", data.file);
        if (data.oldFileUrl) formData.append("paymentProof", data.oldFileUrl);
      }
      return expenditureApi.update(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenditures"] });
      setShowExpenditureDialog(false);
      setEditingExpenditure(null);
      toast.success("Expenditure updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update expenditure.");
    },
  });

  const deleteExpenditureMutation = useMutation({
    mutationFn: (_id: string) => {
      const formData = new FormData();
      formData.append("_id", _id);
      return expenditureApi.update(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenditures"] });
      setDeleteDialog({ open: false, type: "", id: "" });
    },
  });

  const handleDelete = () => {
    if (deleteDialog.type === "company") {
      deleteCompanyPaymentMutation.mutate(deleteDialog.id);
    } else if (deleteDialog.type === "worker") {
      deleteWorkerPaymentMutation.mutate(deleteDialog.id);
    } else if (deleteDialog.type === "expenditure") {
      deleteExpenditureMutation.mutate(deleteDialog.id);
    }
  };

  // Calculate totals
  const totalCompanyPayments = (companyPayments || []).reduce(
    (sum, p) => sum + (p.amount || 0),
    0
  );
  const totalWorkerPayments = (workerPayments || []).reduce(
    (sum, p) => sum + (p.hourRateToWorker || 0) * (p.totalHours || 0),
    0
  );
  const totalExpenditures = (expenditures || []).reduce(
    (sum, e) => sum + (e.amount || 0),
    0
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
      minimumFractionDigits: 2, // Standard look for normal numbers (e.g., 10.50)
      maximumFractionDigits: 4, // Prevents rounding for high-precision inputs up to 4 decimals
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Payment Management
          </h1>
          <p className="text-muted-foreground">
            Manage all company payments, worker payments, and expenditures
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      {/* <div className="grid gap-4 md:grid-cols-3 hidden bg-red-500">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-l-4 border-l-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Company Payments
              </CardTitle>
              <Building2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(totalCompanyPayments)}
              </div>
              <p className="text-xs text-muted-foreground">
                {companyPayments.length} payments recorded
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Worker Payments
              </CardTitle>
              <Users className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(totalWorkerPayments)}
              </div>
              <p className="text-xs text-muted-foreground">
                {workerPayments.length} payments made
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Expenditures
              </CardTitle>
              <Receipt className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(totalExpenditures)}
              </div>
              <p className="text-xs text-muted-foreground">
                {expenditures.length} expenses recorded
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div> */}


      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 h-12 rounded-lg p-1">
          <TabsTrigger value="company-payments" className="gap-2 h-10 text-sm">
            <Building2 className="h-8 w-8" />
            <span className="hidden sm:inline">Company Payments</span>
            <span className="sm:hidden">Company</span>
          </TabsTrigger>
          <TabsTrigger value="worker-payments" className="gap-2 h-10 text-sm">
            <Users className="h-8 w-8" />
            <span className="hidden sm:inline">Worker Payments</span>
            <span className="sm:hidden">Workers</span>
          </TabsTrigger>
          <TabsTrigger value="expenditures" className="gap-2 h-10 text-sm">
            <Receipt className="h-8 w-8" />
            <span className="hidden sm:inline">Expenditures</span>
            <span className="sm:hidden">Expenses</span>
          </TabsTrigger>
        </TabsList>

        {/* Company Payments Tab */}
        <TabsContent value="company-payments" className="space-y-4">
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Company Payments to Owner (Monthly)
              </h3>
              {hasPaymentPermission && (
                <Button
                  onClick={() => {
                    setEditingCompanyPayment(null);
                    setShowCompanyPaymentDialog(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Company Payment
                </Button>
              )}
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by company, transaction ID..."
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={companyMonthFilter} onValueChange={setCompanyMonthFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Calendar className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {MONTHS.map((month) => (
                      <SelectItem key={month} value={month}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={companyYearFilter} onValueChange={setCompanyYearFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {loadingCompanyPayments && companyPayments.length === 0 ? (
                <div className="p-0">
                  <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-24" />
                    <div className="skeleton-bar h-3 w-24" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-16 ml-auto" />
                  </div>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                      <div className="skeleton-bar h-3 w-24" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-5 w-16" style={{ borderRadius: 999, animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-24" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="flex gap-1 ml-auto">
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Month/Year</TableHead>
                      <TableHead>Payment Mode</TableHead>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {filteredCompanyPayments.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="text-center py-12 text-muted-foreground"
                          >
                            No company payments found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredCompanyPayments.map((payment, index) => (
                          <motion.tr
                            key={payment._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="border-b"
                          >
                            <TableCell className="font-medium">
                              {payment.companyInfo?.companyName || "N/A"}
                            </TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {formatCurrency(payment.amount || 0)}
                            </TableCell>
                            <TableCell>
                              {payment.month} {payment.year}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  payment.paymentMode === "Cash"
                                    ? "secondary"
                                    : "outline"
                                }
                              >
                                {payment.paymentMode}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {payment.transactionId || "N/A"}
                            </TableCell>
                            <TableCell>
                              {formatDate(payment.dateofPayment)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    setViewingCompanyPayment(payment)
                                  }
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {canUserEdit && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setEditingCompanyPayment(payment);
                                        setShowCompanyPaymentDialog(true);
                                      }}
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </Button>
                             
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
              <TablePagination
                currentPage={companyPayPage}
                totalItems={companyPayTotalItems}
                pageSize={companyPayPageSize}
                onPageChange={(page) => setCompanyPayPage(page)}
                onPageSizeChange={(size) => { setCompanyPayPageSize(size); setCompanyPayPage(1); }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Worker Payments Tab */}
        <TabsContent value="worker-payments" className="space-y-4">
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Owner Payments to Workers (Monthly)
              </h3>
              {hasPaymentPermission && (
                <Button
                  onClick={() => {
                    setEditingWorkerPayment(null);
                    setShowWorkerPaymentDialog(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Worker Payment
                </Button>
              )}
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="flex flex-1 gap-2">
                <Select
                  value={workerSearchType}
                  onValueChange={(v: "passport" | "company") => {
                    setWorkerSearchType(v);
                    setWorkerPassportSearch("");
                  }}
                >
                  <SelectTrigger className="w-[170px] shrink-0">
                    <Search className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passport">Passport Number</SelectItem>
                    <SelectItem value="company">Company Name</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={workerSearchType === "passport" ? "Search by Passport Number..." : "Search by Company Name..."}
                    value={workerPassportSearch}
                    onChange={(e) => setWorkerPassportSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={workerMonthFilter} onValueChange={setWorkerMonthFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Calendar className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {MONTHS.map((month) => (
                      <SelectItem key={month} value={month}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={workerYearFilter} onValueChange={setWorkerYearFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {loadingWorkerPayments && workerPayments.length === 0 ? (
                <div className="p-0">
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50">
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-12" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-16 ml-auto" />
                  </div>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-border/30">
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-16" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-10" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-16" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-16" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-16" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="flex gap-1 ml-auto">
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Worker</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Passport No.</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Month/Year</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {workerPayments.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="text-center py-12 text-muted-foreground"
                          >
                            No worker payments found
                          </TableCell>
                        </TableRow>
                      ) : (
                        workerPayments.map((payment, index) => (
                          <motion.tr
                            key={payment._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="border-b"
                          >
                            <TableCell className="font-medium">
                              {payment.workerInfo?.name || "N/A"}
                            </TableCell>
                            <TableCell className="font-semibold text-red-600">
                              {formatCurrency((payment.totalHours || 0) * (payment.hourRateToWorker || 0))}
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {payment.workerInfo?.passportNumber || "N/A"}
                            </TableCell>
                            <TableCell>{payment.companyName || "N/A"}</TableCell>
                            <TableCell>
                              {payment.month} {payment.year}
                            </TableCell>
                            <TableCell>
                              {formatDate(payment.dateofPayment)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    setViewingWorkerPayment(payment)
                                  }
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {canUserEdit && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setEditingWorkerPayment(payment);
                                        setShowWorkerPaymentDialog(true);
                                      }}
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </Button>
                          
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
              <TablePagination
                currentPage={workerPayPage}
                totalItems={workerPayTotalItems}
                pageSize={workerPayPageSize}
                onPageChange={(page) => setWorkerPayPage(page)}
                onPageSizeChange={(size) => { setWorkerPayPageSize(size); setWorkerPayPage(1); }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenditures Tab */}
        <TabsContent value="expenditures" className="space-y-4">
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Company Expenditures</h3>
              {hasPaymentPermission && (
                <Button
                  onClick={() => {
                    setEditingExpenditure(null);
                    setShowExpenditureDialog(true);
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Expenditure
                </Button>
              )}
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by purpose, transaction ID..."
                  value={expSearch}
                  onChange={(e) => setExpSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Select value={expMonthFilter} onValueChange={setExpMonthFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Calendar className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {MONTHS.map((month) => (
                      <SelectItem key={month} value={month}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={expYearFilter} onValueChange={setExpYearFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {loadingExpenditures && expenditures.length === 0 ? (
                <div className="p-0">
                  <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-20" />
                    <div className="skeleton-bar h-3 w-24" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-16 ml-auto" />
                  </div>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                      <div className="skeleton-bar h-3 w-28" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-24" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.03}s` }} />
                      <div className="flex gap-1 ml-auto">
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                        <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Month/Year</TableHead>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {filteredExpenditures.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center py-12 text-muted-foreground"
                          >
                            No expenditures found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredExpenditures.map((expense, index) => (
                          <motion.tr
                            key={expense._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="border-b"
                          >
                            <TableCell className="font-medium max-w-[200px] truncate">
                              {expense.purpose}
                            </TableCell>
                            <TableCell className="font-semibold text-amber-600">
                              {formatCurrency(expense.amount || 0)}
                            </TableCell>
                            <TableCell>
                              {expense.month} {expense.year}
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {expense.transactionId || "N/A"}
                            </TableCell>
                            <TableCell>
                              {formatDate(expense.dateofPayment)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setViewingExpenditure(expense)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {canUserEdit && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setEditingExpenditure(expense);
                                        setShowExpenditureDialog(true);
                                      }}
                                    >
                                      <Edit2 className="h-4 w-4" />
                                    </Button>
                            
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
              <TablePagination
                currentPage={expPage}
                totalItems={expTotalItems}
                pageSize={expPageSize}
                onPageChange={(page) => setExpPage(page)}
                onPageSizeChange={(size) => { setExpPageSize(size); setExpPage(1); }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Company Payment Dialog */}
      <CompanyPaymentDialog
        open={showCompanyPaymentDialog}
        onOpenChange={setShowCompanyPaymentDialog}
        payment={editingCompanyPayment}
        companies={companies}
        onSubmit={(data, file) => {
          if (editingCompanyPayment) {
            const formData = new FormData();
            formData.append("_id", editingCompanyPayment._id);
            let hasChanges = false;
            // Only send fields that have actually changed
            Object.entries(data).forEach(([key, value]) => {
              if (key === "paymentProof") return;
              if (value === undefined || value === null) return;
              // Compare with original payment value
              let oldVal = (editingCompanyPayment as any)[key];
              // For company_id, handle object vs string
              if (key === "company_id" && typeof oldVal === "object") oldVal = oldVal._id;
              // For dateofPayment, normalize ISO date
              if (key === "dateofPayment" && typeof oldVal === "string") oldVal = oldVal.split("T")[0];
              if (String(value) !== String(oldVal ?? "")) {
                formData.append(key, String(value));
                hasChanges = true;
              }
            });
            if (file) {
              formData.append("document", file);
              if (editingCompanyPayment.paymentProof) {
                formData.append("paymentProof", editingCompanyPayment.paymentProof);
              }
              hasChanges = true;
            }
            if (!hasChanges) {
              toast.info("No changes detected");
              return;
            }
            updateCompanyPaymentMutation.mutate(formData);
          } else {
            createCompanyPaymentMutation.mutate({
              ...data,
              document: file,
            } as Record<string, unknown>);
          }
        }}
        isLoading={
          createCompanyPaymentMutation.isPending ||
          updateCompanyPaymentMutation.isPending
        }
      />

      {/* Worker Payment Dialog */}
      <WorkerPaymentDialog
        open={showWorkerPaymentDialog}
        onOpenChange={setShowWorkerPaymentDialog}
        payment={editingWorkerPayment}
        workers={workers}
        companies={companies}
        onSubmit={(data, file) => {
          const formData = new FormData();
          if (editingWorkerPayment) {
            formData.append("_id", editingWorkerPayment._id);
            let hasChanges = false;
            // Only send fields that have actually changed
            Object.entries(data).forEach(([key, value]) => {
              if (key === "passportNumber" || key === "worker_id" || key === "paymentProof") return;
              if (value === undefined || value === null) return;
              let oldVal = (editingWorkerPayment as any)[key];
              // For dateofPayment, normalize ISO date
              if (key === "dateofPayment" && typeof oldVal === "string") oldVal = oldVal.split("T")[0];
              if (String(value) !== String(oldVal ?? "")) {
                formData.append(key, String(value));
                hasChanges = true;
              }
            });
            if (file) {
              formData.append("document", file);
              if (editingWorkerPayment.paymentProof) {
                formData.append("paymentProof", editingWorkerPayment.paymentProof);
              }
              hasChanges = true;
            }
            if (!hasChanges) {
              toast.info("No changes detected");
              return;
            }
            updateWorkerPaymentMutation.mutate(formData);
          } else {
            const passportNum = (data as any).passportNumber;
            if (passportNum) {
              formData.append("passportNumber", passportNum);
            }
            Object.entries(data).forEach(([key, value]) => {
              if (key === "passportNumber" || key === "worker_id" || key === "paymentProof") return;
              if (value !== undefined && value !== null) {
                formData.append(key, String(value));
              }
            });
            if (file) {
              formData.append("document", file);
            }
            createWorkerPaymentMutation.mutate(formData);
          }
        }}
        isLoading={
          createWorkerPaymentMutation.isPending ||
          updateWorkerPaymentMutation.isPending
        }
      />

      {/* Expenditure Dialog */}
      <ExpenditureDialog
        open={showExpenditureDialog}
        onOpenChange={setShowExpenditureDialog}
        expenditure={editingExpenditure}
        onSubmit={(data) => {
          if (editingExpenditure) {
            const changedFields: Record<string, string> = { _id: editingExpenditure._id };
            // Only include fields that have actually changed
            const fieldKeys = ["purpose", "amount", "month", "year", "dateofPayment", "transactionId", "paymentMode", "remarks"];
            for (const key of fieldKeys) {
              const newVal = data.fields[key];
              const oldVal = key === "dateofPayment"
                ? (editingExpenditure as any)[key]?.split("T")[0] || ""
                : String((editingExpenditure as any)[key] ?? "");
              if (String(newVal ?? "") !== String(oldVal ?? "")) {
                changedFields[key] = newVal;
              }
            }
            const hasFieldChanges = Object.keys(changedFields).length > 1; // more than just _id
            if (!hasFieldChanges && !data.file) {
              toast.info("No changes detected");
              return;
            }
            updateExpenditureMutation.mutate({
              fields: changedFields,
              file: data.file,
              oldFileUrl: editingExpenditure.paymentProof,
            });
          } else {
            createExpenditureMutation.mutate(data);
          }
        }}
        isLoading={
          createExpenditureMutation.isPending ||
          updateExpenditureMutation.isPending
        }
      />

      {/* View Company Payment Dialog */}
      <ViewPaymentDialog
        open={!!viewingCompanyPayment}
        onOpenChange={() => setViewingCompanyPayment(null)}
        title="Company Payment Details"
        data={viewingCompanyPayment}
        type="company"
      />

      {/* View Worker Payment Dialog */}
      <ViewPaymentDialog
        open={!!viewingWorkerPayment}
        onOpenChange={() => setViewingWorkerPayment(null)}
        title="Worker Payment Details"
        data={viewingWorkerPayment}
        type="worker"
      />

      {/* View Expenditure Dialog */}
      <ViewPaymentDialog
        open={!!viewingExpenditure}
        onOpenChange={() => setViewingExpenditure(null)}
        title="Expenditure Details"
        data={viewingExpenditure}
        type="expenditure"
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onOpenChange={(open) =>
          setDeleteDialog({ ...deleteDialog, open: open })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Confirm Deletion
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this record? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialog({ open: false, type: "", id: "" })}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={
                deleteCompanyPaymentMutation.isPending ||
                deleteWorkerPaymentMutation.isPending ||
                deleteExpenditureMutation.isPending
              }
            >
              {deleteCompanyPaymentMutation.isPending ||
                deleteWorkerPaymentMutation.isPending ||
                deleteExpenditureMutation.isPending ? (
                <Spinner className="h-4 w-4 mr-2" />
              ) : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

// Company Payment Dialog Component
function CompanyPaymentDialog({
  open,
  onOpenChange,
  payment,
  companies,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: CompanyPaymentToOwner | null;
  companies: CompanyOption[];
  onSubmit: (data: Partial<CompanyPaymentToOwner>, file?: File) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    company_id: "",
    amount: "",
    month: "",
    year: "",
    paymentMode: "Bank Transfer" as PaymentMode,
    transactionId: "",
    dateofPayment: "",
    paymentProof: "",
    remarks: "",
  });
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);

  useEffect(() => {
    if (payment) {
      setFormData({
        company_id:
          typeof payment.company_id === "object"
            ? payment.company_id._id
            : payment.company_id || "",
        amount: payment.amount?.toString() || "",
        month: payment.month || "",
        year: payment.year || "",
        paymentMode: payment.paymentMode || "Bank Transfer",
        transactionId: payment.transactionId || "",
        dateofPayment: payment.dateofPayment?.split("T")[0] || "",
        paymentProof: payment.paymentProof || "",
        remarks: payment.remarks || "",
      });
    } else {
      setFormData({
        company_id: "",
        amount: "",
        month: "",
        year: "",
        paymentMode: "Bank Transfer",
        transactionId: "",
        dateofPayment: "",
        paymentProof: "",
        remarks: "",
      });
    }
    setPaymentProofFile(null);
  }, [payment, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(
      {
        company_id: formData.company_id,
        amount: Number.parseFloat(formData.amount),
        month: formData.month,
        year: formData.year,
        paymentMode: formData.paymentMode,
        transactionId: formData.transactionId,
        dateofPayment: formData.dateofPayment,
        remarks: formData.remarks,
      },
      paymentProofFile || undefined
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {payment ? "Edit Company Payment" : "Add Company Payment"}
          </DialogTitle>
          <DialogDescription>
            Record a payment received from a company
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company">Company *</Label>
              <Select
                value={formData.company_id}
                onValueChange={(value) =>
                  setFormData({ ...formData, company_id: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company._id} value={company._id}>
                      {company.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (AED) *</Label>
              <Input
                id="amount"
                type="number"
                step="any"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                placeholder="Enter amount"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="month">Month *</Label>
              <Select
                value={formData.month}
                onValueChange={(value) =>
                  setFormData({ ...formData, month: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month) => (
                    <SelectItem key={month} value={month}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Select
                value={formData.year}
                onValueChange={(value) =>
                  setFormData({ ...formData, year: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="paymentMode">Payment Mode *</Label>
              <Select
                value={formData.paymentMode}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentMode: value as PaymentMode })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction/Cheque No</Label>
              <Input
                id="transactionId"
                value={formData.transactionId}
                onChange={(e) =>
                  setFormData({ ...formData, transactionId: e.target.value })
                }
                placeholder="Enter transaction ID"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateofPayment">Payment Date *</Label>
            <Input
              id="dateofPayment"
              type="date"
              value={formData.dateofPayment}
              onChange={(e) =>
                setFormData({ ...formData, dateofPayment: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentProof">Payment Proof</Label>
              <Input
                id="paymentProof"
                type="file"
                onChange={(e) =>
                  setPaymentProofFile(e.target.files?.[0] || null)
                }
              />
              {formData.paymentProof && !paymentProofFile && (
                <div className="flex items-center gap-2 mt-1">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  <a
                    href={String(formData.paymentProof)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline truncate"
                  >
                    {String(formData.paymentProof).split("/").pop()}
                  </a>
                </div>
              )}
              {paymentProofFile && (
                <p className="text-xs text-muted-foreground mt-1">
                  New file: {paymentProofFile.name} ({(paymentProofFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Spinner className="h-4 w-4 mr-2" />}
              {payment ? "Update Payment" : "Add Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Worker Payment Dialog Component
function WorkerPaymentDialog({
  open,
  onOpenChange,
  payment,
  workers,
  companies,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: OwnerPaymentToWorker | null;
  workers: Worker[];
  companies: CompanyOption[];
  onSubmit: (data: Partial<OwnerPaymentToWorker>, file?: File) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    passportNumber: "",
    companyName: "",
    totalHours: "",
    hourRateFromCompany: "",
    hourRateToWorker: "",
    month: "",
    year: "",
    dateofPayment: "",
    transactionId: "",
    paymentMode: "Bank Transfer" as PaymentMode,
    remarks: "",
  });
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);

  // Find matching worker by passport number
  const matchedWorker = useMemo(() => {
    if (!formData.passportNumber.trim()) return null;
    return workers.find(
      (w) => w.passportNumber.toLowerCase() === formData.passportNumber.trim().toLowerCase()
    ) || null;
  }, [formData.passportNumber, workers]);

  useEffect(() => {
    if (payment) {
      const workerPassport =
        typeof payment.worker_id === "object"
          ? (payment.worker_id as Worker).passportNumber
          : workers.find((w) => w._id === payment.worker_id)?.passportNumber || "";
      setFormData({
        passportNumber: workerPassport,
        companyName: payment.companyName || "",
        totalHours: payment.totalHours?.toString() || "",
        hourRateFromCompany: payment.hourRateFromCompany?.toString() || "",
        hourRateToWorker: payment.hourRateToWorker?.toString() || "",
        month: payment.month || "",
        year: payment.year || "",
        dateofPayment: payment.dateofPayment?.split("T")[0] || "",
        transactionId: payment.transactionId || "",
        paymentMode: (payment as any).paymentMode || "Bank Transfer",
        remarks: payment.remarks || "",
      });
    } else {
      setFormData({
        passportNumber: "",
        companyName: "",
        totalHours: "",
        hourRateFromCompany: "",
        hourRateToWorker: "",
        month: "",
        year: "",
        dateofPayment: "",
        transactionId: "",
        paymentMode: "Bank Transfer",
        remarks: "",
      });
    }
    setPaymentProofFile(null);
  }, [payment, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment && !matchedWorker) {
      toast.error("No worker found with this passport number.");
      return;
    }
    onSubmit(
      {
        passportNumber: formData.passportNumber.trim(),
        companyName: formData.companyName,
        totalHours: Number.parseFloat(formData.totalHours),
        hourRateFromCompany: Number.parseFloat(formData.hourRateFromCompany),
        hourRateToWorker: Number.parseFloat(formData.hourRateToWorker),
        month: formData.month,
        year: formData.year,
        dateofPayment: formData.dateofPayment,
        transactionId: formData.transactionId,
        paymentMode: formData.paymentMode,
        remarks: formData.remarks,
      } as any,
      paymentProofFile || undefined
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {payment ? "Edit Worker Payment" : "Add Worker Payment"}
          </DialogTitle>
          <DialogDescription>
            Record a payment made to a worker
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="passportNumber">Worker Passport Number *</Label>
              <Input
                id="passportNumber"
                value={formData.passportNumber}
                onChange={(e) =>
                  setFormData({ ...formData, passportNumber: e.target.value })
                }
                placeholder="Enter passport number"
                required
                disabled={!!payment}
              />
              {formData.passportNumber.trim() && (
                matchedWorker ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Check className={`h-3.5 w-3.5 ${matchedWorker.is_Active?"text-green-600" : "text-red-600"}`} />
                    
                    <p className={`text-sm font-medium  ${matchedWorker.is_Active?"text-green-600" : "text-red-600"} `}>
                      {matchedWorker.name} {matchedWorker.is_Active?"" : "(Inactive)"}
                    </p>

                  </div>
                ) : (
                  !payment && (
                    <div className="flex items-center gap-2 mt-1">
                      <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                      <p className="text-sm text-destructive">
                        No worker found
                      </p>
                    </div>
                  )
                )
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company Name *</Label>
              <Select
                value={formData.companyName}
                onValueChange={(value) =>
                  setFormData({ ...formData, companyName: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company._id} value={company.companyName}>
                      {company.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="totalHours">Total Hours *</Label>
              <Input
                id="totalHours"
                type="number"
                min="0"
                value={formData.totalHours}
                onChange={(e) =>
                  setFormData({ ...formData, totalHours: e.target.value })
                }
                placeholder="Hours worked"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hourRateFromCompany">Rate from Company *</Label>
              <Input
                id="hourRateFromCompany"
                type="number"
                step="any"
                min="0"
                value={formData.hourRateFromCompany}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hourRateFromCompany: e.target.value,
                  })
                }
                placeholder="AED/hour"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hourRateToWorker">Rate to Worker *</Label>
              <Input
                id="hourRateToWorker"
                type="number"
                min="0"
                step="any"
                value={formData.hourRateToWorker}
                onChange={(e) =>
                  setFormData({ ...formData, hourRateToWorker: e.target.value })
                }
                placeholder="AED/hour"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="month">Month *</Label>
              <Select
                value={formData.month}
                onValueChange={(value) =>
                  setFormData({ ...formData, month: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month) => (
                    <SelectItem key={month} value={month}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Select
                value={formData.year}
                onValueChange={(value) =>
                  setFormData({ ...formData, year: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateofPayment">Payment Date</Label>
              <Input
                id="dateofPayment"
                type="date"
                value={formData.dateofPayment}
                onChange={(e) =>
                  setFormData({ ...formData, dateofPayment: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction/Cheque No *</Label>
              <Input
                id="transactionId"
                value={formData.transactionId}
                onChange={(e) =>
                  setFormData({ ...formData, transactionId: e.target.value })
                }
                placeholder="Reference number"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workerPaymentMode">Payment Mode *</Label>
              <Select
                value={formData.paymentMode}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentMode: value as PaymentMode })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) =>
                  setFormData({ ...formData, remarks: e.target.value })
                }
                placeholder="Additional notes..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workerPaymentProof">Payment Proof (PDF/Image)</Label>
              <Input
                id="workerPaymentProof"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
                onChange={(e) =>
                  setPaymentProofFile(e.target.files?.[0] || null)
                }
              />
              {payment?.paymentProof && !paymentProofFile && (
                <div className="flex items-center gap-2 mt-1">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  <a
                    href={payment.paymentProof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline truncate"
                  >
                    {payment.paymentProof.split("/").pop()}
                  </a>
                </div>
              )}
              {paymentProofFile && (
                <p className="text-xs text-muted-foreground mt-1">
                  New file: {paymentProofFile.name} ({(paymentProofFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Spinner className="h-4 w-4 mr-2" />}
              {payment ? "Update Payment" : "Add Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Expenditure Dialog Component
function ExpenditureDialog({
  open,
  onOpenChange,
  expenditure,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expenditure: CompanyExpenditure | null;
  onSubmit: (data: { fields: Record<string, string>; file?: File }) => void;
  isLoading: boolean;
}) {
  const [formData, setFormData] = useState({
    purpose: "",
    amount: "",
    month: "",
    year: "",
    dateofPayment: "",
    transactionId: "",
    paymentMode: "Cash",
    remarks: "",
  });
  const [proofFile, setProofFile] = useState<File | null>(null);

  useEffect(() => {
    if (expenditure) {
      setFormData({
        purpose: expenditure.purpose || "",
        amount: expenditure.amount?.toString() || "",
        month: expenditure.month || "",
        year: expenditure.year || "",
        dateofPayment: expenditure.dateofPayment?.split("T")[0] || "",
        transactionId: expenditure.transactionId || "",
        paymentMode: expenditure.paymentMode || "Cash",
        remarks: expenditure.remarks || "",
      });
      setProofFile(null);
    } else {
      setFormData({
        purpose: "",
        amount: "",
        month: "",
        year: "",
        dateofPayment: "",
        transactionId: "",
        paymentMode: "Cash",
        remarks: "",
      });
      setProofFile(null);
    }
  }, [expenditure, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      fields: formData,
      file: proofFile || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {expenditure ? "Edit Expenditure" : "Add Expenditure"}
          </DialogTitle>
          <DialogDescription>Record a company expense</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose *</Label>
            <Textarea
              id="purpose"
              value={formData.purpose}
              onChange={(e) =>
                setFormData({ ...formData, purpose: e.target.value })
              }
              placeholder="Describe the expense..."
              required
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (AED) *</Label>
              <Input
                id="amount"
                type="number"
                step="any"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                placeholder="Enter amount"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentMode">Payment Mode</Label>
              <Select
                value={formData.paymentMode}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentMode: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Cheque">Cheque</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="month">Month *</Label>
              <Select
                value={formData.month}
                onValueChange={(value) =>
                  setFormData({ ...formData, month: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month) => (
                    <SelectItem key={month} value={month}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Select
                value={formData.year}
                onValueChange={(value) =>
                  setFormData({ ...formData, year: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateofPayment">Date *</Label>
              <Input
                id="dateofPayment"
                type="date"
                value={formData.dateofPayment}
                onChange={(e) =>
                  setFormData({ ...formData, dateofPayment: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transactionId">Transaction/Ref No</Label>
              <Input
                id="transactionId"
                value={formData.transactionId}
                onChange={(e) =>
                  setFormData({ ...formData, transactionId: e.target.value })
                }
                placeholder="Reference number"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks</Label>
            <Textarea
              id="remarks"
              value={formData.remarks}
              onChange={(e) =>
                setFormData({ ...formData, remarks: e.target.value })
              }
              placeholder="Additional notes..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentProof">Payment Proof (PDF/Image)</Label>
            <Input
              id="paymentProof"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.gif,.webp"
              onChange={(e) => setProofFile(e.target.files?.[0] || null)}
            />
            {expenditure?.paymentProof && !proofFile && (
              <div className="flex items-center gap-2 mt-1">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                <a
                  href={expenditure.paymentProof}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline truncate"
                >
                  {expenditure.paymentProof.split("/").pop()}
                </a>
              </div>
            )}
            {proofFile && (
              <p className="text-xs text-muted-foreground mt-1">
                New file: {proofFile.name} ({(proofFile.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Spinner className="h-4 w-4 mr-2" />}
              {expenditure ? "Update" : "Add Expenditure"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// View Payment Dialog
function ViewPaymentDialog({
  open,
  onOpenChange,
  title,
  data,
  type,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  data: CompanyPaymentToOwner | OwnerPaymentToWorker | CompanyExpenditure | null;
  type: "company" | "worker" | "expenditure";
}) {
  if (!data) return null;

 const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
      minimumFractionDigits: 2, // Keeps standard display look (e.g., AED 10.50)
      maximumFractionDigits: 4, // Stops rounding for precise values (e.g., AED 0.489)
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {type === "company" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">
                    {(data as CompanyPaymentToOwner).companyInfo?.companyName || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-semibold text-primary text-lg">
                    {formatCurrency((data as CompanyPaymentToOwner).amount || 0)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Period</p>
                  <p className="font-medium">
                    {(data as CompanyPaymentToOwner).month}{" "}
                    {(data as CompanyPaymentToOwner).year}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Mode</p>
                  <Badge variant="outline">
                    {(data as CompanyPaymentToOwner).paymentMode}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Transaction ID</p>
                  <p className="font-mono">
                    {(data as CompanyPaymentToOwner).transactionId || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Date</p>
                  <p>
                    {formatDate((data as CompanyPaymentToOwner).dateofPayment)}
                  </p>
                </div>
              </div>
              {(data as CompanyPaymentToOwner).remarks && (
                <div>
                  <p className="text-sm text-muted-foreground">Remarks</p>
                  <p>{(data as CompanyPaymentToOwner).remarks}</p>
                </div>
              )}
              {(data as CompanyPaymentToOwner).paymentProof && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Proof</p>
                  <a
                    href={(data as CompanyPaymentToOwner).paymentProof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline mt-1"
                  >
                    <FileText className="h-4 w-4" />
                    View Document
                  </a>
                </div>
              )}
            </>
          )}

          {type === "worker" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Worker</p>
                  <p className="font-medium">
                    {(data as OwnerPaymentToWorker).workerInfo?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Company</p>
                  <p className="font-medium">
                    {(data as OwnerPaymentToWorker).companyName || "N/A"}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Hours</p>
                  <p className="font-medium">
                    {(data as OwnerPaymentToWorker).totalHours}h
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rate (Company)</p>
                  <p>
                    {formatCurrency(
                      (data as OwnerPaymentToWorker).hourRateFromCompany || 0
                    )}
                    /h
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rate (Worker)</p>
                  <p className="text-primary font-semibold">
                    {formatCurrency(
                      (data as OwnerPaymentToWorker).hourRateToWorker || 0
                    )}
                    /h
                  </p>
                </div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Total Payment</p>
                <p className="text-xl font-bold text-primary">
                  {formatCurrency(
                    ((data as OwnerPaymentToWorker).hourRateToWorker || 0) *
                    ((data as OwnerPaymentToWorker).totalHours || 0)
                  )}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Period</p>
                  <p>
                    {(data as OwnerPaymentToWorker).month}{" "}
                    {(data as OwnerPaymentToWorker).year}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Date</p>
                  <p>
                    {formatDate((data as OwnerPaymentToWorker).dateofPayment)}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Payment Mode</p>
                  <Badge variant="outline">
                    {(data as OwnerPaymentToWorker).paymentMode || "N/A"}
                  </Badge>
                </div>
              </div>
              {(data as OwnerPaymentToWorker).transactionId && (
                <div>
                  <p className="text-sm text-muted-foreground">Transaction ID</p>
                  <p className="font-mono">
                    {(data as OwnerPaymentToWorker).transactionId}
                  </p>
                </div>
              )}
              {(data as OwnerPaymentToWorker).remarks && (
                <div>
                  <p className="text-sm text-muted-foreground">Remarks</p>
                  <p>{(data as OwnerPaymentToWorker).remarks}</p>
                </div>
              )}
              {(data as OwnerPaymentToWorker).paymentProof && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Proof</p>
                  <a
                    href={(data as OwnerPaymentToWorker).paymentProof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline mt-1"
                  >
                    <FileText className="h-4 w-4" />
                    View Document
                  </a>
                </div>
              )}
            </>
          )}

          {type === "expenditure" && (
            <>
              <div>
                <p className="text-sm text-muted-foreground">Purpose</p>
                <p className="font-medium">
                  {(data as CompanyExpenditure).purpose}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-semibold text-amber-600 text-lg">
                    {formatCurrency((data as CompanyExpenditure).amount || 0)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Period</p>
                  <p>
                    {(data as CompanyExpenditure).month}{" "}
                    {(data as CompanyExpenditure).year}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p>
                    {formatDate((data as CompanyExpenditure).dateofPayment)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Transaction ID</p>
                  <p className="font-mono">
                    {(data as CompanyExpenditure).transactionId || "N/A"}
                  </p>
                </div>
              </div>
              {(data as CompanyExpenditure).paymentMode && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Mode</p>
                  <Badge variant="outline">
                    {(data as CompanyExpenditure).paymentMode}
                  </Badge>
                </div>
              )}
              {(data as CompanyExpenditure).remarks && (
                <div>
                  <p className="text-sm text-muted-foreground">Remarks</p>
                  <p>{(data as CompanyExpenditure).remarks}</p>
                </div>
              )}
              {(data as CompanyExpenditure).paymentProof && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Proof</p>
                  <a
                    href={(data as CompanyExpenditure).paymentProof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline mt-1"
                  >
                    <FileText className="h-4 w-4" />
                    View Document
                  </a>
                </div>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
