'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { bookingApi, reportApi, equipmentApi } from '@/lib/api';
import { Calendar, FlaskConical, Clock, CheckCircle, AlertTriangle, Package } from 'lucide-react';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

const statusColor: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ISSUED: 'bg-purple-100 text-purple-800',
  RETURNED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
};

export default function DashboardPage() {
  const { user, loading: authLoading, isAuthenticated, isTech } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const load = async () => {
      try {
        if (isTech) {
          const [dash, allBookings] = await Promise.all([
            reportApi.dashboard(),
            bookingApi.all(),
          ]);
          setSummary(dash.data.data);
          setBookings(allBookings.data.data.slice(0, 8));
        } else {
          const res = await bookingApi.my();
          setBookings(res.data.data.slice(0, 8));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAuthenticated, isTech]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <PageLoadingSkeleton variant="dashboard" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.fullName}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {user?.role} · {user?.matricNumber || user?.staffId}
          </p>
        </div>

        {isTech && summary && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Equipment', value: summary.totalEquipment, icon: FlaskConical, color: 'text-primary-600' },
              { label: 'Available', value: summary.availableEquipment, icon: Package, color: 'text-emerald-600' },
              { label: 'Pending Approvals', value: summary.pendingBookings, icon: Clock, color: 'text-amber-600' },
              { label: 'Open Faults', value: summary.openFaults, icon: AlertTriangle, color: 'text-red-600' },
            ].map((s) => (
              <div key={s.label} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{s.label}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
                  </div>
                  <s.icon className={`w-8 h-8 ${s.color} opacity-80`} />
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {isTech ? 'Recent Bookings' : 'My Recent Bookings'}
          </h2>
          <Link href={isTech ? '/admin/bookings' : '/bookings'} className="text-sm text-primary-600 hover:underline">
            View all
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No bookings yet</p>
            {!isTech && (
              <Link href="/equipment" className="btn-primary mt-4 inline-flex">
                Browse Equipment
              </Link>
            )}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Equipment</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Time</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                    {isTech && <th className="text-left px-4 py-3 font-medium text-slate-600">User</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{b.equipment?.name}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {new Date(b.bookingDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {b.startTime} – {b.endTime}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${statusColor[b.status] || 'bg-slate-100'}`}>
                          {b.status}
                        </span>
                      </td>
                      {isTech && (
                        <td className="px-4 py-3 text-slate-600">{b.user?.fullName}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!isTech && (
          <div className="mt-8 flex gap-3">
            <Link href="/equipment" className="btn-primary">
              <FlaskConical className="w-4 h-4" />
              Browse Equipment
            </Link>
            <Link href="/bookings" className="btn-secondary">
              <CheckCircle className="w-4 h-4" />
              My Bookings
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

