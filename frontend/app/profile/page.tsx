'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { authApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

export default function ProfilePage() {
  const { user, isAuthenticated, loading, refreshProfile } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!loading && !isAuthenticated) router.replace('/login'); }, [loading, isAuthenticated, router]);
  useEffect(() => { if (user) setFullName(user.fullName); }, [user]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setMessage('');
    try { await authApi.updateProfile(fullName); await refreshProfile(); setMessage('Profile updated.'); }
    catch (error: any) { setMessage(error.response?.data?.message || 'Could not update profile.'); }
    finally { setSaving(false); }
  };
  if (loading) return <div className="min-h-screen bg-[var(--app-bg)]"><Navbar /><PageLoadingSkeleton variant="cards" /></div>;
  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="mx-auto max-w-xl px-4 py-8"><h1 className="mb-6 text-2xl font-bold">My profile</h1><form onSubmit={submit} className="card space-y-4 p-6"><label className="block"><span className="label">Full name</span><input className="input" required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} /></label><div><p className="label">Email</p><p>{user?.email}</p></div><div><p className="label">Role</p><p>{user?.role}</p></div>{message && <p role="status" className="text-sm">{message}</p>}<button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></form></main></div>;
}

