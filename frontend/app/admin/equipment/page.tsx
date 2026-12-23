'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';
import { equipmentApi, labApi } from '@/lib/api';

export default function AdminEquipmentPage() {
  const { isAuthenticated, isTech, loading: authLoading } = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);
  const [labForm, setLabForm] = useState({ name: '', code: '', building: '', floor: '', capacity: '', description: '' });
  const [form, setForm] = useState({
    name: '', serialNumber: '', category: '', laboratoryId: '', location: '', description: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isTech)) router.push('/login');
  }, [authLoading, isAuthenticated, isTech, router]);

  const load = () => {
    Promise.all([equipmentApi.getAll(), labApi.getAll()])
      .then(([eq, lb]) => {
        setEquipment(eq.data.data);
        setLabs(lb.data.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isTech) load();
  }, [isTech]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await equipmentApi.create(form);
      setShowForm(false);
      setForm({ name: '', serialNumber: '', category: '', laboratoryId: '', location: '', description: '' });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateLab = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await labApi.create({ ...labForm, capacity: labForm.capacity ? Number(labForm.capacity) : undefined });
      setLabForm({ name: '', code: '', building: '', floor: '', capacity: '', description: '' });
      setShowLabForm(false);
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create laboratory');
    } finally { setSaving(false); }
  };

  const handleUpdate = async (id: string, data: Record<string, string>) => {
    try { await equipmentApi.update(id, data); load(); }
    catch (err: any) { alert(err.response?.data?.message || 'Failed to update equipment'); }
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
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Manage Equipment</h1>
          <div className="flex gap-2"><button onClick={() => setShowLabForm(!showLabForm)} className="btn-secondary">{showLabForm ? 'Close lab form' : 'Add Laboratory'}</button><button onClick={() => setShowForm(!showForm)} className="btn-primary">{showForm ? 'Cancel' : 'Add Equipment'}</button></div>
        </div>

        {showLabForm && <form onSubmit={handleCreateLab} className="card p-6 mb-6 space-y-4"><h2 className="text-lg font-semibold">Create laboratory</h2><div className="grid sm:grid-cols-2 gap-4">{(['name', 'code', 'building', 'floor', 'capacity', 'description'] as const).map((field) => <label key={field} className="block"><span className="label">{field === 'code' ? 'Lab code' : field.charAt(0).toUpperCase() + field.slice(1)}</span><input className="input" required={field === 'name' || field === 'code'} type={field === 'capacity' ? 'number' : 'text'} min={field === 'capacity' ? 1 : undefined} value={labForm[field]} onChange={(e) => setLabForm({ ...labForm, [field]: e.target.value })} /></label>)}</div><button className="btn-primary" disabled={saving}>Create laboratory</button></form>}

        {showForm && (
          <form onSubmit={handleCreate} className="card p-6 mb-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Name</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Serial Number</label>
                <input className="input" required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} />
              </div>
              <div>
                <label className="label">Category</label>
                <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div>
                <label className="label">Laboratory</label>
                <select className="input" required value={form.laboratoryId} onChange={(e) => setForm({ ...form, laboratoryId: e.target.value })}>
                  <option value="">Select…</option>
                  {labs.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Create Equipment'}
            </button>
          </form>
        )}

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Serial</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Lab</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {equipment.map((eq) => (
                <tr key={eq.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{eq.name}</td>
                  <td className="px-4 py-3 text-slate-600">{eq.serialNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{eq.laboratory?.name}</td>
                  <td className="px-4 py-3"><select className="input w-auto" aria-label={`Status for ${eq.name}`} value={eq.status} onChange={(e) => handleUpdate(eq.id, { status: e.target.value })}>{['AVAILABLE', 'UNDER_MAINTENANCE', 'FAULTY', 'RETIRED'].map((status) => <option key={status}>{status}</option>)}</select></td>
                  <td className="px-4 py-3"><select className="input w-auto" aria-label={`Condition for ${eq.name}`} value={eq.condition} onChange={(e) => handleUpdate(eq.id, { condition: e.target.value })}>{['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'DAMAGED'].map((condition) => <option key={condition}>{condition}</option>)}</select></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

