'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { bookingApi } from '@/lib/api';
import { Calendar } from 'lucide-react';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

const statusColor: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ISSUED: 'bg-purple-100 text-purple-800',
  RETURNED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
};

export default function MyBookingsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  const load = () => {
    bookingApi
      .my()
      .then((res) => setBookings(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAuthenticated) load();
  }, [isAuthenticated]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this booking?')) return;
    setActionLoading(id);
    try {
      await bookingApi.cancel(id);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setActionLoading(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <PageLoadingSkeleton variant="rows" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">My Bookings</h1>

        {bookings.length === 0 ? (
          <div className="card p-12 text-center text-slate-500">
            <Calendar className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            You have no bookings yet
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{b.equipment?.name}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {b.equipment?.laboratory?.name} · {b.equipment?.location}
                    </p>
                  </div>
                  <span className={`badge ${statusColor[b.status]}`}>{b.status}</span>
                </div>

                <div className="mt-4 grid sm:grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">Date</p>
                    <p className="font-medium">{new Date(b.bookingDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Time</p>
                    <p className="font-medium">
                      {b.startTime} – {b.endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Purpose</p>
                    <p className="font-medium">{b.purpose}</p>
                  </div>
                </div>

                {b.rejectionReason && (
                  <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                    Rejection reason: {b.rejectionReason}
                  </p>
                )}

                {['PENDING', 'APPROVED'].includes(b.status) && (
                  <div className="mt-4">
                    <button
                      onClick={() => handleCancel(b.id)}
                      disabled={actionLoading === b.id}
                      className="btn-danger text-sm py-1.5"
                    >
                      {actionLoading === b.id ? 'Cancelling…' : 'Cancel Booking'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

