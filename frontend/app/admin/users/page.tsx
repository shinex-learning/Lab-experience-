'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { authApi } from '@/lib/api';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';

export default function UsersPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const load = () => authApi.users().then((response) => setUsers(response.data.data)).finally(() => setLoading(false));
  useEffect(() => { if (!authLoading && (!isAuthenticated || user?.role !== 'ADMIN')) router.replace('/dashboard'); }, [authLoading, isAuthenticated, user, router]);
  useEffect(() => { if (user?.role === 'ADMIN') load().catch(() => { setMessage('Could not load users.'); setLoading(false); }); }, [user]);
  const changeStatus = async (id: string, status: string) => {
    try { await authApi.setUserStatus(id, status); await load(); }
    catch (error: any) { setMessage(error.response?.data?.message || 'Could not update account.'); }
  };
  if (authLoading || loading) return <div className="min-h-screen bg-[var(--app-bg)]"><Navbar /><PageLoadingSkeleton variant="rows" /></div>;
  return <div className="min-h-screen bg-slate-50 dark:bg-[#071426]"><Navbar /><main className="mx-auto max-w-6xl px-4 py-8"><h1 className="mb-5 text-2xl font-bold">User management</h1>{message && <p role="status" className="mb-4 text-sm text-red-700">{message}</p>}{<div className="card overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b bg-slate-50"><tr>{['Name', 'Email', 'Role', 'Staff ID / Matric No.', 'Department', 'Status', 'Review'].map((heading) => <th key={heading} className="px-4 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y">{users.map((item) => <tr key={item.id}><td className="px-4 py-3">{item.fullName}</td><td className="px-4 py-3">{item.email}</td><td className="px-4 py-3">{item.role}</td><td className="px-4 py-3">{item.matricNumber || item.staffId || '—'}</td><td className="px-4 py-3">{item.department || '—'}</td><td className="px-4 py-3">{item.status === 'INACTIVE' && ['LECTURER', 'TECHNOLOGIST'].includes(item.role) ? 'Verification under review' : item.status}</td><td className="px-4 py-3">{item.id === user?.id ? 'Current account' : <select className="input w-auto" value={item.status} aria-label={`Review account for ${item.fullName}`} onChange={(e) => changeStatus(item.id, e.target.value)}>{['INACTIVE', 'ACTIVE', 'BARRED'].map((status) => <option key={status} value={status}>{status === 'ACTIVE' ? 'Approve / Activate' : status === 'INACTIVE' ? 'Keep pending' : 'Bar account'}</option>)}</select>}</td></tr>)}</tbody></table></div>}</main></div>;
}

