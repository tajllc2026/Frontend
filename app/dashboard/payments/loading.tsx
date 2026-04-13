"use client";

export default function Loading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="skeleton-bar h-7 w-56" />
        <div className="skeleton-bar h-4 w-80" />
      </div>

      {/* Tabs */}
      <div className="skeleton-bar h-12 w-full" style={{ borderRadius: 8 }} />

      {/* Sub-header + button */}
      <div className="flex justify-between items-center">
        <div className="skeleton-bar h-5 w-64" />
        <div className="skeleton-bar h-9 w-44" style={{ borderRadius: 8 }} />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="skeleton-bar h-10 flex-1" style={{ borderRadius: 8 }} />
        <div className="flex gap-2">
          <div className="skeleton-bar h-10 w-[140px]" style={{ borderRadius: 8 }} />
          <div className="skeleton-bar h-10 w-[120px]" style={{ borderRadius: 8 }} />
        </div>
      </div>

      {/* Table */}
      <div className="skeleton-card">
        <div className="skeleton-card-inner p-0">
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
              <div className="skeleton-bar h-3 w-24" />
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-5 w-16" style={{ borderRadius: 999 }} />
              <div className="skeleton-bar h-3 w-24" />
              <div className="skeleton-bar h-3 w-20" />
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
