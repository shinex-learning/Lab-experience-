'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { groupMembersApi } from '@/lib/api';
import { Eye, EyeOff, LockKeyhole, Plus, Pencil, Trash2, LogOut, Users } from 'lucide-react';

type Member = { id: string; name: string; matricNumber: string };

export default function AdeshinaPage() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [token, setToken] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState('');
  const [matricNumber, setMatricNumber] = useState('');
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadMembers() {
    const response = await groupMembersApi.list();
    setMembers(response.data.data || []);
  }

  useEffect(() => { loadMembers().catch(() => setError('Could not load the member list.')); }, []);

  async function unlock(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { const response = await groupMembersApi.unlock(password); setToken(response.data.token); setPassword(''); }
    catch (e: any) { setError(e.response?.data?.message || 'Could not unlock member manager.'); }
    finally { setBusy(false); }
  }

  async function saveMember(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !matricNumber.trim() || !token) return;
    setBusy(true); setError('');
    try {
      if (editingId) await groupMembersApi.update(editingId, name.trim(), matricNumber.trim(), token);
      else await groupMembersApi.add(name.trim(), matricNumber.trim(), token);
      setName(''); setMatricNumber(''); setEditingId(''); await loadMembers();
    } catch (e: any) { setError(e.response?.data?.message || 'Could not save this member.'); }
    finally { setBusy(false); }
  }

  async function removeMember(id: string) {
    if (!token || !window.confirm('Remove this member from the homepage?')) return;
    setBusy(true); setError('');
    try { await groupMembersApi.remove(id, token); await loadMembers(); }
    catch (e: any) { setError(e.response?.data?.message || 'Could not remove this member.'); }
    finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        <div className="card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center"><Users /></div>
            <div><h1 className="text-2xl font-bold text-slate-900">Group 12 Member Manager</h1><p className="text-sm text-slate-500">Add each member&apos;s full name and matriculation number.</p></div>
          </div>
          {error && <p role="alert" className="my-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}
          {!token ? (
            <form onSubmit={unlock} className="mt-6 space-y-4">
              <label className="block text-sm font-medium text-slate-700">Manager password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="input w-full pr-12" placeholder="Enter the private password" required autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-primary-600" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <button disabled={busy} className="btn-primary w-full justify-center"><LockKeyhole className="w-4 h-4" />{busy ? 'Checking...' : 'Unlock member manager'}</button>
            </form>
          ) : (
            <>
              <form onSubmit={saveMember} className="mt-6 grid sm:grid-cols-2 gap-3">
                <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Full name" maxLength={120} required />
                <input value={matricNumber} onChange={(e) => setMatricNumber(e.target.value)} className="input" placeholder="Matriculation number" maxLength={40} required />
                <button disabled={busy} className="btn-primary justify-center sm:col-span-2"><Plus className="w-4 h-4" />{editingId ? 'Update member' : 'Add member'}</button>
                {editingId && <button type="button" onClick={() => { setEditingId(''); setName(''); setMatricNumber(''); }} className="btn-secondary sm:col-span-2">Cancel edit</button>}
              </form>
              <div className="mt-8">
                <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-slate-900">Homepage members</h2><button onClick={() => setToken('')} className="text-sm text-slate-500 flex items-center gap-1"><LogOut className="w-4 h-4" />Lock</button></div>
                {members.length === 0 ? <p className="text-sm text-slate-500 py-5">No members added yet.</p> : <ul className="divide-y divide-slate-100">
                  {members.map((member) => <li key={member.id} className="py-3 flex items-center justify-between gap-3">
                    <div><p className="font-medium text-slate-800">{member.name}</p><p className="text-xs text-slate-500">Matric No: {member.matricNumber}</p></div>
                    <span className="flex gap-2"><button onClick={() => { setEditingId(member.id); setName(member.name); setMatricNumber(member.matricNumber); }} className="p-2 rounded-lg hover:bg-slate-100" aria-label={`Edit ${member.name}`}><Pencil className="w-4 h-4" /></button><button onClick={() => removeMember(member.id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50" aria-label={`Remove ${member.name}`}><Trash2 className="w-4 h-4" /></button></span>
                  </li>)}
                </ul>}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
