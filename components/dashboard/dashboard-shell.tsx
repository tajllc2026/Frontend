"use client";

import React from "react";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Permission } from "@/types";
import {
  LayoutDashboard,
  Users,
  UserCog,
  CreditCard,
  Building2,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
    permission: "COMPANY_OVERVIEW",
  },
  {
    href: "/dashboard/workers",
    label: "Manage Workers",
    icon: Users,
    permission: "MANAGE_WORKERS",
  },
  {
    href: "/dashboard/employees",
    label: "Manage Employees",
    icon: UserCog,
    permission: "MANAGE_EMPLOYEES",
  },
  {
    href: "/dashboard/companies",
    label: "Manage Company",
    icon: Building2,
    permission: "MANAGE_COMPANY",
  },
  {
    href: "/dashboard/payments",
    label: "Manage Payments",
    icon: CreditCard,
    permission: "MANAGE_PAYMENTS",
  },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, canAccess, isAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Filter nav items based on permissions
  const accessibleNavItems = navItems.filter((item) => canAccess(item.permission));

  const currentPage = accessibleNavItems.find((item) =>
    pathname === "/dashboard"
      ? item.href === "/dashboard"
      : pathname.startsWith(item.href) && item.href !== "/dashboard"
  );

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-foreground hover:bg-muted rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Image
            src="/logo2.avif"
            alt="TRTS"
            width={32}
            height={22}
            style={{ width: "auto", height: "auto" }}
            className="rounded-md"
            unoptimized
          />
          <span className="font-bold text-sm text-primary">TRTS Portal</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-xs px-2 py-1 rounded-full font-medium",
              isAdmin()
                ? "bg-primary/10 text-primary"
                : "bg-secondary/10 text-secondary"
            )}
          >
            {user?.role}
          </span>
        </div>
      </header>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col bg-background border-r border-border z-40">
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <Link href="/dashboard">
          <div className="px-6 py-5 border-b border-border">
            <div className="flex items-center gap-3">
              <Image
                src="/logo2.avif"
                alt="TRTS Logo"
                width={40}
                height={27}
                style={{ width: "auto", height: "auto" }}
                className="rounded-md"
                unoptimized
              />
              <div>
                <p className="font-bold text-sm text-primary leading-tight">
                  TAJ AL RAWNAQ
                </p>
                <p className="text-xs text-muted-foreground leading-tight">
                  Technical Services LLC.
                </p>
              </div>
            </div>
          </div>
            </Link>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
            <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Main Menu
            </p>
            {accessibleNavItems.map((item) => {
              const isActive =
                pathname === "/dashboard"
                  ? item.href === "/dashboard"
                  : pathname.startsWith(item.href) &&
                    item.href !== "/dashboard";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User Info */}
          <div className="px-3 py-4 border-t border-border">
            <div className="flex items-center gap-3 px-3 py-2 mb-2">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                {user?.picture ? (
                  <Image
                    src={user.picture}
                    alt={user?.name || "User"}
                    width={36}
                    height={36}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold text-primary">
                    {user?.name?.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user?.name}
                </p>
                <div className="flex items-center gap-1.5">
                  {isAdmin() && <Shield className="h-3 w-3 text-primary" />}
                  <p
                    className={cn(
                      "text-xs capitalize",
                      isAdmin() ? "text-primary font-medium" : "text-muted-foreground"
                    )}
                  >
                    {user?.role}
                  </p>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground bg-transparent"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-foreground/20 z-50"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 left-0 w-72 bg-background border-r border-border z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                <div className="flex items-center gap-3">
                  <Image
                    src="/logo2.avif"
                    alt="TRTS"
                    width={36}
                    height={25}
                    style={{ width: "auto", height: "auto" }}
                    className="rounded-md"
                    unoptimized
                  />
                  <div>
                    <p className="font-bold text-sm text-primary">
                      TAJ AL RAWNAQ
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Technical Services
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 text-muted-foreground hover:text-foreground rounded-lg"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
                <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Main Menu
                </p>
                {accessibleNavItems.map((item) => {
                  const isActive =
                    pathname === "/dashboard"
                      ? item.href === "/dashboard"
                      : pathname.startsWith(item.href) &&
                        item.href !== "/dashboard";
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <item.icon className="h-4.5 w-4.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="px-3 py-4 border-t border-border">
                <div className="flex items-center gap-3 px-3 py-2 mb-2">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                    {user?.picture ? (
                      <Image
                        src={user.picture}
                        alt={user?.name || "User"}
                        width={36}
                        height={36}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-bold text-primary">
                        {user?.name?.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {user?.name}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {isAdmin() && <Shield className="h-3 w-3 text-primary" />}
                      <p
                        className={cn(
                          "text-xs capitalize",
                          isAdmin()
                            ? "text-primary font-medium"
                            : "text-muted-foreground"
                        )}
                      >
                        {user?.role}
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full justify-start gap-2 bg-transparent"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="lg:pl-64 pt-[57px] lg:pt-0">
        <div className="p-6 lg:p-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
            <Link
              href={isAdmin() ? "/dashboard" : "/dashboard/welcome"}
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            {currentPage && currentPage.href !== "/dashboard" && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-foreground font-medium">
                  {currentPage.label}
                </span>
              </>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
