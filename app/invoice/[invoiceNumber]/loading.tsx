export default function InvoiceLoading() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-3.5 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 h-4 w-36 rounded bg-surface" />
      <div className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-5">
          <div className="space-y-2">
            <div className="h-3 w-24 rounded bg-white/8" />
            <div className="h-6 w-48 rounded bg-white/10" />
          </div>
          <div className="h-8 w-36 rounded-full bg-white/10" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="h-20 rounded-xl bg-white/6" />
          <div className="h-20 rounded-xl bg-white/6" />
          <div className="h-20 rounded-xl bg-white/6" />
        </div>

        <div className="h-20 rounded-xl bg-white/8" />

        <div className="space-y-3 border-b border-border-subtle pb-5">
          <div className="h-4 w-full rounded bg-white/6" />
          <div className="h-4 w-full rounded bg-white/6" />
          <div className="h-4 w-3/4 rounded bg-white/6" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-11 rounded-xl bg-white/10" />
          <div className="h-11 rounded-xl bg-white/8" />
        </div>
      </div>
    </div>
  );
}
