import Navbar from '@/components/Navbar';

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-slate-200 ${className}`} />;
}

export function PageLoadingSkeleton({ variant = 'cards' }: { variant?: 'cards' | 'rows' | 'dashboard' }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Loading page">
        <SkeletonBlock className="mb-3 h-8 w-56" />
        <SkeletonBlock className="mb-8 h-4 w-72 max-w-full" />
        {variant === 'dashboard' && <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="card p-5"><SkeletonBlock className="h-4 w-24 mb-4" /><SkeletonBlock className="h-8 w-16" /></div>)}</div>}
        {variant === 'cards' ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card p-5"><SkeletonBlock className="h-5 w-2/3 mb-4" /><SkeletonBlock className="h-3 w-1/2 mb-3" /><SkeletonBlock className="h-3 w-4/5 mb-6" /><SkeletonBlock className="h-4 w-1/3" /></div>)}</div>
        ) : (
          <div className="card p-5 space-y-5">{Array.from({ length: variant === 'dashboard' ? 5 : 6 }).map((_, i) => <div key={i} className="flex gap-4 items-center"><SkeletonBlock className="h-10 w-10 shrink-0 rounded-full" /><div className="flex-1"><SkeletonBlock className="h-4 w-1/3 mb-2" /><SkeletonBlock className="h-3 w-2/3" /></div><SkeletonBlock className="h-6 w-20" /></div>)}</div>
        )}
      </main>
    </div>
  );
}
