export default function TopupLoading() {
  return (
    <div className="animate-pulse">
      <div className="border-b border-border-subtle bg-surface/90">
        <div className="mx-auto max-w-[1440px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-5 h-4 w-36 rounded bg-white/8" />
          <div className="flex items-center gap-5">
            <div className="h-24 w-24 shrink-0 rounded-2xl bg-white/10 sm:h-28 sm:w-28" />
            <div className="flex-1 space-y-2.5">
              <div className="h-6 w-52 max-w-full rounded-lg bg-white/10" />
              <div className="h-4 w-32 rounded bg-white/8" />
              <div className="flex gap-4 pt-1">
                <div className="h-4 w-24 rounded bg-white/6" />
                <div className="h-4 w-24 rounded bg-white/6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
              <div className="mb-5 space-y-2">
                <div className="h-5 w-44 rounded bg-white/10" />
                <div className="h-3 w-64 max-w-full rounded bg-white/6" />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-44 rounded-xl border border-border-subtle bg-white/5"
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
              <div className="mb-4 h-5 w-48 rounded bg-white/10" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-18 rounded-xl border border-border-subtle bg-white/5"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
              <div className="h-5 w-36 rounded bg-white/10" />
              <div className="h-10 w-full rounded-full bg-white/8" />
              <div className="h-10 w-full rounded-full bg-white/8" />
              <div className="h-10 w-full rounded-xl bg-white/10" />
            </div>

            <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-xl bg-white/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-white/10" />
                  <div className="h-3 w-1/2 rounded bg-white/6" />
                </div>
              </div>
              <div className="space-y-2.5 border-y border-border-subtle py-4">
                <div className="h-3.5 w-full rounded bg-white/6" />
                <div className="h-3.5 w-full rounded bg-white/6" />
                <div className="h-3.5 w-2/3 rounded bg-white/6" />
              </div>
              <div className="h-12 w-full rounded-xl bg-white/10" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
