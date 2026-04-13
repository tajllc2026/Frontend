import type { User, Permission } from "@/types";

// Check if user can access a specific section
export function canAccess(user: User | null, section: Permission): boolean {
  if (!user) return false;

  // Admin can access everything
  if (user.role === "ADMIN") return true;

  // Check if user has the specific permission
  return user.Permissions?.includes(section) ?? false;
}

// Check if user is admin
export function isAdmin(user: User | null): boolean {
  return user?.role === "ADMIN";
}

// Check if user can edit (only admins can edit)
export function canEdit(user: User | null): boolean {
  return isAdmin(user);
}

// Check if user can delete (only admins can delete)
export function canDelete(user: User | null): boolean {
  return isAdmin(user);
}

// Get accessible sections for sidebar
export function getAccessibleSections(user: User | null): Permission[] {
  if (!user) return [];

  if (user.role === "ADMIN") {
    return [
      "COMPANY_OVERVIEW",
      "MANAGE_WORKERS",
      "MANAGE_EMPLOYEES",
      "MANAGE_PAYMENTS",
      "MANAGE_COMPANY",
    ];
  }

  return user.Permissions || [];
}

// Permission labels for UI
export const permissionLabels: Record<Permission, string> = {
  COMPANY_OVERVIEW: "Company Overview",
  MANAGE_WORKERS: "Manage Workers",
  MANAGE_EMPLOYEES: "Manage Employees",
  MANAGE_PAYMENTS: "Manage Payments",
  MANAGE_COMPANY: "Manage Company",
};

// All available permissions
export const allPermissions: Permission[] = [
  "COMPANY_OVERVIEW",
  "MANAGE_WORKERS",
  "MANAGE_EMPLOYEES",
  "MANAGE_PAYMENTS",
  "MANAGE_COMPANY",
];

// Alias for canAccess (used in some components)
export const hasPermission = canAccess;

