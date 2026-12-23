export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-[1440px] animate-pulse space-y-6 px-3.5 py-7 sm:space-y-8 sm:px-6 sm:py-9 lg:px-8">
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-white/10" />
          <div className="space-y-2">
            <div className="h-5 w-44 rounded bg-white/10" />
            <div className="h-3.5 w-56 rounded bg-white/6" />
          </div>
        </div>
        <div className="hidden gap-8 sm:flex">
          <div className="h-10 w-24 rounded bg-white/6" />
          <div className="h-10 w-28 rounded bg-white/6" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-5"
          >
            <div className="h-3.5 w-28 rounded bg-white/8" />
            <div className="h-8 w-32 rounded bg-white/10" />
            <div className="h-3 w-44 rounded bg-white/6" />
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl border border-border-subtle bg-surface p-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-20 rounded-xl border border-border-subtle bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}
