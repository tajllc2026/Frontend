"use client";

export default function Loading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="skeleton-bar h-7 w-48" />
        <div className="skeleton-bar h-4 w-72" style={{ animationDelay: '0.1s' }} />
      </div>

      {/* 3 Stats Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-card-inner p-4 flex items-center gap-4">
              <div className="skeleton-bar h-12 w-12 flex-shrink-0" style={{ borderRadius: 12 }} />
              <div className="space-y-2">
                <div className="skeleton-bar h-3 w-24" />
                <div className="skeleton-bar h-7 w-12" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="skeleton-bar h-12 w-full max-w-md" style={{ borderRadius: 8 }} />

      {/* Filters */}
      <div className="skeleton-card">
        <div className="skeleton-card-inner p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex flex-1 gap-2">
              <div className="skeleton-bar h-10 w-[170px]" style={{ borderRadius: 8 }} />
              <div className="skeleton-bar h-10 flex-1" style={{ borderRadius: 8 }} />
            </div>
            <div className="flex gap-2">
              <div className="skeleton-bar h-10 w-[140px]" style={{ borderRadius: 8 }} />
              <div className="skeleton-bar h-10 w-[160px]" style={{ borderRadius: 8 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="skeleton-card">
        <div className="skeleton-card-inner p-0">
          <div className="flex items-center gap-4 px-4 py-3 border-b border-border/50">
            <div className="skeleton-bar h-3 w-24" />
            <div className="skeleton-bar h-3 w-28" />
            <div className="skeleton-bar h-3 w-28 hidden md:block" />
            <div className="skeleton-bar h-3 w-20" />
            <div className="skeleton-bar h-3 w-16" />
            <div className="skeleton-bar h-3 w-16 ml-auto" />
          </div>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border/30">
              <div className="flex items-center gap-3 w-24">
                <div className="skeleton-bar h-8 w-8 rounded-full flex-shrink-0" />
                <div className="skeleton-bar h-3 w-16" />
              </div>
              <div className="skeleton-bar h-3 w-24" />
              <div className="skeleton-bar h-3 w-32 hidden md:block" />
              <div className="skeleton-bar h-3 w-20" />
              <div className="skeleton-bar h-5 w-14" style={{ borderRadius: 999 }} />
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
