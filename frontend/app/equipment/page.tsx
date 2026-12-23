'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { equipmentApi, labApi } from '@/lib/api';
import { FlaskConical, MapPin, Search, Trash2 } from 'lucide-react';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

const statusBadge: Record<string, string> = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800',
  BOOKED: 'bg-blue-100 text-blue-800',
  ISSUED: 'bg-purple-100 text-purple-800',
  UNDER_MAINTENANCE: 'bg-amber-100 text-amber-800',
  FAULTY: 'bg-red-100 text-red-800',
  RETIRED: 'bg-slate-100 text-slate-600',
};

export default function EquipmentPage() {
  const { isAuthenticated, isTech, loading: authLoading } = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [filter, setFilter] = useState({ laboratoryId: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    Promise.all([equipmentApi.getAll(), labApi.getAll()])
      .then(([eq, lb]) => {
        setEquipment(eq.data.data);
        setLabs(lb.data.data);
      })
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleDelete = async (item: any) => {
    const confirmed = window.confirm(`Remove ${item.name}? If it has active bookings, it will be retired instead of permanently deleted.`);
    if (!confirmed) return;
    setDeletingId(item.id);
    setActionMessage('');
    try {
      await equipmentApi.delete(item.id);
      setEquipment((current) => current.filter((entry) => entry.id !== item.id));
      setActionMessage(`${item.name} has been removed from the equipment list. If it had active bookings, it was retired to preserve booking records.`);
    } catch (error: any) {
      setActionMessage(error.response?.data?.message || 'Could not remove this equipment. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteLab = async (lab: any) => {
    const confirmed = window.confirm(`Delete laboratory “${lab.name}”? This is only possible after all equipment assigned to it has been deleted.`);
    if (!confirmed) return;
    setDeletingId(`lab-${lab.id}`);
    setActionMessage('');
    try {
      await labApi.delete(lab.id);
      setLabs((current) => current.filter((entry) => entry.id !== lab.id));
      setActionMessage(`${lab.name} was deleted.`);
    } catch (error: any) {
      setActionMessage(error.response?.data?.message || 'Could not delete this laboratory. Remove its equipment first.');
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = equipment.filter((e) => {
    if (filter.laboratoryId && e.laboratoryId !== filter.laboratoryId) return false;
    if (filter.search) {
      const q = filter.search.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        e.serialNumber.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q)
      );
    }
    return true;
  });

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Laboratory Equipment</h1>
        </div>

        {actionMessage && <div role="status" className="mb-4 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">{actionMessage}</div>}

        {isTech && (
          <section className="card p-5 mb-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h2 className="font-semibold text-slate-900">Manage Laboratories</h2>
                <p className="text-sm text-slate-500">Remove test laboratories you added by mistake. A laboratory must be empty first.</p>
              </div>
              <span className="text-xs text-slate-500">{labs.length} total</span>
            </div>
            {labs.length === 0 ? <p className="text-sm text-slate-500">No laboratories found.</p> : (
              <div className="divide-y divide-slate-200">
                {labs.map((lab) => (
                  <div key={lab.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 truncate">{lab.name}</p>
                      <p className="text-xs text-slate-500">{lab.code}{lab.building ? ` · ${lab.building}` : ''}</p>
                    </div>
                    <button type="button" disabled={deletingId === `lab-${lab.id}`} onClick={() => handleDeleteLab(lab)}
                      className="btn btn-danger text-xs shrink-0" aria-label={`Delete laboratory ${lab.name}`}>
                      <Trash2 className="h-4 w-4" />
                      {deletingId === `lab-${lab.id}` ? 'Deleting…' : 'Delete lab'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Search equipment…"
              value={filter.search}
              onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            />
          </div>
          <select
            className="input w-auto"
            value={filter.laboratoryId}
            onChange={(e) => setFilter({ ...filter, laboratoryId: e.target.value })}
          >
            <option value="">All Laboratories</option>
            {labs.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="card p-12 text-center text-slate-500">
            <FlaskConical className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            No equipment found
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((eq) => (
              <div key={eq.id} className="card p-5 hover:border-primary-300 hover:shadow-md transition-all">
                <Link href={`/equipment/${eq.id}`} className="block">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-slate-900 leading-snug">{eq.name}</h3>
                    <span className={`badge shrink-0 ml-2 ${statusBadge[eq.status] || 'bg-slate-100'}`}>
                      {eq.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{eq.serialNumber}</p>
                  {eq.category && <p className="text-xs text-slate-400 mb-3">{eq.category}</p>}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5" />
                    {eq.laboratory?.name} · {eq.location}
                  </div>
                  <div className="mt-3 text-xs text-slate-400">
                    Condition: <span className="text-slate-600 font-medium">{eq.condition}</span>
                  </div>
                </Link>
                {isTech && (
                  <div className="mt-4 border-t border-slate-200 pt-3 flex justify-end">
                    <button type="button" disabled={deletingId === eq.id} onClick={() => handleDelete(eq)}
                      className="btn btn-danger text-xs" aria-label={`Remove ${eq.name}`}>
                      <Trash2 className="h-4 w-4" />
                      {deletingId === eq.id ? 'Removing…' : 'Delete equipment'}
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

