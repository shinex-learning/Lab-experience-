'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';
import { reportApi } from '@/lib/api';

export default function ReportsPage() {
  const { isAuthenticated, isTech, loading: authLoading } = useAuth();
  const router = useRouter();
  const [dashboard, setDashboard] = useState<any>(null);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [faults, setFaults] = useState<any>(null);
  const [bookingReport, setBookingReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isTech)) router.push('/login');
  }, [authLoading, isAuthenticated, isTech, router]);

  useEffect(() => {
    if (!isTech) return;
    Promise.all([reportApi.dashboard(), reportApi.equipment(), reportApi.faults(), reportApi.bookings()])
      .then(([d, e, f, b]) => {
        setDashboard(d.data.data);
        setEquipment(e.data.data);
        setFaults(f.data.data);
        setBookingReport(b.data.data);
      })
      .finally(() => setLoading(false));
  }, [isTech]);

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
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Reports</h1>

        {dashboard && (
          <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Equipment', value: dashboard.totalEquipment },
              { label: 'Available', value: dashboard.availableEquipment },
              { label: 'Pending', value: dashboard.pendingBookings },
              { label: 'Active', value: dashboard.activeBookings },
              { label: 'Open Faults', value: dashboard.openFaults },
              { label: 'Users', value: dashboard.totalUsers },
            ].map((s) => (
              <div key={s.label} className="card p-4 text-center">
                <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        <h2 className="text-lg font-semibold mb-3">Equipment Utilization</h2>
        <div className="card overflow-hidden mb-8">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Equipment</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Lab</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Bookings</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Faults</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {equipment.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-medium">{e.name}</td>
                  <td className="px-4 py-3 text-slate-600">{e.laboratory}</td>
                  <td className="px-4 py-3">{e.status}</td>
                  <td className="px-4 py-3">{e.totalBookings}</td>
                  <td className="px-4 py-3">{e.totalFaults}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="text-lg font-semibold mb-3">Booking Report ({bookingReport?.total ?? 0} records)</h2>
        <div className="card overflow-x-auto mb-8"><table className="w-full min-w-[650px] text-sm"><thead className="bg-slate-50 border-b"><tr>{['Equipment', 'Requester', 'Date', 'Time', 'Status'].map((heading) => <th key={heading} className="text-left px-4 py-3 font-medium text-slate-600">{heading}</th>)}</tr></thead><tbody className="divide-y">{bookingReport?.records?.map((record: any) => <tr key={record.id}><td className="px-4 py-3">{record.equipment?.name}</td><td className="px-4 py-3">{record.user?.fullName}</td><td className="px-4 py-3">{new Date(record.bookingDate).toLocaleDateString()}</td><td className="px-4 py-3">{record.startTime} – {record.endTime}</td><td className="px-4 py-3">{record.status}</td></tr>)}</tbody></table></div>

        {faults && (
          <>
            <h2 className="text-lg font-semibold mb-3">Fault Summary ({faults.total} total)</h2>
            <div className="flex gap-3 mb-4">
              {faults.bySeverity?.map((s: any) => (
                <span key={s.severity} className="badge bg-slate-100 text-slate-700">
                  {s.severity}: {s.count}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

