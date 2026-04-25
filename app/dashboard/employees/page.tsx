"use client";

import { useState, useMemo, useRef, useEffect, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { motion } from "motion/react";
import { employeesApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { Employee, Permission, PaginatedEmployeeResponse } from "@/types";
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
  UserCircle,
  ShieldCheck,
  Shield,
  Filter,
  ImagePlus,
  X,
} from "lucide-react";

const ALL_PERMISSIONS: Permission[] = [
  "COMPANY_OVERVIEW",
  "MANAGE_WORKERS",
  "MANAGE_EMPLOYEES",
  "MANAGE_PAYMENTS",
  "MANAGE_COMPANY",
];

const ROLE_CONFIG = {
  ADMIN: { label: "Admin", icon: ShieldCheck, color: "text-destructive" },
  EMPLOYEE: { label: "Employee", icon: Shield, color: "text-primary" },
};

function EmployeesContent() {
  const { isAdmin, user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);

  // Server-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Employee>>({});
  const [addForm, setAddForm] = useState<Record<string, string | boolean | string[]>>({
    role: "EMPLOYEE",
    Permissions: [],
  });

  // Picture file state for add form
  const [addPicFile, setAddPicFile] = useState<File | null>(null);
  const [addPicPreview, setAddPicPreview] = useState<string | null>(null);
  const addPicInputRef = useRef<HTMLInputElement>(null);

  // Picture file state for edit form
  const [editPicFile, setEditPicFile] = useState<File | null>(null);
  const [editPicPreview, setEditPicPreview] = useState<string | null>(null);
  const editPicInputRef = useRef<HTMLInputElement>(null);

  const { data: employeesResponse, isLoading } = useQuery<PaginatedEmployeeResponse>({
    queryKey: ["employees", currentPage, pageSize],
    queryFn: () => employeesApi.getAll(currentPage, pageSize),
    placeholderData: (prev) => prev,
  });

  // Normalise response
  const employees: Employee[] = extractArray<Employee>(employeesResponse);
  const pagination = extractPagination(employeesResponse);

  // Fetch employee stats from dedicated lightweight endpoint
  const { data: employeeStats } = useQuery<{ total: number; activeEmployee: number; totalAdmin: number; totalEmployee: number }>({
    queryKey: ["employeeStats"],
    queryFn: () => employeesApi.getEmployeeStats(),
  });

  const updateEmployeeMutation = useMutation({
    mutationFn: employeesApi.update,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employeeStats"] });
      // If the updated employee is the currently logged-in user, update the auth context
      if (user && data && data._id === user._id) {
        updateUser({ ...user, ...data });
      }
      setIsEditOpen(false);
      setSelectedEmployee(null);
      setEditPicFile(null);
      setEditPicPreview(null);
      toast.success("Employee updated successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to update employee";
      toast.error(message);
    },
  });

  const addEmployeeMutation = useMutation({
    mutationFn: employeesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employeeStats"] });
      setAddForm({ role: "EMPLOYEE", Permissions: [] });
      setAddPicFile(null);
      setAddPicPreview(null);
      toast.success("Employee added successfully");
    },
    onError: (error: Error) => {
      const axiosError = error as AxiosError<{ message?: string }>;
      const message =
        axiosError.response?.data?.message || "Failed to add employee";
      toast.error(message);
    },
  });

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesSearch =
        employee.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.email?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole =
        roleFilter === "all" || employee.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [employees, searchQuery, roleFilter]);

  // Compute total items for the pagination bar
  const totalItems = pagination ? pagination.totalRecords : filteredEmployees.length;

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  const stats = {
    total: employeeStats?.total ?? 0,
    admins: employeeStats?.totalAdmin ?? 0,
    employees: employeeStats?.totalEmployee ?? 0,
    active: employeeStats?.activeEmployee ?? 0,
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsViewOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    setEditForm(employee);
    setEditPicFile(null);
    setEditPicPreview(employee.picture || null);
    setIsEditOpen(true);
  };

  const handleUpdateEmployee = () => {
    if (selectedEmployee && editForm._id) {
      const formData = new FormData();
      formData.append("_id", editForm._id);

      let hasChanges = false;

      // Only send fields that have actually changed
      if (editForm.name && editForm.name !== selectedEmployee.name) {
        formData.append("name", editForm.name);
        hasChanges = true;
      }
      if (editForm.email && editForm.email !== selectedEmployee.email) {
        formData.append("email", editForm.email);
        hasChanges = true;
      }
      if (editForm.role && editForm.role !== selectedEmployee.role) {
        formData.append("role", editForm.role);
        hasChanges = true;
      }
      if (editForm.is_Active !== undefined && editForm.is_Active !== selectedEmployee.is_Active) {
        formData.append("is_Active", String(editForm.is_Active));
        hasChanges = true;
      }

      // Compare permissions arrays — skip for ADMIN role (backend handles it)
      const effectiveRole = editForm.role || selectedEmployee.role;
      if (effectiveRole !== "ADMIN" && editForm.Permissions) {
        const newPerms = [...editForm.Permissions].sort();
        const oldPerms = [...(selectedEmployee.Permissions || [])].sort();
        const permsChanged = newPerms.length !== oldPerms.length ||
          newPerms.some((p, i) => p !== oldPerms[i]);
        if (permsChanged) {
          editForm.Permissions.forEach((perm) => formData.append("Permissions", perm));
          hasChanges = true;
        }
      }

      // Handle password — only send if provided (can't compare with hash)
      const password = (editForm as any).password;
      if (password?.trim()) {
        formData.append("password", password.trim());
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

      updateEmployeeMutation.mutate(formData);
    }
  };

  const handleAddEmployee = () => {
    const role = addForm.role as "ADMIN" | "EMPLOYEE";
    const formData = new FormData();
    formData.append("name", addForm.name as string);
    formData.append("email", addForm.email as string);
    formData.append("password", addForm.password as string);
    formData.append("role", role);
    // Only send permissions for non-ADMIN roles (backend handles admin permissions)
    if (role !== "ADMIN") {
      const permissions = (addForm.Permissions as Permission[]) || [];
      permissions.forEach((perm) => formData.append("Permissions", perm));
    }
    // Attach picture file if selected
    if (addPicFile) {
      formData.append("picture", addPicFile);
    }
    addEmployeeMutation.mutate(formData);
  };

  const togglePermission = (perm: Permission, isAdd: boolean, form: "add" | "edit") => {
    if (form === "add") {
      const currentPerms = (addForm.Permissions as string[]) || [];
      if (isAdd) {
        setAddForm({ ...addForm, Permissions: [...currentPerms, perm] });
      } else {
        setAddForm({ ...addForm, Permissions: currentPerms.filter((p) => p !== perm) });
      }
    } else {
      const currentPerms = editForm.Permissions || [];
      if (isAdd) {
        setEditForm({ ...editForm, Permissions: [...currentPerms, perm] });
      } else {
        setEditForm({ ...editForm, Permissions: currentPerms.filter((p) => p !== perm) });
      }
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
        {/* Header */}
        <div className="space-y-2">
          <div className="skeleton-bar h-7 w-52" />
          <div className="skeleton-bar h-4 w-72" style={{ animationDelay: '0.1s' }} />
        </div>

        {/* 4 Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-card-inner p-4 flex items-center gap-4">
                <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12, animationDelay: `${i * 0.08}s` }} />
                <div className="space-y-2">
                  <div className="skeleton-bar h-3 w-20" style={{ animationDelay: `${i * 0.08}s` }} />
                  <div className="skeleton-bar h-7 w-10" style={{ animationDelay: `${i * 0.08 + 0.05}s` }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />

        {/* Search + Filter */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="skeleton-bar h-10 flex-1" style={{ borderRadius: 8 }} />
              <div className="skeleton-bar h-10 w-[140px]" style={{ borderRadius: 8 }} />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-0">
            <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-3 w-32" />
              <div className="skeleton-bar h-3 w-16" />
              <div className="skeleton-bar h-3 w-16 hidden md:block" />
              <div className="skeleton-bar h-3 w-16 ml-auto" />
            </div>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                <div className="flex items-center gap-3 w-28">
                  <div className="skeleton-bar h-8 w-8 rounded-full flex-shrink-0" />
                  <div className="skeleton-bar h-3 w-20" />
                </div>
                <div className="skeleton-bar h-3 w-36" style={{ animationDelay: `${i * 0.03}s` }} />
                <div className="skeleton-bar h-3 w-16" style={{ animationDelay: `${i * 0.03}s` }} />
                <div className="skeleton-bar h-5 w-14 hidden md:block" style={{ borderRadius: 999, animationDelay: `${i * 0.03}s` }} />
                <div className="flex gap-1 ml-auto">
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
        <h1 className="text-2xl font-bold text-foreground">Manage Employees</h1>
        <p className="text-muted-foreground mt-1">
          View and manage system users and their roles
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <UserCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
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
              <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <ShieldCheck className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold text-destructive">{stats.admins}</p>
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
              <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Employees</p>
                <p className="text-2xl font-bold text-blue-600">{stats.employees}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-green-50 flex items-center justify-center">
                <UserCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs - Only show Add tab for admins */}
      <Tabs defaultValue="view" className="space-y-4">
        <TabsList className={cn("grid w-full max-w-md h-12 rounded-lg p-1", isAdmin() ? "grid-cols-2" : "grid-cols-1")}>
          <TabsTrigger value="view" className="h-10 text-md">
            <span className="hidden sm:inline">View Employees</span>
            <span className="sm:hidden">View</span>
          </TabsTrigger>
          {isAdmin() && (
            <TabsTrigger value="add" className="h-10 text-md">
              <span className="hidden sm:inline">Add New Employee</span>
              <span className="sm:hidden">Add New</span>
            </TabsTrigger>
          )}
        </TabsList>

        {/* View/Edit Tab */}
        <TabsContent value="view" className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[140px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="EMPLOYEE">Employee</SelectItem>
                  </SelectContent>
                </Select>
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
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="hidden md:table-cell">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                          No employees found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEmployees.map((employee) => {
                        const roleConfig = ROLE_CONFIG[employee.role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.EMPLOYEE;
                        const RoleIcon = roleConfig.icon;
                        return (
                          <TableRow key={employee._id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                {employee.picture ? (
                                  <div className="h-8 w-8 rounded-full overflow-hidden flex-shrink-0 border border-border">
                                    <img
                                      src={employee.picture}
                                      alt={employee.name}
                                      className="h-full w-full object-cover"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <span className="text-xs font-bold text-primary">
                                      {employee.name?.charAt(0)}
                                    </span>
                                  </div>
                                )}
                                {employee.name}
                              </div>
                            </TableCell>
                            <TableCell>{employee.email}</TableCell>
                            <TableCell>
                              <span className={cn("flex items-center gap-1.5 text-sm font-medium", roleConfig.color)}>
                                <RoleIcon className="h-4 w-4" />
                                {roleConfig.label}
                              </span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <span
                                className={cn(
                                  "text-xs px-2 py-1 rounded-full font-medium",
                                  employee.is_Active
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-700"
                                )}
                              >
                                {employee.is_Active ? "Active" : "Inactive"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button variant="ghost" size="sm" onClick={() => handleViewEmployee(employee)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {isAdmin() && (
                                  <Button variant="ghost" size="sm" onClick={() => handleEditEmployee(employee)}>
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

        {/* Add Employee Tab - ADMIN ONLY */}
        {isAdmin() && (
          <TabsContent value="add">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add New Employee
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Employee Picture Upload */}
                <div className="mb-6">
                  <Label className="mb-2 block">Employee Photo</Label>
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

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input
                      value={String(addForm.name || "")}
                      onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={String(addForm.email || "")}
                      onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                      placeholder="john@company.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Password *</Label>
                    <Input
                      type="password"
                      value={String(addForm.password || "")}
                      onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                      placeholder="********"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role *</Label>
                    <Select
                      value={String(addForm.role)}
                      onValueChange={(value) => setAddForm({ ...addForm, role: value, Permissions: value === "ADMIN" ? ALL_PERMISSIONS : [] })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="EMPLOYEE">Employee</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {addForm.role !== "ADMIN" && (
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Permissions</Label>
                      <div className="border rounded-lg p-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {ALL_PERMISSIONS.map((perm) => (
                            <label key={perm} className="flex items-center gap-2 cursor-pointer text-sm">
                              <input
                                type="checkbox"
                                checked={(addForm.Permissions as string[])?.includes(perm)}
                                onChange={(e) => togglePermission(perm, e.target.checked, "add")}
                                className="rounded border-border"
                              />
                              {perm.replace(/_/g, " ")}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  {addForm.role === "ADMIN" && (
                    <div className="sm:col-span-2">
                      <p className="text-sm text-muted-foreground bg-green-50 text-green-700 px-3 py-2 rounded-lg">
                        ✓ Admin role has all permissions by default.
                      </p>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex justify-end">
                  <Button onClick={handleAddEmployee} disabled={addEmployeeMutation.isPending}>
                    {addEmployeeMutation.isPending ? (
                      <>
                        <Spinner className="h-4 w-4 mr-2" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Employee
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* View Employee Sheet */}
      <Sheet open={isViewOpen} onOpenChange={setIsViewOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Employee Details</SheetTitle>
            <SheetDescription>Complete information about the employee</SheetDescription>
          </SheetHeader>
          {selectedEmployee && (
            <div className="mt-6 space-y-6">
              <div className="flex items-center gap-4">
                {selectedEmployee.picture ? (
                  <div className="h-16 w-16 rounded-full overflow-hidden border border-border flex-shrink-0">
                    <img
                      src={selectedEmployee.picture}
                      alt={selectedEmployee.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">{selectedEmployee.name?.charAt(0)}</span>
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold">{selectedEmployee.name}</h3>
                  <p className="text-muted-foreground">{selectedEmployee.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Role" value={selectedEmployee.role} />
                <InfoItem label="Status" value={selectedEmployee.is_Active ? "Active" : "Inactive"} />
              </div>
              {selectedEmployee.Permissions && selectedEmployee.Permissions.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Permissions</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedEmployee.Permissions.map((perm) => (
                      <span key={perm} className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                        {perm.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Edit Employee Dialog - ADMIN ONLY */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="w-full h-full sm:h-auto sm:max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>Update employee details. Only admins can edit.</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="grid gap-4 mt-4">
              {/* Picture upload in edit dialog */}
              <div>
                <Label className="mb-2 block">Employee Photo</Label>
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
                <Label>Name</Label>
                <Input
                  value={editForm.name || ""}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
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
                <Label>New Password <span className="text-xs text-muted-foreground">(leave blank to keep current)</span></Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={(editForm as any).password || ""}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value } as any)}
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={editForm.role}
                  onValueChange={(value) => setEditForm({ ...editForm, role: value as Employee["role"], Permissions: value === "ADMIN" ? ALL_PERMISSIONS : (editForm.Permissions || []) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="EMPLOYEE">Employee</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={editForm.is_Active ? "true" : "false"}
                  onValueChange={(value) => setEditForm({ ...editForm, is_Active: value === "true" })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {editForm.role !== "ADMIN" ? (
                <div className="space-y-2">
                  <Label>Permissions</Label>
                  <div className="border rounded-lg p-3">
                    <div className="grid grid-cols-2 gap-2">
                      {ALL_PERMISSIONS.map((perm) => (
                        <label key={perm} className="flex items-center gap-2 cursor-pointer text-sm">
                          <input
                            type="checkbox"
                            checked={editForm.Permissions?.includes(perm) || false}
                            onChange={(e) => togglePermission(perm, e.target.checked, "edit")}
                            className="rounded border-border"
                          />
                          {perm.replace(/_/g, " ")}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground bg-green-50 text-green-700 px-3 py-2 rounded-lg">
                  ✓ Admin role has all permissions by default.
                </p>
              )}
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateEmployee} disabled={updateEmployeeMutation.isPending}>
                  {updateEmployeeMutation.isPending ? (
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
      <p className="text-sm font-medium capitalize">{value || "-"}</p>
    </div>
  );
}

export default function EmployeesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <Spinner className="h-8 w-8" />
        </div>
      }
    >
      <EmployeesContent />
    </Suspense>
  );
}
