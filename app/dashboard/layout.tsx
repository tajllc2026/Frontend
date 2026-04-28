"use client";

import React, { useState } from "react"

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);

        // Google's generate_204 returns empty body - fastest possible check
        // mode: 'no-cors' avoids CORS errors, cache: 'no-store' prevents disk caching
        // When offline, fetch throws a TypeError which we catch below
        await fetch(`https://clients3.google.com/generate_204`, {
          method: "GET",
          mode: "no-cors",
          cache: "no-store",
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        setIsOnline(true);
      } catch {
        setIsOnline(false);
      }
    };

    // Check immediately
    checkConnection();

    // Poll every 5 seconds
    const interval = setInterval(checkConnection, 5000);

    // Native events for instant offline detection
    const handleOffline = () => setIsOnline(false);
    const handleOnline = () => checkConnection();

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30">
        {/* Desktop Sidebar Skeleton */}
        <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col bg-background border-r border-border z-40">
          <div className="flex flex-col h-full">
            <div className="px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="skeleton-bar h-10 w-10 flex-shrink-0" style={{ borderRadius: 8 }} />
                <div className="space-y-1.5 flex-1">
                  <div className="skeleton-bar h-3.5 w-28" />
                  <div className="skeleton-bar h-2.5 w-36" />
                </div>
              </div>
            </div>
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
              <div className="skeleton-bar h-3 w-20 mx-3 mb-2" />
              {[70, 110, 120, 110, 120].map((w, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="skeleton-bar h-[18px] w-[18px] flex-shrink-0" style={{ borderRadius: 4 }} />
                  <div className="skeleton-bar h-3.5" style={{ width: w }} />
                </div>
              ))}
            </nav>
            <div className="px-3 py-4 border-t border-border">
              <div className="flex items-center gap-3 px-3 py-2 mb-2">
                <div className="skeleton-bar h-9 w-9 flex-shrink-0 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <div className="skeleton-bar h-3 w-24" />
                  <div className="skeleton-bar h-2.5 w-14" />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Header Skeleton */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="skeleton-bar h-9 w-9" style={{ borderRadius: 8 }} />
            <div className="skeleton-bar h-8 w-8" style={{ borderRadius: 6 }} />
            <div className="skeleton-bar h-3.5 w-20" />
          </div>
          <div className="skeleton-bar h-5 w-14" style={{ borderRadius: 999 }} />
        </header>

        {/* Main Content Skeleton - Generic for all pages */}
        <main className="lg:pl-64 pt-[57px] lg:pt-0">
          <div className="p-6 lg:p-8 space-y-6">
            {/* Breadcrumb */}
            <div className="skeleton-bar h-3.5 w-20" />
            {/* Title + Subtitle */}
            <div className="space-y-2">
              <div className="skeleton-bar h-7 w-48" />
              <div className="skeleton-bar h-4 w-72" />
            </div>
            {/* Generic content bars */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-card-inner p-4 flex items-center gap-4">
                    <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12 }} />
                    <div className="space-y-2 flex-1">
                      <div className="skeleton-bar h-3 w-20" />
                      <div className="skeleton-bar h-6 w-12" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Tab placeholder */}
            <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />
            {/* Table placeholder */}
            <div className="skeleton-card">
              <div className="skeleton-card-inner p-0">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
                    <div className="skeleton-bar h-8 w-8 rounded-full flex-shrink-0" />
                    <div className="skeleton-bar h-3 w-24" />
                    <div className="skeleton-bar h-3 w-28" />
                    <div className="skeleton-bar h-3 w-16" />
                    <div className="skeleton-bar h-3 w-16 ml-auto" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div
      style={{
        filter: !isOnline ? "grayscale(100%)" : "none",
        pointerEvents: !isOnline ? "none" : "auto",
        transition: "filter 0.5s ease",
        userSelect: !isOnline ? "none" : "auto",
      }}
    >
      <DashboardShell>{children}</DashboardShell>
    </div>
  );
}
