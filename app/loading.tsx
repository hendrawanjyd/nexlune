export default function Loading() {
  return (
    <div className="mx-auto max-w-[1440px] animate-pulse space-y-8 px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="aspect-[21/9] w-full rounded-2xl border border-border-subtle bg-surface sm:aspect-[24/8]" />

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="h-6 w-44 rounded-lg bg-surface" />
          <div className="h-3.5 w-72 max-w-full rounded-md bg-surface/80" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3.5 rounded-2xl border border-border-subtle bg-surface p-3.5"
            >
              <div className="h-14 w-14 shrink-0 rounded-xl bg-white/8" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/6" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-xl bg-surface" />
          <div className="h-9 w-28 rounded-xl bg-surface" />
          <div className="h-9 w-24 rounded-xl bg-surface" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border-subtle bg-surface"
            >
              <div className="aspect-[3/4] w-full bg-white/6" />
              <div className="space-y-2 p-3">
                <div className="h-3.5 w-4/5 rounded bg-white/10" />
                <div className="h-2.5 w-1/2 rounded bg-white/6" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
