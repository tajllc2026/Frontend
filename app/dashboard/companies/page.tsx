"use client";

import { useState, useMemo, useRef, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { motion } from "motion/react";
import { companiesApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { Company, PaginatedCompanyResponse } from "@/types";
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
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Building2,
  FileText,
  ImagePlus,
  X,
} from "lucide-react";
import Image from "next/image";

function CompaniesContent() {
  const { canEdit } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Company>>({});
  const [addForm, setAddForm] = useState<Record<string, string>>({});

  // Server-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Logo file state for add form
  const [addLogoFile, setAddLogoFile] = useState<File | null>(null);
  const [addLogoPreview, setAddLogoPreview] = useState<string | null>(null);
  const addLogoInputRef = useRef<HTMLInputElement>(null);

  // Logo file state for edit form
  const [editLogoFile, setEditLogoFile] = useState<File | null>(null);
  const [editLogoPreview, setEditLogoPreview] = useState<string | null>(null);
  const editLogoInputRef = useRef<HTMLInputElement>(null);

  const { data: companiesResponse, isLoading } = useQuery<PaginatedCompanyResponse>({
    queryKey: ["companies", currentPage, pageSize],
    queryFn: () => companiesApi.getAll(currentPage, pageSize),
    placeholderData: (prev) => prev,
  });

  // Normalise response
  const companies: Company[] = extractArray<Company>(companiesResponse);
  const pagination = extractPagination(companiesResponse);

  // Fetch company stats from dedicated lightweight endpoint
  const { data: companyStats } = useQuery<{ totalCompanies: number }>({
    queryKey: ["companyStats"],
    queryFn: () => companiesApi.getCompanyStats(),
  });

  const updateCompanyMutation = useMutation({
    mutationFn: companiesApi.update,
    onSuccess: (_data, _variables, _context) => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["companyStats"] });
      setIsEditOpen(false);
      setSelectedCompany(null);
      setEditLogoFile(null);
      setEditLogoPreview(null);
      toast.success("Company updated successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to update company";
      toast.error(message);
    },
  });

  const addCompanyMutation = useMutation({
    mutationFn: (data: { fields: Record<string, string>; logoFile: File | null }) => {
      const formData = new FormData();
      Object.entries(data.fields).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (data.logoFile) {
        formData.append("picture", data.logoFile);
      }
      return companiesApi.create(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["companyStats"] });
      setAddForm({});
      setAddLogoFile(null);
      setAddLogoPreview(null);
      toast.success("Company added successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to add company";
      toast.error(message);
    },
  });

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      return (
        company.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.registrationNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.contactPerson?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [companies, searchQuery]);

  // Compute total items for the pagination bar
  const totalItems = pagination ? pagination.totalRecords : filteredCompanies.length;

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const handleViewCompany = (company: Company) => {
    setSelectedCompany(company);
    setIsViewOpen(true);
  };

  const handleEditCompany = (company: Company) => {
    setSelectedCompany(company);
    setEditForm(company);
    setEditLogoFile(null);
    setEditLogoPreview(company.picture || null);
    setIsEditOpen(true);
  };

  const handleUpdateCompany = () => {
    if (selectedCompany && editForm._id) {
      const formData = new FormData();
      formData.append("_id", editForm._id);

      let hasChanges = false;

      // Only send fields that have actually changed
      const fields: (keyof Company)[] = [
        "companyName", "registrationNo", "phone", "email", "contactPerson", "address",
      ];

      for (const key of fields) {
        const newVal = editForm[key];
        const oldVal = selectedCompany[key];
        if (String(newVal ?? "") !== String(oldVal ?? "")) {
          if (newVal) {
            formData.append(key, String(newVal));
            hasChanges = true;
          }
        }
      }

      if (editLogoFile) {
        formData.append("picture", editLogoFile);
        hasChanges = true;
      }

      if (!hasChanges) {
        toast.info("No changes detected");
        return;
      }

      updateCompanyMutation.mutate(formData);
    }
  };

  const handleAddCompany = () => {
    addCompanyMutation.mutate({ fields: addForm, logoFile: addLogoFile });
  };

  // Handle logo file selection for add form
  const handleAddLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAddLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAddLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle logo file selection for edit form
  const handleEditLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAddLogo = () => {
    setAddLogoFile(null);
    setAddLogoPreview(null);
    if (addLogoInputRef.current) addLogoInputRef.current.value = "";
  };

  const clearEditLogo = () => {
    setEditLogoFile(null);
    setEditLogoPreview(null);
    if (editLogoInputRef.current) editLogoInputRef.current.value = "";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="skeleton-bar h-7 w-52" />
          <div className="skeleton-bar h-4 w-72" style={{ animationDelay: '0.1s' }} />
        </div>

        {/* 1 Stat Card */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="skeleton-card">
            <div className="skeleton-card-inner p-4 flex items-center gap-4">
              <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12 }} />
              <div className="space-y-2">
                <div className="skeleton-bar h-3 w-28" />
                <div className="skeleton-bar h-7 w-10" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />

        {/* Search */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-4">
            <div className="skeleton-bar h-10 w-full" style={{ borderRadius: 8 }} />
          </div>
        </div>

        {/* Table */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-0">
            <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
              <div className="skeleton-bar h-3 w-28" />
              <div className="skeleton-bar h-3 w-24" />
              <div className="skeleton-bar h-3 w-24 hidden md:block" />
              <div className="skeleton-bar h-3 w-20 hidden lg:block" />
              <div className="skeleton-bar h-3 w-16 ml-auto" />
            </div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                <div className="flex items-center gap-3 w-32">
                  <div className="skeleton-bar h-8 w-8 flex-shrink-0" style={{ borderRadius: 8 }} />
                  <div className="skeleton-bar h-3 w-24" />
                </div>
                <div className="skeleton-bar h-3 w-20 font-mono" style={{ animationDelay: `${i * 0.03}s` }} />
                <div className="skeleton-bar h-3 w-24 hidden md:block" style={{ animationDelay: `${i * 0.03}s` }} />
                <div className="skeleton-bar h-3 w-28 hidden lg:block" style={{ animationDelay: `${i * 0.03}s` }} />
                <div className="flex gap-1 ml-auto">
                  <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                  <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
                  <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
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
        <h1 className="text-2xl font-bold text-foreground">Manage Companies</h1>
        <p className="text-muted-foreground mt-1">
          View and manage all companies in the system
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Companies</p>
                <p className="text-2xl font-bold">{companyStats?.totalCompanies ?? 0}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="view" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2 h-12 rounded-lg p-1">
          <TabsTrigger value="view" className="h-10 text-md">
            <span className="hidden sm:inline">View/Edit Companies</span>
            <span className="sm:hidden">View/Edit</span>
          </TabsTrigger>
          <TabsTrigger value="add" className="h-10 text-md">
            <span className="hidden sm:inline">Add New Company</span>
            <span className="sm:hidden">Add New </span></TabsTrigger>
        </TabsList>

        {/* View/Edit Tab */}
        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, registration no, or contact person..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Company Name</TableHead>
                      <TableHead>Registration No</TableHead>
                      <TableHead className="hidden md:table-cell">Contact Person</TableHead>
                      <TableHead className="hidden lg:table-cell">Phone</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCompanies.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                          No companies found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCompanies.map((company) => (
                        <TableRow key={company._id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              {company.picture ? (
                                <div className="h-8 w-8 rounded-lg overflow-hidden flex-shrink-0 border border-border">
                                  <img
                                    src={company.picture}
                                    alt={company.companyName}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                  <Building2 className="h-4 w-4 text-primary" />
                                </div>
                              )}
                              {company.companyName}
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{company.registrationNo}</TableCell>
                          <TableCell className="hidden md:table-cell">{company.contactPerson}</TableCell>
                          <TableCell className="hidden lg:table-cell">{company.phone}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="sm" onClick={() => handleViewCompany(company)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              {canEdit() && (
                                <Button variant="ghost" size="sm" onClick={() => handleEditCompany(company)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push(`/dashboard/companies/${company._id}/documents`)}
                                title="Manage Documents"
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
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

        {/* Add Company Tab */}
        <TabsContent value="add">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Add New Company
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Company Logo Upload */}
              <div className="mb-6">
                <Label className="mb-2 block">Company Logo</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="relative h-24 w-24 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors flex items-center justify-center cursor-pointer overflow-hidden group"
                    onClick={() => addLogoInputRef.current?.click()}
                  >
                    {addLogoPreview ? (
                      <>
                        <img
                          src={addLogoPreview}
                          alt="Logo preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ImagePlus className="h-6 w-6 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-muted-foreground">
                        <ImagePlus className="h-6 w-6" />
                        <span className="text-[10px]">Upload Logo</span>
                      </div>
                    )}
                  </div>
                  {addLogoPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearAddLogo();
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Replace
                    </Button>
                  )}
                  <input
                    ref={addLogoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAddLogoChange}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company Name *</Label>
                  <Input
                    value={addForm.companyName || ""}
                    onChange={(e) => setAddForm({ ...addForm, companyName: e.target.value })}
                    placeholder="ABC Construction LLC"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Registration No *</Label>
                  <Input
                    value={addForm.registrationNo || ""}
                    onChange={(e) => setAddForm({ ...addForm, registrationNo: e.target.value })}
                    placeholder="REG-123456"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone *</Label>
                  <Input
                    value={addForm.phone || ""}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    placeholder="+971501234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={addForm.email || ""}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="info@company.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Person *</Label>
                  <Input
                    value={addForm.contactPerson || ""}
                    onChange={(e) => setAddForm({ ...addForm, contactPerson: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Address *</Label>
                  <Input
                    value={addForm.address || ""}
                    onChange={(e) => setAddForm({ ...addForm, address: e.target.value })}
                    placeholder="123 Business Street, Dubai, UAE"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleAddCompany} disabled={addCompanyMutation.isPending}>
                  {addCompanyMutation.isPending ? (
                    <>
                      <Spinner className="h-4 w-4 mr-2" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Company
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Company Sheet */}
      <Sheet open={isViewOpen} onOpenChange={setIsViewOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Company Details</SheetTitle>
            <SheetDescription>Complete information about the company</SheetDescription>
          </SheetHeader>
          {selectedCompany && (
            <div className="mt-6 space-y-6">
              <div className="flex items-center gap-4">
                {selectedCompany.picture ? (
                  <div className="h-16 w-16 rounded-xl overflow-hidden border border-border flex-shrink-0">
                    <img
                      src={selectedCompany.picture}
                      alt={selectedCompany.companyName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold">{selectedCompany.companyName}</h3>
                  <p className="text-muted-foreground">{selectedCompany.registrationNo}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Phone" value={selectedCompany.phone} />
                <InfoItem label="Email" value={selectedCompany.email} />
                <InfoItem label="Contact Person" value={selectedCompany.contactPerson} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="text-sm font-medium">{selectedCompany.address || "-"}</p>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Company Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg w-full h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Company</DialogTitle>
            <DialogDescription>Update company details.</DialogDescription>
          </DialogHeader>
          {selectedCompany && (
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {/* Logo upload in edit dialog */}
              <div className="sm:col-span-2">
                <Label className="mb-2 block">Company Logo</Label>
                <div className="flex items-center gap-4">
                  <div
                    className="relative h-20 w-20 rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors flex items-center justify-center cursor-pointer overflow-hidden group"
                    onClick={() => editLogoInputRef.current?.click()}
                  >
                    {editLogoPreview ? (
                      <>
                        <img
                          src={editLogoPreview}
                          alt="Logo preview"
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
                  {editLogoPreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearEditLogo();
                      }}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Repalce
                    </Button>
                  )}
                  <input
                    ref={editLogoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleEditLogoChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Company Name</Label>
                <Input
                  value={editForm.companyName || ""}
                  onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Registration No</Label>
                <Input
                  value={editForm.registrationNo || ""}
                  onChange={(e) => setEditForm({ ...editForm, registrationNo: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={editForm.phone || ""}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Contact Person</Label>
                <Input
                  value={editForm.contactPerson || ""}
                  onChange={(e) => setEditForm({ ...editForm, contactPerson: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Address</Label>
                <Input
                  value={editForm.address || ""}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateCompany} disabled={updateCompanyMutation.isPending}>
                  {updateCompanyMutation.isPending ? (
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

function InfoItem({ label, value }: { label: string; value: string | number | undefined | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value || "-"}</p>
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="skeleton-bar h-7 w-52" />
            <div className="skeleton-bar h-4 w-72" />
          </div>
          <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />
          <div className="skeleton-card">
            <div className="skeleton-card-inner p-4">
              <div className="skeleton-bar h-10 w-full" style={{ borderRadius: 8 }} />
            </div>
          </div>
          <div className="skeleton-card">
            <div className="skeleton-card-inner p-0">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                  <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 8 }} />
                  <div className="skeleton-bar h-3 w-28" />
                  <div className="skeleton-bar h-3 w-20" />
                  <div className="skeleton-bar h-3 w-16 ml-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <CompaniesContent />
    </Suspense>
  );
}
