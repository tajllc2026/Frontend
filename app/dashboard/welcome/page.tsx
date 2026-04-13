"use client";

import { motion } from "motion/react";
import { useAuth } from "@/providers/auth-provider";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Building2,
  CreditCard,
  Shield,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import type { Permission } from "@/types";

const quickLinks: {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
  color: string;
  bg: string;
}[] = [
  {
    href: "/dashboard/workers",
    label: "Manage Workers",
    description: "View and manage worker profiles, documents, and assignments",
    icon: Users,
    permission: "MANAGE_WORKERS",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    href: "/dashboard/companies",
    label: "Manage Companies",
    description: "View company details and registrations",
    icon: Building2,
    permission: "MANAGE_COMPANY",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    href: "/dashboard/payments",
    label: "Manage Payments",
    description: "Track payments, expenditures, and financial records",
    icon: CreditCard,
    permission: "MANAGE_PAYMENTS",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    href: "/dashboard/employees",
    label: "Manage Employees",
    description: "View employee accounts and permissions",
    icon: Shield,
    permission: "MANAGE_EMPLOYEES",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

export default function WelcomePage() {
  const { user, canAccess } = useAuth();

  const accessibleLinks = quickLinks.filter((link) =>
    canAccess(link.permission)
  );

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/90 to-primary p-8 text-primary-foreground"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-secondary" />
            <span className="text-sm font-medium text-primary-foreground/80">
              {greeting()}
            </span>
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome, {user?.name || "Employee"}! 👋
          </h1>
          <p className="text-primary-foreground/70 max-w-lg">
            You are logged in as an <strong>{user?.role}</strong>. Use the quick
            links below to navigate to sections you have been granted access to.
          </p>
        </div>
      </motion.div>

      {/* Quick Access Cards */}
      {accessibleLinks.length > 0 ? (
        <>
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-1">
              Your Quick Access
            </h2>
            <p className="text-sm text-muted-foreground">
              Navigate to the sections you have permission to access
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {accessibleLinks.map((link, index) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.08 }}
              >
                <Link href={link.href}>
                  <Card className="hover:shadow-lg hover:border-primary/20 transition-all duration-300 cursor-pointer group h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={`h-11 w-11 rounded-xl ${link.bg} flex items-center justify-center`}
                        >
                          <link.icon
                            className={`h-5 w-5 ${link.color}`}
                          />
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </div>
                      <CardTitle className="text-base mt-2">
                        {link.label}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {link.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="py-12 text-center">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No Sections Assigned
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Your admin has not yet granted you access to any sections.
                Please contact your administrator to get the required
                permissions.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Permissions Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Permissions</CardTitle>
            <CardDescription>
              These are the permissions assigned to your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(user?.Permissions || []).length > 0 ? (
                user?.Permissions?.map((perm) => (
                  <span
                    key={perm}
                    className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium"
                  >
                    {perm.replace(/_/g, " ")}
                  </span>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No permissions assigned yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
