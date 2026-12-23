'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';
import { bookingApi } from '@/lib/api';

const statusColor: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ISSUED: 'bg-purple-100 text-purple-800',
  RETURNED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
};

export default function AdminBookingsPage() {
  const { isAuthenticated, isTech, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState<string | null>(null);
  const [returnData, setReturnData] = useState({ condition: 'GOOD', notes: '' });
  const [showReturn, setShowReturn] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isTech)) router.push('/login');
  }, [authLoading, isAuthenticated, isTech, router]);

  const load = useCallback(() => {
    bookingApi
      .all(filter || undefined)
      .then((res) => setBookings(res.data.data))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    if (isTech) load();
  }, [isTech, load]);

  const doAction = async (id: string, action: string, extra?: any) => {
    setActionId(id);
    try {
      if (action === 'approve') await bookingApi.approve(id);
      if (action === 'reject') await bookingApi.reject(id, extra);
      if (action === 'issue') await bookingApi.issue(id);
      if (action === 'return') await bookingApi.return(id, extra.condition, extra.notes);
      load();
      setShowReject(null);
      setShowReturn(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <PageLoadingSkeleton variant="cards" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Manage Bookings</h1>
          <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {['PENDING', 'APPROVED', 'ISSUED', 'RETURNED', 'REJECTED', 'CANCELLED'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{b.equipment?.name}</h3>
                  <p className="text-sm text-slate-500">
                    {b.user?.fullName} ({b.user?.role}) · {b.user?.matricNumber || b.user?.staffId}
                  </p>
                </div>
                <span className={`badge ${statusColor[b.status]}`}>{b.status}</span>
              </div>

              <div className="mt-3 grid sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Date</p>
                  <p className="font-medium">{new Date(b.bookingDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-slate-500">Time</p>
                  <p className="font-medium">{b.startTime} – {b.endTime}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-slate-500">Purpose</p>
                  <p className="font-medium">{b.purpose}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {b.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => doAction(b.id, 'approve')}
                      disabled={actionId === b.id}
                      className="btn-success text-sm py-1.5"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => setShowReject(b.id)}
                      className="btn-danger text-sm py-1.5"
                    >
                      Reject
                    </button>
                  </>
                )}
                {b.status === 'APPROVED' && (
                  <button
                    onClick={() => doAction(b.id, 'issue')}
                    disabled={actionId === b.id}
                    className="btn-primary text-sm py-1.5"
                  >
                    Issue Equipment
                  </button>
                )}
                {b.status === 'ISSUED' && (
                  <button
                    onClick={() => setShowReturn(b.id)}
                    className="btn-secondary text-sm py-1.5"
                  >
                    Record Return
                  </button>
                )}
              </div>

              {showReject === b.id && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg space-y-2">
                  <input
                    className="input"
                    placeholder="Rejection reason"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => doAction(b.id, 'reject', rejectReason)}
                      disabled={!rejectReason || actionId === b.id}
                      className="btn-danger text-sm py-1.5"
                    >
                      Confirm Reject
                    </button>
                    <button onClick={() => setShowReject(null)} className="btn-secondary text-sm py-1.5">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {showReturn === b.id && (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg space-y-2">
                  <select
                    className="input"
                    value={returnData.condition}
                    onChange={(e) => setReturnData({ ...returnData, condition: e.target.value })}
                  >
                    {['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'DAMAGED'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    className="input"
                    placeholder="Notes (optional)"
                    value={returnData.notes}
                    onChange={(e) => setReturnData({ ...returnData, notes: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => doAction(b.id, 'return', returnData)}
                      disabled={actionId === b.id}
                      className="btn-primary text-sm py-1.5"
                    >
                      Confirm Return
                    </button>
                    <button onClick={() => setShowReturn(null)} className="btn-secondary text-sm py-1.5">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

