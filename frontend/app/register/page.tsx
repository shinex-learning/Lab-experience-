'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import { Eye, EyeOff, FlaskConical } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STUDENT',
    matricNumber: '',
    staffId: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authApi.register(form);
      await login(form.email, form.password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md p-8">
          <div className="text-center mb-6">
            <FlaskConical className="w-10 h-10 text-primary-600 mx-auto mb-3" />
            <h1 className="text-2xl font-bold text-slate-900">Student registration</h1>
          </div>
          {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} className="input w-full pr-12" required minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-primary-600" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Matriculation Number</label>
              <input className="input" required value={form.matricNumber} onChange={(e) => setForm({ ...form, matricNumber: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Creating account…' : 'Register'}</button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">Are you a lecturer or technologist?{' '}<Link href="/staff/register" className="text-primary-600 font-medium hover:underline">Apply as staff</Link></p>\n          <p className="mt-3 text-center text-sm text-slate-500">Already have an account?{' '}<Link href="/login" className="text-primary-600 font-medium hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
