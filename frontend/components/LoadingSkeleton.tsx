export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-slate-200 dark:bg-zinc-800 ${className}`} />;
}

export function PageLoadingSkeleton({ variant = 'cards' }: { variant?: 'cards' | 'rows' | 'dashboard' }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-label="Loading page" aria-busy="true">
        <SkeletonBlock className="mb-3 h-8 w-56" />
        <SkeletonBlock className="mb-8 h-4 w-72 max-w-full" />
        {variant === 'dashboard' && <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="card p-5"><SkeletonBlock className="mb-4 h-4 w-24" /><SkeletonBlock className="h-8 w-16" /></div>)}</div>}
        {variant === 'cards' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card p-5"><SkeletonBlock className="mb-4 h-5 w-2/3" /><SkeletonBlock className="mb-3 h-3 w-1/2" /><SkeletonBlock className="mb-6 h-3 w-4/5" /><SkeletonBlock className="h-4 w-1/3" /></div>)}</div>
        ) : (
          <div className="card space-y-5 p-5">{Array.from({ length: variant === 'dashboard' ? 5 : 6 }).map((_, i) => <div key={i} className="flex items-center gap-4"><SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" /><div className="flex-1"><SkeletonBlock className="mb-2 h-4 w-1/3" /><SkeletonBlock className="h-3 w-2/3" /></div><SkeletonBlock className="h-6 w-20" /></div>)}</div>
        )}
      </main>
    </div>
  );
}
