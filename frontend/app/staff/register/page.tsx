'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { Eye, EyeOff, FlaskConical, CheckCircle2 } from 'lucide-react';

export default function StaffRegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'LECTURER', staffId: '', department: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/staff/register', form);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Unable to submit your application. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <Navbar />
      <main className="flex justify-center px-4 py-10 sm:py-14">
        <section className="card w-full max-w-xl p-6 sm:p-8">
          <div className="mb-6 text-center">
            <FlaskConical className="mx-auto mb-3 h-10 w-10 text-primary-600" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">Staff registration</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">Apply for a lecturer or technologist account.</p>
          </div>
          {submitted ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
              <h2 className="text-xl font-semibold text-slate-900 dark:text-zinc-100">Application submitted</h2>
              <p className="mt-3 text-slate-600 dark:text-zinc-300">Your verification is under review.</p>
              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">You can sign in after an administrator approves your application.</p>
              <Link href="/login" className="btn-primary mt-6 inline-flex">Go to login</Link>
            </div>
          ) : (
            <>
              {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Account type</label>
                  <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="LECTURER">Lecturer</option>
                    <option value="TECHNOLOGIST">Technologist</option>
                  </select>
                </div>
                <div><label className="label">Full name</label><input className="input" required maxLength={120} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} autoComplete="name" /></div>
                <div><label className="label">Official email</label><input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></div>
                <div><label className="label">Staff ID</label><input className="input" required value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} /></div>
                <div><label className="label">Department</label><input className="input" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
                <div>
                  <label className="label">Create password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} className="input w-full pr-12" required minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">At least 10 characters. Your password is never displayed in the application review list.</p>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Submitting application…' : 'Submit for verification'}</button>
              </form>
            </>
          )}
          <p className="mt-6 text-center text-sm text-slate-500 dark:text-zinc-400">Are you a student? <Link href="/register" className="font-medium text-primary-600 hover:underline">Student registration</Link></p>
          <p className="mt-2 text-center text-sm text-slate-500 dark:text-zinc-400">Already approved? <Link href="/login" className="font-medium text-primary-600 hover:underline">Sign in</Link></p>
        </section>
      </main>
    </div>
  );
}
