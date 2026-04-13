"use client";

export default function Loading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="skeleton-bar h-7 w-52" />
        <div className="skeleton-bar h-4 w-72" />
      </div>

      {/* 4 Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-card-inner p-4 flex items-center gap-4">
              <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12 }} />
              <div className="space-y-2">
                <div className="skeleton-bar h-3 w-20" />
                <div className="skeleton-bar h-7 w-10" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />

      {/* Search */}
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
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
              <div className="skeleton-bar h-8 w-8 rounded-full flex-shrink-0" />
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-3 w-36" />
              <div className="skeleton-bar h-3 w-16" />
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
