'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { faultApi, equipmentApi } from '@/lib/api';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

export default function FaultsPage() {
  const { isAuthenticated, isTech, loading: authLoading } = useAuth();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [faults, setFaults] = useState<any[]>([]);
  const [equipmentId, setEquipmentId] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('MEDIUM');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [items, reports] = await Promise.all([
      equipmentApi.getAll(),
      isTech ? faultApi.getAll() : faultApi.my(),
    ]);
    setEquipment(items.data.data);
    setFaults(reports.data.data);
    setLoading(false);
  }, [isTech]);

  useEffect(() => {
    if (isAuthenticated) load().catch(() => { setMessage('Could not load fault data. Please try again.'); setLoading(false); });
  }, [isAuthenticated, load]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      await faultApi.report({ equipmentId, description, severity });
      setDescription('');
      setMessage('Fault report submitted.');
      if (isTech) await load();
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Could not submit the report.');
    }
  };

  const update = async (id: string, status: string) => {
    try { await faultApi.update(id, { status }); await load(); }
    catch (error: any) { setMessage(error.response?.data?.message || 'Could not update fault status.'); }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-[var(--app-bg)]"><Navbar /><PageLoadingSkeleton variant="rows" /></div>;
  if (!isAuthenticated) return <div className="min-h-screen bg-slate-50"><Navbar /><p className="py-24 text-center">Sign in to report a fault.</p></div>;

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="mx-auto max-w-5xl px-4 py-8">
    <h1 className="mb-6 text-2xl font-bold text-slate-900">Equipment faults</h1>
    {message && <p role="status" className="mb-4 rounded-lg border border-slate-200 bg-white p-3 text-sm">{message}</p>}
    <form onSubmit={submit} className="card mb-8 space-y-4 p-5">
      <h2 className="text-lg font-semibold">Report damaged or faulty equipment</h2>
      <label className="block"><span className="label">Equipment</span><select className="input" required value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)}><option value="">Select equipment</option>{equipment.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.serialNumber}</option>)}</select></label>
      <label className="block"><span className="label">Severity</span><select className="input" value={severity} onChange={(e) => setSeverity(e.target.value)}>{['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((level) => <option key={level}>{level}</option>)}</select></label>
      <label className="block"><span className="label">What happened?</span><textarea className="input min-h-24" required maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
      <button className="btn-primary" type="submit">Submit fault report</button>
    </form>
    <section><h2 className="mb-3 text-lg font-semibold">{isTech ? 'Reported faults' : 'Your fault report history'}</h2>{faults.length === 0 ? <p className="text-sm text-slate-500">No fault reports yet.</p> : <div className="space-y-3">{faults.map((fault) => <article key={fault.id} className="card p-4"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{fault.equipment?.name} · {fault.severity}</h3><p className="text-sm text-slate-600">{fault.description}</p><p className="mt-1 text-xs text-slate-500">{isTech ? `${fault.reportedBy?.fullName} · ` : ''}{new Date(fault.createdAt).toLocaleString()}</p></div><div className="flex items-center gap-2"><span className="badge bg-slate-100 text-slate-700">{fault.status}</span>{isTech && fault.status !== 'RESOLVED' && fault.status !== 'CLOSED' && <select aria-label={`Update status for ${fault.equipment?.name}`} className="input w-auto" value="" onChange={(e) => e.target.value && update(fault.id, e.target.value)}><option value="">Update status</option>{['UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((status) => <option key={status}>{status}</option>)}</select>}</div></div></article>)}</div>}</section>
  </main></div>;
}

