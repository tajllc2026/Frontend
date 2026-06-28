"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { dashboardApi, companiesApi, workersApi, employeesApi, companyPaymentsApi } from "@/lib/api";
import { extractArray } from "@/lib/pagination-helpers";
import { useAuth } from "@/providers/auth-provider";
import type { PaginatedCompanyPaymentResponse, CompanyPayment } from "@/types";
import {
  Users,
  Building2,
  TrendingUp,
  TrendingDown,
  UserCheck,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DashboardPage() {
  const { user, canAccess, isAdmin } = useAuth();
  const router = useRouter();
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());

  // Redirect users without COMPANY_OVERVIEW permission to the welcome page
  const hasOverviewAccess = user?.role === "ADMIN" || (user?.Permissions || []).includes("COMPANY_OVERVIEW");
  
  useEffect(() => {
    if (user && !hasOverviewAccess) {
      router.replace("/dashboard/welcome");
    }
  }, [user, hasOverviewAccess, router]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats", yearFilter],
    queryFn: () => dashboardApi.getStats(yearFilter),
    enabled: canAccess("COMPANY_OVERVIEW"),
    retry: false,
  });

  // Fetch worker summary stats from dedicated lightweight endpoint
  const { data: workerSummary } = useQuery<{ totalWorkers: number; active: number; inactive: number }>({
    queryKey: ["workerSummary"],
    queryFn: () => workersApi.getWorkerSummary(),
    enabled: canAccess("MANAGE_WORKERS"),
    retry: false,
  });

  const { data: companyPaymentsResponse } = useQuery<PaginatedCompanyPaymentResponse>({
    queryKey: ["company-payments-recent", yearFilter],
    queryFn: () => companyPaymentsApi.getAll(undefined, yearFilter, 1, 10000),
    enabled: canAccess("MANAGE_PAYMENTS"),
    retry: false,
  });
  const companyPayments: CompanyPayment[] = extractArray<CompanyPayment>(companyPaymentsResponse);

  // Fetch company stats from dedicated lightweight endpoint
  const { data: companyStats } = useQuery<{ totalCompanies: number }>({
    queryKey: ["companyStats"],
    queryFn: () => companiesApi.getCompanyStats(),
    enabled: canAccess("MANAGE_COMPANY"),
    retry: false,
  });

  // Fetch employee stats from dedicated lightweight endpoint
  const { data: employeeStats } = useQuery<{ total: number; activeEmployee: number; totalAdmin: number; totalEmployee: number }>({
    queryKey: ["employeeStats"],
    queryFn: () => employeesApi.getEmployeeStats(),
    enabled: canAccess("MANAGE_EMPLOYEES"),
    retry: false,
  });

  // Calculate stats from dedicated endpoints
  const totalWorkers = workerSummary?.totalWorkers ?? 0;
  const activeWorkers = workerSummary?.active ?? 0;
  const totalCompanies = companyStats?.totalCompanies ?? 0;

  const { totalRevenue, totalWorkerExpense, totalInternalExpense, profitLoss, monthlyData } = useMemo(() => {
    let rev = 0;
    let workerExp = 0;
    let internalExp = 0;
    let profit = 0;
    let chartData: any[] = [];

    if (stats) {
      const { income, workerExpenses, internalExpenses } = stats;

      rev = (income || []).reduce((sum, item) => sum + (item.amount || 0), 0);
      workerExp = (workerExpenses || []).reduce((sum, item) => sum + (item.amount || 0), 0);
      internalExp = (internalExpenses || []).reduce((sum, item) => sum + (item.amount || 0), 0);

      profit = rev - workerExp - internalExp;

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthMap = new Map();

      months.forEach((m) => monthMap.set(m.toLowerCase(), { month: m, income: 0, workerExpense: 0, internalExpense: 0 }));

      const addAmount = (arr: any[] | undefined, key: "income" | "workerExpense" | "internalExpense") => {
        (arr || []).forEach(item => {
          if (!item.month) return;
          const m = item.month.toLowerCase().substring(0, 3);
          if (monthMap.has(m)) {
            monthMap.get(m)[key] += (item.amount || 0);
          }
        });
      };

      addAmount(income, "income");
      addAmount(workerExpenses, "workerExpense");
      addAmount(internalExpenses, "internalExpense");

      chartData = Array.from(monthMap.values());
    } else {
      chartData = [
        { month: "Jan", income: 0, workerExpense: 0, internalExpense: 0 },
        { month: "Feb", income: 0, workerExpense: 0, internalExpense: 0 },
        { month: "Mar", income: 0, workerExpense: 0, internalExpense: 0 },
        { month: "Apr", income: 0, workerExpense: 0, internalExpense: 0 },
        { month: "May", income: 0, workerExpense: 0, internalExpense: 0 },
        { month: "Jun", income: 0, workerExpense: 0, internalExpense: 0 },
      ];
    }
    return { totalRevenue: rev, totalWorkerExpense: workerExp, totalInternalExpense: internalExp, profitLoss: profit, monthlyData: chartData };
  }, [stats]);



  const statCards = [
    {
      label: "Total Workers",
      value: totalWorkers,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/5",
      change: "+12%",
      trend: "up",
    },
    {
      label: "Active Workers",
      value: activeWorkers,
      icon: UserCheck,
      color: "text-green-600",
      bg: "bg-green-50",
      change: "+8%",
      trend: "up",
    },
    {
      label: "Client Companies",
      value: totalCompanies,
      icon: Building2,
      color: "text-secondary",
      bg: "bg-secondary/10",
      change: "+3",
      trend: "up",
    },
    {
      label: "Profit/Loss",
      value: `${profitLoss.toLocaleString()} AED`,
      icon: profitLoss >= 0 ? TrendingUp : TrendingDown,
      color: profitLoss >= 0 ? "text-green-600" : "text-red-600",
      bg: profitLoss >= 0 ? "bg-green-50" : "bg-red-50",
      change: profitLoss >= 0 ? "+15%" : "-5%",
      trend: profitLoss >= 0 ? "up" : "down",
    },
  ];



  // Get the 6 most recent company payments (sorted by createdAt descending)
  const recentCompanyPayments = useMemo(() => {
    if (!companyPayments.length) return [];
    return [...companyPayments]
      .slice(0, 6);
  }, [companyPayments]);

  if (statsLoading) {
    return (
      <div className="space-y-8">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="skeleton-bar h-7 w-56" />
            <div className="skeleton-bar h-4 w-80" style={{ animationDelay: '0.15s' }} />
          </div>
          <div className="skeleton-bar h-9 w-40" style={{ animationDelay: '0.2s' }} />
        </div>

        {/* 4 Summary Cards Skeleton */}
        <div className="grid md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-card-inner p-5">
                <div className="flex items-center gap-3">
                  <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12, animationDelay: `${i * 0.1}s` }} />
                  <div className="space-y-2 flex-1">
                    <div className="skeleton-bar h-3 w-24" style={{ animationDelay: `${i * 0.1}s` }} />
                    <div className="skeleton-bar h-6 w-32" style={{ animationDelay: `${i * 0.1 + 0.05}s` }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Revenue Chart + Worker Distribution Skeleton */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 skeleton-card">
            <div className="skeleton-card-inner p-6 space-y-4">
              <div className="space-y-2">
                <div className="skeleton-bar h-5 w-52" />
                <div className="skeleton-bar h-3 w-72" style={{ animationDelay: '0.1s' }} />
              </div>
              <div className="h-[300px] flex items-end gap-3 pt-6 pb-2 px-2">
                {[65, 45, 80, 55, 70, 40, 60, 75, 50, 85, 35, 55].map((h, i) => (
                  <div key={i} className="flex-1 flex gap-0.5 items-end h-full">
                    <div className="skeleton-bar flex-1" style={{ height: `${h}%`, animationDelay: `${i * 0.05}s` }} />
                    <div className="skeleton-bar flex-1" style={{ height: `${h * 0.6}%`, animationDelay: `${i * 0.05 + 0.1}s` }} />
                    <div className="skeleton-bar flex-1" style={{ height: `${h * 0.3}%`, animationDelay: `${i * 0.05 + 0.2}s` }} />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="skeleton-bar h-3 w-3 rounded-full" />
                    <div className="skeleton-bar h-3 w-20" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="skeleton-card">
            <div className="skeleton-card-inner p-6 space-y-4">
              <div className="space-y-2">
                <div className="skeleton-bar h-5 w-40" />
                <div className="skeleton-bar h-3 w-28" style={{ animationDelay: '0.1s' }} />
              </div>
              <div className="h-[200px] flex items-center justify-center">
                <div className="skeleton-bar h-40 w-40 rounded-full" />
              </div>
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="skeleton-bar h-3 w-3 rounded-full" />
                      <div className="skeleton-bar h-3 w-20" />
                    </div>
                    <div className="skeleton-bar h-3 w-8" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 Stat Cards Skeleton */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-card-inner p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="skeleton-bar h-3 w-24" />
                  <div className="skeleton-bar h-9 w-9" style={{ borderRadius: 8 }} />
                </div>
                <div className="flex items-end justify-between">
                  <div className="skeleton-bar h-7 w-16" />
                  <div className="skeleton-bar h-3 w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Company Payments Skeleton */}
        <div className="skeleton-card">
          <div className="skeleton-card-inner p-6 space-y-4">
            <div className="space-y-2">
              <div className="skeleton-bar h-5 w-64" />
              <div className="skeleton-bar h-3 w-48" style={{ animationDelay: '0.1s' }} />
            </div>
            <div className="space-y-0">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between py-3" style={{ borderBottom: i < 5 ? '1px solid #f0f0f0' : 'none' }}>
                  <div className="flex items-center gap-3">
                    <div className="skeleton-bar h-10 w-10 rounded-full" />
                    <div className="space-y-1.5">
                      <div className="skeleton-bar h-3 w-28" />
                      <div className="skeleton-bar h-2.5 w-40" style={{ animationDelay: '0.1s' }} />
                    </div>
                  </div>
                  <div className="space-y-1.5 text-right">
                    <div className="skeleton-bar h-3 w-24 ml-auto" />
                    <div className="skeleton-bar h-2.5 w-20 ml-auto" style={{ animationDelay: '0.1s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here is an overview of your company operations
          </p>
        </div>

        {canAccess("COMPANY_OVERVIEW") && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground ">Financial Year:</span>
            <select
              className="border rounded-md px-3 py-1.5 text-sm bg-background hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              {Array.from({ length: new Date().getFullYear() - 2024 + 1 }, (_, i) => {
                const year = (new Date().getFullYear() - i).toString();
                return <option key={year} value={year}>{year}</option>;
              })}
            </select>
          </div>
        )}
      </motion.div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
        >
          <Card className="bg-primary/5 border-primary/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Income</p>
                  <p className="text-xl font-bold text-foreground">
                    {totalRevenue.toLocaleString()} AED
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <Card className="border-orange-200/50" style={{ backgroundColor: "rgba(230, 126, 34, 0.05)" }}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(230, 126, 34, 0.1)" }}>
                  <Users className="h-6 w-6" style={{ color: "#e67e22" }} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Worker Expense</p>
                  <p className="text-xl font-bold text-foreground">
                    {totalWorkerExpense.toLocaleString()} AED
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45 }}
        >
          <Card className="bg-red-50/50 border-red-200/50">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-red-100 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Internal Expense</p>
                  <p className="text-xl font-bold text-foreground">
                    {totalInternalExpense.toLocaleString()} AED
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <Card
            className={cn(
              profitLoss >= 0
                ? "bg-green-50/50 border-green-200/50"
                : "bg-red-50/50 border-red-200/50"
            )}
          >
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center",
                    profitLoss >= 0 ? "bg-green-100" : "bg-red-100"
                  )}
                >
                  {profitLoss >= 0 ? (
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  ) : (
                    <TrendingDown className="h-6 w-6 text-red-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Net Profit</p>
                  <p
                    className={cn(
                      "text-xl font-bold",
                      profitLoss >= 0 ? "text-green-600" : "text-red-600"
                    )}
                  >
                    {profitLoss >= 0 ? "+" : ""}
                    {profitLoss.toLocaleString()} AED
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Revenue Overview */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue vs Expenditure Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Revenue vs Expenditure</CardTitle>
              <CardDescription>
                Monthly financial overview for the current year
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      className="text-xs"
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      className="text-xs"
                      tickFormatter={(value) => `${value / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) =>
                        `${value.toLocaleString()} AED`
                      }
                    />
                    <Bar
                      dataKey="income"
                      fill="hsl(var(--primary))"
                      radius={[4, 4, 0, 0]}
                      name="Income"
                    />
                    <Bar
                      dataKey="workerExpense"
                      fill="#e67e22"
                      radius={[4, 4, 0, 0]}
                      name="Worker Expense"
                    />
                    <Bar
                      dataKey="internalExpense"
                      fill="#e74c3c"
                      radius={[4, 4, 0, 0]}
                      name="Internal Expense"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <span className="text-sm text-muted-foreground">Income</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: "#e67e22" }} />
                  <span className="text-sm text-muted-foreground">
                    Worker Expense
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: "#e74c3c" }} />
                  <span className="text-sm text-muted-foreground">
                    Internal Expense
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>



        {/* Staff Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-lg">Staff Overview</CardTitle>
              <CardDescription>Workers & employees summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Total Workers</p>
                      <p className="text-xs text-muted-foreground">All registered workers</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold">{totalWorkers}</p>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <UserCheck className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Active Workers</p>
                      <p className="text-xs text-muted-foreground">Currently deployed</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-green-600">{activeWorkers}</p>
                </div>
                {employeeStats && (
                  <>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50/50">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Users className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Employees</p>
                          <p className="text-xs text-muted-foreground">Active system users</p>
                        </div>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">{employeeStats.activeEmployee}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: "rgba(230, 126, 34, 0.05)" }}>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "rgba(230, 126, 34, 0.1)" }}>
                          <Building2 className="h-5 w-5" style={{ color: "#e67e22" }} />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Client Companies</p>
                          <p className="text-xs text-muted-foreground">Registered companies</p>
                        </div>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: "#e67e22" }}>{totalCompanies}</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <div
                    className={cn(
                      "flex items-center justify-center h-9 w-9 rounded-lg",
                      card.bg
                    )}
                  >
                    <card.icon className={cn("h-4.5 w-4.5", card.color)} />
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-bold text-foreground">
                    {card.value}
                  </p>
                  <div
                    className={cn(
                      "flex items-center gap-0.5 text-xs font-medium",
                      card.trend === "up" ? "text-green-600" : "text-red-600"
                    )}
                  >
                    {card.trend === "up" ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {card.change}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      

      {/* Recent Company Payments to Owner */}
      {recentCompanyPayments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Company Payments to Owner</CardTitle>
              <CardDescription>
                Latest company payments received
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {recentCompanyPayments.map((payment) => {
                  const companyName =
                    typeof payment.company_id === "object" && payment.company_id
                      ? payment.company_id.companyName
                      : payment.companyInfo?.companyName || "—";
                  return (
                    <div
                      key={payment._id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center">
                          <DollarSign className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {companyName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payment.month} {payment.year} · {payment.paymentMode}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-green-600">
                          +{payment.amount.toLocaleString()} AED
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(payment.dateofPayment).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
