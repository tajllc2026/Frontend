"use client";

import { useState, useMemo, useRef, useEffect, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { motion } from "motion/react";
import { workersApi, companiesApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { Worker, CompanyOption, PaginatedWorkerResponse } from "@/types";
import { cn } from "@/lib/utils";
import { extractArray, extractPagination } from "@/lib/pagination-helpers";
import { TablePagination } from "@/components/ui/table-pagination";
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Users,
  UserCheck,
  UserX,
  Filter,
  Upload,
  X,
  ExternalLink,
  FileUp,
  FileText,
  Trash2,
  ImagePlus,
} from "lucide-react";

function WorkersContent() {
  const { canEdit } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"passport" | "name">("passport");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [parentCompanyFilter, setParentCompanyFilter] = useState<string>("all");
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  // Server-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Worker>>({});
  const [addForm, setAddForm] = useState<
    Record<string, string | number | boolean | string[]>
  >({
    is_Active: true,
    category: "", // Changed default to empty string for the input box
    contactNo: ["", "", "", ""],
  });
  const [documents, setDocuments] = useState<File[]>([]);
  const [editNewDocument, setEditNewDocument] = useState<File | null>(null);
  const [editDeleteDocUrl, setEditDeleteDocUrl] = useState<string>("");

  // Picture file state for add form
  const [addPicFile, setAddPicFile] = useState<File | null>(null);
  const [addPicPreview, setAddPicPreview] = useState<string | null>(null);
  const addPicInputRef = useRef<HTMLInputElement>(null);

  // Picture file state for edit form
  const [editPicFile, setEditPicFile] = useState<File | null>(null);
  const [editPicPreview, setEditPicPreview] = useState<string | null>(null);
  const editPicInputRef = useRef<HTMLInputElement>(null);

  const { data: workersResponse, isLoading } = useQuery<
    PaginatedWorkerResponse | Worker[]
  >({
    queryKey: ["workers", searchQuery, searchType, currentPage, pageSize],
    queryFn: () => {
      const trimmed = searchQuery.trim();
      if (!trimmed) return workersApi.getAll(currentPage, pageSize);
      if (searchType === "passport") {
        return workersApi.searchByPassport(trimmed);
      } else {
        return workersApi.searchByName(trimmed);
      }
    },
    placeholderData: (prev) => prev,
  });

  // Normalise: search endpoints return Worker[], getAll returns PaginatedWorkerResponse
  const workers: Worker[] = extractArray<Worker>(workersResponse);
  const pagination = extractPagination(workersResponse);

  // Fetch worker summary stats from dedicated lightweight endpoint
  const { data: workerSummary } = useQuery<{
    totalWorkers: number;
    active: number;
    inactive: number;
  }>({
    queryKey: ["workerSummary"],
    queryFn: () => workersApi.getWorkerSummary(),
  });

  const { data: companiesResponse } = useQuery<CompanyOption[]>({
    queryKey: ["companies"],
    queryFn: () => companiesApi.getAllCompanysWithNameId(),
  });
  const companies: CompanyOption[] =
    extractArray<CompanyOption>(companiesResponse);

  const updateWorkerMutation = useMutation({
    mutationFn: workersApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      queryClient.invalidateQueries({ queryKey: ["workerSummary"] });
      setIsEditOpen(false);
      setSelectedWorker(null);
      setEditNewDocument(null);
      setEditDeleteDocUrl("");
      setEditPicFile(null);
      setEditPicPreview(null);
      toast.success("Worker updated successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to update worker";
      toast.error(message);
    },
  });

  const addWorkerMutation = useMutation({
    mutationFn: workersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      queryClient.invalidateQueries({ queryKey: ["workerSummary"] });
      setAddForm({
        is_Active: true,
        category: "",
        contactNo: ["", "", "", ""],
      });
      setDocuments([]);
      setAddPicFile(null);
      setAddPicPreview(null);
      toast.success("Worker added successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to add worker";
      toast.error(message);
    },
  });

  const filteredWorkers = useMemo(() => {
    return workers.filter((worker) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && worker.is_Active) ||
        (statusFilter === "inactive" && !worker.is_Active);

      // Updated to handle manual string search
      const matchesCategory =
        categoryFilter === "all" ||
        categoryFilter === "" ||
        worker.category?.toLowerCase().includes(categoryFilter.toLowerCase());

      const matchesParentCompany =
        parentCompanyFilter === "all" ||
        worker.parentCompany === parentCompanyFilter;
      return matchesStatus && matchesCategory && matchesParentCompany;
    });
  }, [workers, statusFilter, categoryFilter, parentCompanyFilter]);

  // Compute total items for the pagination bar
  const totalItems = pagination
    ? pagination.totalRecords
    : filteredWorkers.length;

  // Reset to page 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter, parentCompanyFilter]);

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const stats = {
    total: workerSummary?.totalWorkers ?? 0,
    active: workerSummary?.active ?? 0,
    inactive: workerSummary?.inactive ?? 0,
  };

  const handleViewWorker = (worker: Worker) => {
    setSelectedWorker(worker);
    setIsViewOpen(true);
  };

  const handleEditWorker = (worker: Worker) => {
    setSelectedWorker(worker);

    // Check for custom nationality
    const standardNationalities = [
      "Afghan",
      "Armenian",
      "Azerbaijani",
      "Bahraini",
      "Bangladeshi",
      "Bhutanese",
      "Bruneian",
      "Cambodian",
      "Chinese",
      "Emirati",
      "Filipino",
      "Georgian",
      "Indian",
      "Indonesian",
      "Iranian",
      "Iraqi",
      "Israeli",
      "Japanese",
      "Jordanian",
      "Kazakh",
      "Kuwaiti",
      "Kyrgyz",
      "Laotian",
      "Lebanese",
      "Malaysian",
      "Maldivian",
      "Mongolian",
      "Myanmar",
      "Nepali",
      "North Korean",
      "Omani",
      "Pakistani",
      "Palestinian",
      "Qatari",
      "Saudi",
      "Singaporean",
      "South Korean",
      "Sri Lankan",
      "Syrian",
      "Taiwanese",
      "Tajik",
      "Thai",
      "Timorese",
      "Turkish",
      "Turkmen",
      "Uzbek",
      "Vietnamese",
      "Yemeni",
      "Egyptian",
      "Sudanese",
      "Ethiopian",
      "Ugandan",
      "Other",
    ];

    let initialEditForm = { ...worker };
    if (
      worker.Nationaliy &&
      !standardNationalities.includes(worker.Nationaliy)
    ) {
      initialEditForm.Nationaliy = "Other";
      (initialEditForm as any).customNationality = worker.Nationaliy;
    }

    setEditForm(initialEditForm);
    setEditNewDocument(null);
    setEditDeleteDocUrl("");
    setEditPicFile(null);
    setEditPicPreview(worker.picture || null);
    setIsEditOpen(true);
  };

  const handleUpdateWorker = () => {
    if (!selectedWorker || !editForm._id) return;

    const formData = new FormData();
    formData.append("_id", editForm._id);

    // Only send fields that have actually changed
    const textFields: (keyof Worker)[] = [
      "visaNumber",
      "name",
      "fatherName",
      "dob",
      "passportNumber",
      "passportIssueDate",
      "passportExpiryDate",
      "visaStampingDate",
      "biometricDate",
      "visaExpiry",
      "category",
      "moneyPerHour",
      "wpsPayment",
      "dutyHour",
      "companyName",
      "empCode_id",
      "departureDate",
      "is_Active",
      "parentCompany",
      "referBy",
      "campNumber",
      "Nationaliy",
      "a",
      "b",
      "c",
      "d",
      "e",
    ];

    const submitForm = { ...editForm };
    if (
      submitForm.Nationaliy === "Other" &&
      (submitForm as any).customNationality
    ) {
      submitForm.Nationaliy = (submitForm as any).customNationality;
    }

    let hasChanges = false;

    for (const key of textFields) {
      const newVal = submitForm[key];
      const oldVal = selectedWorker[key];
      // Compare as strings to handle type differences (number vs string)
      if (String(newVal ?? "") !== String(oldVal ?? "")) {
        if (newVal !== undefined && newVal !== null) {
          formData.append(key, String(newVal));
          hasChanges = true;
        }
      }
    }

    // Handle contactNo as array - compare with original
    if (editForm.contactNo) {
      const newContacts = Array.isArray(editForm.contactNo)
        ? editForm.contactNo.map((c) => String(c).trim()).filter(Boolean)
        : [String(editForm.contactNo).trim()].filter(Boolean);
      const oldContacts = Array.isArray(selectedWorker.contactNo)
        ? selectedWorker.contactNo.map((c) => String(c).trim()).filter(Boolean)
        : selectedWorker.contactNo
          ? [String(selectedWorker.contactNo).trim()]
          : [];

      const contactsChanged =
        newContacts.length !== oldContacts.length ||
        newContacts.some((c, i) => c !== oldContacts[i]);

      if (contactsChanged) {
        newContacts.forEach((c) => {
          formData.append("contactNo", c);
        });
        hasChanges = true;
      }
    }

    // Document swap: only count as change when a new file is actually uploaded
    if (editDeleteDocUrl && editNewDocument) {
      formData.append("documents", editDeleteDocUrl);
      formData.append("newdocument", editNewDocument);
      hasChanges = true;
    } else if (!editDeleteDocUrl && editNewDocument) {
      // Adding a new document (no existing doc to delete)
      formData.append("newdocument", editNewDocument);
      hasChanges = true;
    }

    // Attach picture file if selected
    if (editPicFile) {
      formData.append("picture", editPicFile);
      hasChanges = true;
    }

    if (!hasChanges) {
      toast.info("No changes detected");
      return;
    }

    updateWorkerMutation.mutate(formData);
  };

  const handleAddWorker = () => {
    const formData = new FormData();
    const submitForm = { ...addForm };

    // Override nationality if "Other" is selected
    if (submitForm.Nationaliy === "Other" && submitForm.customNationality) {
      submitForm.Nationaliy = submitForm.customNationality as string;
    }
    delete submitForm.customNationality;

    Object.entries(submitForm).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === "contactNo" && Array.isArray(value)) {
          // Send each non-empty contact number separately
          (value as string[])
            .filter((c) => c && c.trim())
            .forEach((c) => {
              formData.append("contactNo", c.trim());
            });
        } else {
          formData.append(key, String(value));
        }
      }
    });
    documents.forEach((file) => {
      formData.append("documents", file);
    });
    // Attach picture file if selected
    if (addPicFile) {
      formData.append("picture", addPicFile);
    }
    addWorkerMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  // Handle picture file selection for add form
  const handleAddPicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAddPicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAddPicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle picture file selection for edit form
  const handleEditPicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditPicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPicPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAddPic = () => {
    setAddPicFile(null);
    setAddPicPreview(null);
    if (addPicInputRef.current) addPicInputRef.current.value = "";
  };

  const clearEditPic = () => {
    setEditPicFile(null);
    setEditPicPreview(null);
    if (editPicInputRef.current) editPicInputRef.current.value = "";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="space-y-2">
          <div className="skeleton-bar h-7 w-48" />
          <div
            className="skeleton-bar h-4 w-72"
            style={{ animationDelay: "0.1s" }}
          />
        </div>

        {/* 3 Stats Cards Skeleton */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-card-inner p-4 flex items-center gap-4">
                <div
                  className="skeleton-bar h-12 w-12 flex-shrink-0"
                  style={{ borderRadius: 12, animationDelay: `${i * 0.1}s` }}
                />
                <div className="space-y-2">
                  <div
                    className="skeleton-bar h-3 w-24"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                  <div
                    className="skeleton-bar h-7 w-12"
                    style={{ animationDelay: `${i * 0.1 + 0.05}s` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs Skeleton */}
        <div
          className="skeleton-bar h-12 w-full max-w-md"
          style={{ borderRadius: 8 }}
        />

        {/* Search & Filters Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex flex-1 gap-2">
                <div
                  className="skeleton-bar h-10 w-[170px]"
                  style={{ borderRadius: 8 }}
                />
                <div
                  className="skeleton-bar h-10 flex-1"
                  style={{ borderRadius: 8 }}
                />
              </div>
              <div className="flex gap-2">
                <div
                  className="skeleton-bar h-10 w-[140px]"
                  style={{ borderRadius: 8 }}
                />
                <div
                  className="skeleton-bar h-10 w-[160px]"
                  style={{ borderRadius: 8 }}
                />
                <div
                  className="skeleton-bar h-10 w-[180px]"
                  style={{ borderRadius: 8 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-0">
            {/* Table Header */}
            <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
              <div className="skeleton-bar h-3 w-24" />
              <div className="skeleton-bar h-3 w-28" />
              <div className="skeleton-bar h-3 w-28 hidden md:block" />
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-3 w-20 hidden sm:block" />
              <div className="skeleton-bar h-3 w-16" />
              <div className="skeleton-bar h-3 w-24 hidden sm:block" />
              <div className="skeleton-bar h-3 w-16 ml-auto" />
            </div>
            {/* Table Rows */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-4 py-3 border-b border-border/30"
              >
                <div className="flex items-center gap-3 w-24">
                  <div className="skeleton-bar h-8 w-8 rounded-full flex-shrink-0" />
                  <div className="skeleton-bar h-3 w-16" />
                </div>
                <div
                  className="skeleton-bar h-3 w-24 font-mono"
                  style={{ animationDelay: `${i * 0.03}s` }}
                />
                <div
                  className="skeleton-bar h-3 w-32 hidden md:block"
                  style={{ animationDelay: `${i * 0.03}s` }}
                />
                <div
                  className="skeleton-bar h-3 w-20"
                  style={{ animationDelay: `${i * 0.03}s` }}
                />
                <div
                  className="skeleton-bar h-5 w-16 hidden sm:block"
                  style={{ borderRadius: 999, animationDelay: `${i * 0.03}s` }}
                />
                <div
                  className="skeleton-bar h-5 w-14"
                  style={{ borderRadius: 999, animationDelay: `${i * 0.03}s` }}
                />
                <div
                  className="skeleton-bar h-3 w-20 hidden sm:block"
                  style={{ animationDelay: `${i * 0.03}s` }}
                />
                <div className="flex gap-1 ml-auto">
                  <div
                    className="skeleton-bar h-8 w-8"
                    style={{ borderRadius: 6 }}
                  />
                  <div
                    className="skeleton-bar h-8 w-8"
                    style={{ borderRadius: 6 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold text-foreground">Manage Workers</h1>
        <p className="text-muted-foreground mt-1">
          View and manage all workers in the system
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Workers</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-green-50 flex items-center justify-center">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.active}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center">
                <UserX className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.inactive}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="view" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2 h-12 rounded-lg p-1">
          <TabsTrigger value="view" className="h-10 text-md">
            <span className="hidden sm:inline">View/Edit Workers</span>
            <span className="sm:hidden">View/Edit</span>
          </TabsTrigger>
          <TabsTrigger value="add" className="h-10 text-md">
            <span className="hidden sm:inline">Add New Worker</span>
            <span className="sm:hidden">Add New </span>
          </TabsTrigger>
        </TabsList>

        {/* View/Edit Tab */}
        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex flex-1 gap-2">
                  <Select
                    value={searchType}
                    onValueChange={(v: "passport" | "name") => {
                      setSearchType(v);
                      setSearchQuery("");
                    }}
                  >
                    <SelectTrigger className="w-[170px] shrink-0">
                      <Search className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="passport">Passport Number</SelectItem>
                      <SelectItem value="name">Worker Name</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={
                        searchType === "passport"
                          ? "Search by Passport Number..."
                          : "Search by Worker Name..."
                      }
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* CHANGED: Category Filter is now an Input Box */}
                  <Input
                    placeholder="Filter by Category..."
                    value={categoryFilter === "all" ? "" : categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value || "all")}
                    className="w-[220px]"
                  />

                  <Select
                    value={parentCompanyFilter}
                    onValueChange={setParentCompanyFilter}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Parent Company" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Parent Companies</SelectItem>
                      <SelectItem value="Taj al rawnaq technical service LLC">
                        Taj al rawnaq technical service LLC{" "}
                      </SelectItem>
                      <SelectItem value="Sanaa al shams bldg cleaning services">
                        Sanaa al shams bldg cleaning services
                      </SelectItem>
                      <SelectItem value="A">Company A</SelectItem>
                      <SelectItem value="B">Company B</SelectItem>
                      <SelectItem value="C">Company C</SelectItem>
                      <SelectItem value="D">Company D</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Passport Number</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Parent Company
                      </TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Category
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Visa Expiry
                      </TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWorkers.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          className="text-center py-12 text-muted-foreground"
                        >
                          No workers found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredWorkers.map((worker) => {
                        const visaStatus = getVisaExpiryStatus(
                          worker.visaExpiry,
                        );
                        return (
                          <TableRow
                            key={worker._id}
                            className={cn(
                              visaStatus === "expired" &&
                                "bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-950/60",
                              visaStatus === "warning" &&
                                "bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-950/40 dark:hover:bg-yellow-950/60",
                            )}
                          >
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                {worker.picture ? (
                                  <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0 border border-border">
                                    <img
                                      src={worker.picture}
                                      alt={worker.name}
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <span className="text-xs font-bold text-primary">
                                      {worker.name?.charAt(0)}
                                    </span>
                                  </div>
                                )}
                                {worker.name}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {worker.passportNumber}
                            </TableCell>
                            <TableCell className="hidden md:block md:font-mono md:text-sm">
                              {worker.parentCompany}
                            </TableCell>
                            <TableCell className="table-cell">
                              {worker.companyName}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <span
                                className="text-xs px-2.5 py-1 rounded-full font-medium bg-primary/10 text-primary inline-block max-w-[150px] truncate align-middle"
                                title={worker.category}
                              >
                                {worker.category}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span
                                className={cn(
                                  "text-xs px-2 py-1 rounded-full font-medium",
                                  worker.is_Active
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-700",
                                )}
                              >
                                {worker.is_Active ? "Active" : "Inactive"}
                              </span>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell text-sm">
                              {formatDate(worker.visaExpiry)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewWorker(worker)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {canEdit() && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditWorker(worker)}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              <TablePagination
                currentPage={currentPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Add Worker Tab */}
        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add New Worker
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Worker Photo Upload */}
              <div className="mb-6">
                <Label className="mb-2 block">Worker Photo</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="relative h-24 w-24 rounded-full border-2 border-dashed border-border hover:border-primary/50 transition-colors flex items-center justify-center cursor-pointer overflow-hidden group"
                    onClick={() => addPicInputRef.current?.click()}
                  >
                    {addPicPreview ? (
                      <>
                        <img
                          src={addPicPreview}
                          alt="Photo preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ImagePlus className="h-6 w-6 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <ImagePlus className="h-6 w-6" />
                        <span className="text-[10px]">Upload Photo</span>
                      </div>
                    )}
                  </div>
                  {addPicPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearAddPic();
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Repalce
                    </Button>
                  )}
                  <input
                    ref={addPicInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAddPicChange}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Visa Number *</Label>
                  <Input
                    value={String(addForm.visaNumber || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, visaNumber: e.target.value })
                    }
                    placeholder="V123456789"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input
                    value={String(addForm.name || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, name: e.target.value })
                    }
                    placeholder="Worker name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Father Name</Label>
                  <Input
                    value={String(addForm.fatherName || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, fatherName: e.target.value })
                    }
                    placeholder="Father's name"
                  />
                </div>
                {[0, 1, 2, 3].map((idx) => (
                  <div key={`contact-${idx}`} className="space-y-2">
                    <Label>
                      Contact Number {idx + 1} {idx === 0 ? "*" : ""}
                    </Label>
                    <Input
                      value={
                        Array.isArray(addForm.contactNo)
                          ? (addForm.contactNo as string[])[idx] || ""
                          : idx === 0
                            ? String(addForm.contactNo || "")
                            : ""
                      }
                      onChange={(e) => {
                        const contacts = Array.isArray(addForm.contactNo)
                          ? [...(addForm.contactNo as string[])]
                          : ["", "", "", ""];
                        contacts[idx] = e.target.value;
                        setAddForm({ ...addForm, contactNo: contacts });
                      }}
                      placeholder={`+971501234567`}
                    />
                  </div>
                ))}
                <div className="space-y-2">
                  <Label>Date of Birth *</Label>
                  <Input
                    type="date"
                    value={String(addForm.dob || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, dob: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Age (auto-calculated)</Label>
                  <Input
                    type="number"
                    value={String(
                      addForm.dob ? calculateAge(String(addForm.dob)) : "",
                    )}
                    readOnly
                    className="bg-muted cursor-not-allowed"
                    placeholder="Set DOB to calculate"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Passport Number *</Label>
                  <Input
                    value={String(addForm.passportNumber || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, passportNumber: e.target.value })
                    }
                    placeholder="P12345678"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Passport Issue Date *</Label>
                  <Input
                    type="date"
                    value={String(addForm.passportIssueDate || "")}
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        passportIssueDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Passport Expiry Date *</Label>
                  <Input
                    type="date"
                    value={String(addForm.passportExpiryDate || "")}
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        passportExpiryDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Visa Stamping Date *</Label>
                  <Input
                    type="date"
                    value={String(addForm.visaStampingDate || "")}
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        visaStampingDate: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Biometric Date</Label>
                  <Input
                    type="date"
                    value={String(addForm.biometricDate || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, biometricDate: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Visa Expiry *</Label>
                  <Input
                    type="date"
                    value={String(addForm.visaExpiry || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, visaExpiry: e.target.value })
                    }
                  />
                </div>

                {/* CHANGED: Category Add is now an Input Box */}
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Input
                    value={String(addForm.category || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, category: e.target.value })
                    }
                    placeholder="e.g. HVAC Systems"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Money Per Hour (AED) *</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={
                      addForm.moneyPerHour !== undefined &&
                      addForm.moneyPerHour !== null
                        ? String(addForm.moneyPerHour)
                        : ""
                    }
                    onChange={(e) =>
                      setAddForm({ ...addForm, moneyPerHour: e.target.value })
                    }
                    placeholder="15.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>WPS Payment (AED) *</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={
                      addForm.wpsPayment !== undefined &&
                      addForm.wpsPayment !== null
                        ? String(addForm.wpsPayment)
                        : ""
                    }
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        wpsPayment: e.target.value as any, // Forces TypeScript to accept the string
                      })
                    }
                    placeholder="2500.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company Name *</Label>
                  <Select
                    value={String(addForm.companyName || "")}
                    onValueChange={(value) =>
                      setAddForm({ ...addForm, companyName: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem
                          key={company._id}
                          value={company.companyName}
                        >
                          {company.companyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Employee Code</Label>
                  <Input
                    value={String(addForm.empCode_id || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, empCode_id: e.target.value })
                    }
                    placeholder="EMP-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duty Hours *</Label>
                  <Input
                    type="number"
                    value={String(addForm.dutyHour || "")}
                    onChange={(e) =>
                      setAddForm({
                        ...addForm,
                        dutyHour: Number.parseInt(e.target.value),
                      })
                    }
                    placeholder="10"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Departure Date</Label>
                  <Input
                    type="date"
                    value={String(addForm.departureDate || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, departureDate: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Parent Company *</Label>
                  <Select
                    value={String(addForm.parentCompany || "")}
                    onValueChange={(value) =>
                      setAddForm({ ...addForm, parentCompany: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select parent company" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Taj al rawnaq technical service LLC">
                        Taj al rawnaq technical service LLC{" "}
                      </SelectItem>
                      <SelectItem value="Sanaa al shams bldg cleaning services">
                        Sanaa al shams bldg cleaning services
                      </SelectItem>
                      <SelectItem value="A">Company A</SelectItem>
                      <SelectItem value="B">Company B</SelectItem>
                      <SelectItem value="C">Company C</SelectItem>
                      <SelectItem value="D">Company D</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Referred By *</Label>
                  <Input
                    value={String(addForm.referBy || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, referBy: e.target.value })
                    }
                    placeholder="Referred by"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Camp No</Label>
                  <Input
                    value={String(addForm.campNumber || "")}
                    onChange={(e) =>
                      setAddForm({ ...addForm, campNumber: e.target.value })
                    }
                    placeholder="Camp number"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nationality *</Label>
                  <Select
                    value={String(addForm.Nationaliy || "")}
                    onValueChange={(value) =>
                      setAddForm({ ...addForm, Nationaliy: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select nationality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Afghan">Afghan</SelectItem>
                      <SelectItem value="Armenian">Armenian</SelectItem>
                      <SelectItem value="Azerbaijani">Azerbaijani</SelectItem>
                      <SelectItem value="Bahraini">Bahraini</SelectItem>
                      <SelectItem value="Bangladeshi">Bangladeshi</SelectItem>
                      <SelectItem value="Bhutanese">Bhutanese</SelectItem>
                      <SelectItem value="Bruneian">Bruneian</SelectItem>
                      <SelectItem value="Cambodian">Cambodian</SelectItem>
                      <SelectItem value="Chinese">Chinese</SelectItem>
                      <SelectItem value="Emirati">Emirati</SelectItem>
                      <SelectItem value="Filipino">Filipino</SelectItem>
                      <SelectItem value="Georgian">Georgian</SelectItem>
                      <SelectItem value="Indian">Indian</SelectItem>
                      <SelectItem value="Indonesian">Indonesian</SelectItem>
                      <SelectItem value="Iranian">Iranian</SelectItem>
                      <SelectItem value="Iraqi">Iraqi</SelectItem>
                      <SelectItem value="Israeli">Israeli</SelectItem>
                      <SelectItem value="Japanese">Japanese</SelectItem>
                      <SelectItem value="Jordanian">Jordanian</SelectItem>
                      <SelectItem value="Kazakh">Kazakh</SelectItem>
                      <SelectItem value="Kuwaiti">Kuwaiti</SelectItem>
                      <SelectItem value="Kyrgyz">Kyrgyz</SelectItem>
                      <SelectItem value="Laotian">Laotian</SelectItem>
                      <SelectItem value="Lebanese">Lebanese</SelectItem>
                      <SelectItem value="Malaysian">Malaysian</SelectItem>
                      <SelectItem value="Maldivian">Maldivian</SelectItem>
                      <SelectItem value="Mongolian">Mongolian</SelectItem>
                      <SelectItem value="Myanmar">Myanmar</SelectItem>
                      <SelectItem value="Nepali">Nepali</SelectItem>
                      <SelectItem value="North Korean">North Korean</SelectItem>
                      <SelectItem value="Omani">Omani</SelectItem>
                      <SelectItem value="Pakistani">Pakistani</SelectItem>
                      <SelectItem value="Palestinian">Palestinian</SelectItem>
                      <SelectItem value="Qatari">Qatari</SelectItem>
                      <SelectItem value="Saudi">Saudi</SelectItem>
                      <SelectItem value="Singaporean">Singaporean</SelectItem>
                      <SelectItem value="South Korean">South Korean</SelectItem>
                      <SelectItem value="Sri Lankan">Sri Lankan</SelectItem>
                      <SelectItem value="Syrian">Syrian</SelectItem>
                      <SelectItem value="Taiwanese">Taiwanese</SelectItem>
                      <SelectItem value="Tajik">Tajik</SelectItem>
                      <SelectItem value="Thai">Thai</SelectItem>
                      <SelectItem value="Timorese">Timorese</SelectItem>
                      <SelectItem value="Turkish">Turkish</SelectItem>
                      <SelectItem value="Turkmen">Turkmen</SelectItem>
                      <SelectItem value="Uzbek">Uzbek</SelectItem>
                      <SelectItem value="Vietnamese">Vietnamese</SelectItem>
                      <SelectItem value="Yemeni">Yemeni</SelectItem>
                      <SelectItem value="Egyptian">Egyptian</SelectItem>
                      <SelectItem value="Sudanese">Sudanese</SelectItem>
                      <SelectItem value="Ethiopian">Ethiopian</SelectItem>
                      <SelectItem value="Ugandan">Ugandan</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {addForm.Nationaliy === "Other" && (
                    <div className="mt-2 space-y-2">
                      <Input
                        placeholder="Enter custom nationality"
                        value={String(addForm.customNationality || "")}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            customNationality: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                </div>
                {["a", "b", "c", "d", "e"].map((field) => (
                  <div key={field} className="space-y-2">
                    <Label>Custom Field {field.toUpperCase()}</Label>
                    <Input
                      value={String(addForm[field] || "")}
                      onChange={(e) =>
                        setAddForm({ ...addForm, [field]: e.target.value })
                      }
                      placeholder={`Custom data ${field}`}
                    />
                  </div>
                ))}
                <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                  <Label>Documents</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-4">
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      id="worker-documents"
                    />
                    <label
                      htmlFor="worker-documents"
                      className="flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Click to upload documents
                      </p>
                    </label>
                    {documents.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {documents.map((file, i) => (
                          <span
                            key={i}
                            className="text-xs bg-muted px-2 py-1 rounded-full flex items-center gap-1"
                          >
                            {file.name}
                            <button
                              type="button"
                              onClick={() =>
                                setDocuments(
                                  documents.filter((_, idx) => idx !== i),
                                )
                              }
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={handleAddWorker}
                  disabled={addWorkerMutation.isPending}
                >
                  {addWorkerMutation.isPending ? (
                    <>
                      <Spinner className="h-4 w-4 mr-2" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Worker
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Worker Sheet */}
      <Sheet open={isViewOpen} onOpenChange={setIsViewOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Worker Details</SheetTitle>
            <SheetDescription>
              Complete information about the worker
            </SheetDescription>
          </SheetHeader>
          {selectedWorker && (
            <div className="mt-6 space-y-6">
              <div className="flex items-center gap-4">
                {selectedWorker.picture ? (
                  <div className="h-16 w-16 rounded-full overflow-hidden border border-border flex-shrink-0">
                    <img
                      src={selectedWorker.picture}
                      alt={selectedWorker.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {selectedWorker.name?.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold">
                    {selectedWorker.name}
                  </h3>
                  <p className="text-muted-foreground">
                    {selectedWorker.visaNumber}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem
                  label="Father Name"
                  value={selectedWorker.fatherName}
                />
                <InfoItem
                  label="Date of Birth"
                  value={formatDate(selectedWorker.dob)}
                />
                <InfoItem
                  label="Age"
                  value={
                    selectedWorker.dob ? calculateAge(selectedWorker.dob) : "-"
                  }
                />
                {Array.isArray(selectedWorker.contactNo) ? (
                  selectedWorker.contactNo.map((c, idx) => (
                    <InfoItem
                      key={`contact-view-${idx}`}
                      label={`Contact ${idx + 1}`}
                      value={c}
                    />
                  ))
                ) : (
                  <InfoItem label="Contact" value={selectedWorker.contactNo} />
                )}
                <InfoItem
                  label="Passport Number"
                  value={selectedWorker.passportNumber}
                />
                <InfoItem
                  label="Passport Issue"
                  value={formatDate(selectedWorker.passportIssueDate)}
                />
                <InfoItem
                  label="Passport Expiry"
                  value={formatDate(selectedWorker.passportExpiryDate)}
                />
                <InfoItem
                  label="Visa Stamping"
                  value={formatDate(selectedWorker.visaStampingDate)}
                />
                <InfoItem
                  label="Biometric Date"
                  value={formatDate(selectedWorker.biometricDate)}
                />
                <InfoItem
                  label="Visa Expiry"
                  value={formatDate(selectedWorker.visaExpiry)}
                />
                <InfoItem label="Category" value={selectedWorker.category} />
                <InfoItem label="Company" value={selectedWorker.companyName} />
                <InfoItem
                  label="Money/Hour"
                  value={`${selectedWorker.moneyPerHour} AED`}
                />
                <InfoItem
                  label="WPS Payment"
                  value={`${selectedWorker.wpsPayment} AED`}
                />
                <InfoItem label="Duty Hours" value={selectedWorker.dutyHour} />
                <InfoItem
                  label="Employee Code"
                  value={selectedWorker.empCode_id}
                />
                <InfoItem
                  label="Status"
                  value={selectedWorker.is_Active ? "Active" : "Inactive"}
                />
                <InfoItem
                  label="Parent Company"
                  value={selectedWorker.parentCompany}
                />
                <InfoItem label="Referred By" value={selectedWorker.referBy} />
                <InfoItem label="Camp No" value={selectedWorker.campNumber} />
                <InfoItem
                  label="Nationality"
                  value={selectedWorker.Nationaliy}
                />
                <InfoItem
                  label="Departure Date"
                  value={formatDate(selectedWorker.departureDate)}
                />
                <InfoItem label="Custom Field A" value={selectedWorker.a} />
                <InfoItem label="Custom Field B" value={selectedWorker.b} />
                <InfoItem label="Custom Field C" value={selectedWorker.c} />
                <InfoItem label="Custom Field D" value={selectedWorker.d} />
                <InfoItem label="Custom Field E" value={selectedWorker.e} />
              </div>
              {selectedWorker.documents && (
                <div>
                  <p className="text-sm font-medium mb-2">Documents</p>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(selectedWorker.documents)
                      ? selectedWorker.documents
                      : [selectedWorker.documents]
                    )
                      .filter(Boolean)
                      .map((doc, i) => (
                        <a
                          key={i}
                          href={doc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-medium bg-primary/10 text-primary px-4 py-2 rounded-lg hover:bg-primary/20 transition-colors"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Document{" "}
                          {Array.isArray(selectedWorker.documents) &&
                          selectedWorker.documents.length > 1
                            ? i + 1
                            : ""}
                        </a>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Worker Dialog - ADMIN ONLY */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl w-full h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Worker</DialogTitle>
            <DialogDescription>
              Update worker details. Only admins can edit.
            </DialogDescription>
          </DialogHeader>
          {selectedWorker && (
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {/* Picture upload in edit dialog */}
              <div className="sm:col-span-2">
                <Label className="mb-2 block">Worker Photo</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="relative h-20 w-20 rounded-full border-2 border-dashed border-border hover:border-primary/50 transition-colors flex items-center justify-center cursor-pointer overflow-hidden group"
                    onClick={() => editPicInputRef.current?.click()}
                  >
                    {editPicPreview ? (
                      <>
                        <img
                          src={editPicPreview}
                          alt="Photo preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ImagePlus className="h-5 w-5 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <ImagePlus className="h-5 w-5" />
                        <span className="text-[10px]">Upload</span>
                      </div>
                    )}
                  </div>
                  {editPicPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearEditPic();
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Repalce
                    </Button>
                  )}
                  <input
                    ref={editPicInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleEditPicChange}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Visa Number</Label>
                <Input
                  value={editForm.visaNumber || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, visaNumber: e.target.value })
                  }
                  placeholder="V123456789"
                />
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={editForm.name || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Father Name</Label>
                <Input
                  value={editForm.fatherName || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, fatherName: e.target.value })
                  }
                />
              </div>
              {[0, 1, 2, 3].map((idx) => {
                const contacts = Array.isArray(editForm.contactNo)
                  ? editForm.contactNo
                  : editForm.contactNo
                    ? [editForm.contactNo]
                    : [];
                return (
                  <div key={`edit-contact-${idx}`} className="space-y-2">
                    <Label>
                      Contact No {idx + 1} {idx === 0 ? "*" : ""}
                    </Label>
                    <Input
                      value={contacts[idx] || ""}
                      onChange={(e) => {
                        const newContacts = [...contacts];
                        // Ensure array is at least idx+1 long
                        while (newContacts.length <= idx) newContacts.push("");
                        newContacts[idx] = e.target.value;
                        setEditForm({ ...editForm, contactNo: newContacts });
                      }}
                      placeholder={`+971501234567`}
                    />
                  </div>
                );
              })}
              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.dob)}
                  onChange={(e) =>
                    setEditForm({ ...editForm, dob: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Age (auto-calculated)</Label>
                <Input
                  type="number"
                  value={editForm.dob ? calculateAge(editForm.dob) : ""}
                  readOnly
                  className="bg-muted cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <Label>Passport Number</Label>
                <Input
                  value={editForm.passportNumber || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, passportNumber: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Passport Issue Date</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.passportIssueDate)}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      passportIssueDate: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Passport Expiry Date</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.passportExpiryDate)}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      passportExpiryDate: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Visa Stamping Date</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.visaStampingDate)}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      visaStampingDate: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Biometric Date</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.biometricDate)}
                  onChange={(e) =>
                    setEditForm({ ...editForm, biometricDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Visa Expiry</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.visaExpiry)}
                  onChange={(e) =>
                    setEditForm({ ...editForm, visaExpiry: e.target.value })
                  }
                />
              </div>

              {/* CHANGED: Category Edit is now an Input Box */}
              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={editForm.category || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      category: e.target.value as any,
                    })
                  }
                  placeholder="e.g. HVAC Systems"
                />
              </div>

              <div className="space-y-2">
                <Label>Money Per Hour (AED)</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={
                    editForm.moneyPerHour !== undefined &&
                    editForm.moneyPerHour !== null
                      ? String(editForm.moneyPerHour)
                      : ""
                  }
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      moneyPerHour: e.target.value as any,
                    })
                  }
                  placeholder="15.00"
                />
              </div>
              <div className="space-y-2">
                <Label>WPS Payment (AED)</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={
                    editForm.wpsPayment !== undefined &&
                    editForm.wpsPayment !== null
                      ? String(editForm.wpsPayment)
                      : ""
                  }
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      wpsPayment: e.target.value as any, // Bypasses TS error while typing
                    })
                  }
                  placeholder="2500.00"
                />
              </div>
              <div className="space-y-2">
                <Label>Duty Hours</Label>
                <Input
                  type="number"
                  value={editForm.dutyHour || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      dutyHour: Number.parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Select
                  value={editForm.companyName}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, companyName: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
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
              <div className="space-y-2">
                <Label>Employee Code</Label>
                <Input
                  value={editForm.empCode_id || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, empCode_id: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Parent Company</Label>
                <Select
                  value={editForm.parentCompany || ""}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, parentCompany: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Taj al rawnaq technical service LLC">
                      Taj al rawnaq technical service LLC{" "}
                    </SelectItem>
                    <SelectItem value="Sanaa al shams bldg cleaning services">
                      Sanaa al shams bldg cleaning services
                    </SelectItem>
                    <SelectItem value="A">Company A</SelectItem>
                    <SelectItem value="B">Company B</SelectItem>
                    <SelectItem value="C">Company C</SelectItem>
                    <SelectItem value="D">Company D</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Referred By</Label>
                <Input
                  value={editForm.referBy || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, referBy: e.target.value })
                  }
                  placeholder="Referred by"
                />
              </div>
              <div className="space-y-2">
                <Label>Camp No</Label>
                <Input
                  value={editForm.campNumber || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, campNumber: e.target.value })
                  }
                  placeholder="Camp number"
                />
              </div>
              <div className="space-y-2">
                <Label>Nationality</Label>
                <Select
                  value={editForm.Nationaliy || ""}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, Nationaliy: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select nationality" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Afghan">Afghan</SelectItem>
                    <SelectItem value="Armenian">Armenian</SelectItem>
                    <SelectItem value="Azerbaijani">Azerbaijani</SelectItem>
                    <SelectItem value="Bahraini">Bahraini</SelectItem>
                    <SelectItem value="Bangladeshi">Bangladeshi</SelectItem>
                    <SelectItem value="Bhutanese">Bhutanese</SelectItem>
                    <SelectItem value="Bruneian">Bruneian</SelectItem>
                    <SelectItem value="Cambodian">Cambodian</SelectItem>
                    <SelectItem value="Chinese">Chinese</SelectItem>
                    <SelectItem value="Emirati">Emirati</SelectItem>
                    <SelectItem value="Filipino">Filipino</SelectItem>
                    <SelectItem value="Georgian">Georgian</SelectItem>
                    <SelectItem value="Indian">Indian</SelectItem>
                    <SelectItem value="Indonesian">Indonesian</SelectItem>
                    <SelectItem value="Iranian">Iranian</SelectItem>
                    <SelectItem value="Iraqi">Iraqi</SelectItem>
                    <SelectItem value="Israeli">Israeli</SelectItem>
                    <SelectItem value="Japanese">Japanese</SelectItem>
                    <SelectItem value="Jordanian">Jordanian</SelectItem>
                    <SelectItem value="Kazakh">Kazakh</SelectItem>
                    <SelectItem value="Kuwaiti">Kuwaiti</SelectItem>
                    <SelectItem value="Kyrgyz">Kyrgyz</SelectItem>
                    <SelectItem value="Laotian">Laotian</SelectItem>
                    <SelectItem value="Lebanese">Lebanese</SelectItem>
                    <SelectItem value="Malaysian">Malaysian</SelectItem>
                    <SelectItem value="Maldivian">Maldivian</SelectItem>
                    <SelectItem value="Mongolian">Mongolian</SelectItem>
                    <SelectItem value="Myanmar">Myanmar</SelectItem>
                    <SelectItem value="Nepali">Nepali</SelectItem>
                    <SelectItem value="North Korean">North Korean</SelectItem>
                    <SelectItem value="Omani">Omani</SelectItem>
                    <SelectItem value="Pakistani">Pakistani</SelectItem>
                    <SelectItem value="Palestinian">Palestinian</SelectItem>
                    <SelectItem value="Qatari">Qatari</SelectItem>
                    <SelectItem value="Saudi">Saudi</SelectItem>
                    <SelectItem value="Singaporean">Singaporean</SelectItem>
                    <SelectItem value="South Korean">South Korean</SelectItem>
                    <SelectItem value="Sri Lankan">Sri Lankan</SelectItem>
                    <SelectItem value="Syrian">Syrian</SelectItem>
                    <SelectItem value="Taiwanese">Taiwanese</SelectItem>
                    <SelectItem value="Tajik">Tajik</SelectItem>
                    <SelectItem value="Thai">Thai</SelectItem>
                    <SelectItem value="Timorese">Timorese</SelectItem>
                    <SelectItem value="Turkish">Turkish</SelectItem>
                    <SelectItem value="Turkmen">Turkmen</SelectItem>
                    <SelectItem value="Uzbek">Uzbek</SelectItem>
                    <SelectItem value="Vietnamese">Vietnamese</SelectItem>
                    <SelectItem value="Yemeni">Yemeni</SelectItem>
                    <SelectItem value="Egyptian">Egyptian</SelectItem>
                    <SelectItem value="Sudanese">Sudanese</SelectItem>
                    <SelectItem value="Ethiopian">Ethiopian</SelectItem>
                    <SelectItem value="Ugandan">Ugandan</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {editForm.Nationaliy === "Other" && (
                  <div className="mt-2 space-y-2">
                    <Input
                      placeholder="Enter custom nationality"
                      value={String((editForm as any).customNationality || "")}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          customNationality: e.target.value,
                        } as any)
                      }
                    />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>Departure Date</Label>
                <Input
                  type="date"
                  value={toDateInput(editForm.departureDate)}
                  onChange={(e) =>
                    setEditForm({ ...editForm, departureDate: e.target.value })
                  }
                />
              </div>
              {["a", "b", "c", "d", "e"].map((field) => (
                <div key={field} className="space-y-2">
                  <Label>Custom Field {field.toUpperCase()}</Label>
                  <Input
                    value={(editForm as any)[field] || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, [field]: e.target.value })
                    }
                  />
                </div>
              ))}
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={editForm.is_Active ? "active" : "inactive"}
                  onValueChange={(value) =>
                    setEditForm({ ...editForm, is_Active: value === "active" })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Document Update Section */}
              <div className="sm:col-span-2 space-y-3">
                <Label className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Update Document / PDF
                </Label>

                {/* Show existing document if present */}
                {selectedWorker.documents && !editDeleteDocUrl && (
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border">
                    <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <a
                        href={
                          typeof selectedWorker.documents === "string"
                            ? selectedWorker.documents
                            : Array.isArray(selectedWorker.documents)
                              ? selectedWorker.documents[0]
                              : ""
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline truncate block"
                      >
                        Current Document
                        <ExternalLink className="h-3 w-3 inline ml-1" />
                      </a>
                      <p className="text-xs text-muted-foreground">
                        Click to view current document
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                      onClick={() => {
                        const docUrl =
                          typeof selectedWorker.documents === "string"
                            ? selectedWorker.documents
                            : Array.isArray(selectedWorker.documents)
                              ? selectedWorker.documents[0]
                              : "";
                        setEditDeleteDocUrl(docUrl);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Replace
                    </Button>
                  </div>
                )}

                {/* Show replacement UI when replacing existing or adding new */}
                {(editDeleteDocUrl || !selectedWorker.documents) && (
                  <div className="border-2 border-dashed border-border rounded-lg p-4">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setEditNewDocument(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                      id="edit-worker-document"
                    />
                    <label
                      htmlFor="edit-worker-document"
                      className="flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <FileUp className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        {editDeleteDocUrl
                          ? "Upload replacement document"
                          : "Upload document"}
                      </p>
                    </label>
                    {editNewDocument && (
                      <div className="mt-3 flex items-center gap-2 justify-center">
                        <span className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full flex items-center gap-1.5">
                          <FileText className="h-3 w-3" />
                          {editNewDocument.name}
                          <button
                            type="button"
                            onClick={() => setEditNewDocument(null)}
                            className="ml-1 hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      </div>
                    )}
                    {editDeleteDocUrl && (
                      <div className="mt-2 flex justify-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-xs text-muted-foreground"
                          onClick={() => {
                            setEditDeleteDocUrl("");
                            setEditNewDocument(null);
                          }}
                        >
                          Cancel replacement
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateWorker}
                  disabled={updateWorkerMutation.isPending}
                >
                  {updateWorkerMutation.isPending ? (
                    <>
                      <Spinner className="h-4 w-4 mr-2" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function getVisaExpiryStatus(
  visaExpiry: string | undefined | null,
): "expired" | "warning" | "ok" {
  if (!visaExpiry) return "ok";
  const expiry = new Date(visaExpiry);
  if (isNaN(expiry.getTime())) return "ok";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  const diffMs = expiry.getTime() - today.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  const oneAndHalfMonths = 45; // ~1.5 months
  const threeMonths = 90; // ~3 months
  if (diffDays <= oneAndHalfMonths) return "expired";
  if (diffDays <= threeMonths) return "warning";
  return "ok";
}

function calculateAge(dob: string | undefined | null): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function formatDate(val: string | undefined | null): string {
  if (!val) return "-";
  const d = new Date(val);
  if (isNaN(d.getTime())) return val;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInput(val: string | undefined): string {
  if (!val) return "";
  const d = new Date(val);
  if (isNaN(d.getTime())) return val;
  return d.toISOString().split("T")[0];
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined | null;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value || "-"}</p>
    </div>
  );
}

export default function WorkersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Spinner className="h-8 w-8" />
        </div>
      }
    >
      <WorkersContent />
    </Suspense>
  );
}
