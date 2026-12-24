export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200 dark:bg-[#203b5b] ${className}`}
    />
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5 shadow-sm">
      <SkeletonBlock className="mb-4 h-5 w-2/3" />
      <SkeletonBlock className="mb-3 h-3 w-1/2" />
      <SkeletonBlock className="mb-6 h-3 w-4/5" />
      <SkeletonBlock className="h-4 w-1/3" />
    </div>
  );
}

export function PageLoadingSkeleton({ variant = 'cards' }: { variant?: 'cards' | 'rows' | 'dashboard' }) {
  return (
    <div className="min-h-[60vh] bg-[var(--app-bg)]" aria-label="Loading" aria-busy="true">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <SkeletonBlock className="mb-3 h-8 w-56" />
          <SkeletonBlock className="h-4 w-72 max-w-full" />
        </div>

        {variant === 'dashboard' && (
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] p-5">
                <SkeletonBlock className="mb-4 h-4 w-24" />
                <SkeletonBlock className="h-8 w-16" />
              </div>
            ))}
          </div>
        )}

        {variant === 'cards' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] px-5">
            {Array.from({ length: variant === 'dashboard' ? 5 : 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 border-b border-[var(--app-border)] py-5 last:border-b-0">
                <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <SkeletonBlock className="mb-2 h-4 w-1/3 max-w-56" />
                  <SkeletonBlock className="h-3 w-2/3 max-w-80" />
                </div>
                <SkeletonBlock className="h-7 w-20 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
