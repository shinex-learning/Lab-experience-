'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { usePathname } from 'next/navigation';
import { FlaskConical, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

export default function Navbar() {
  const { user, logout, isAuthenticated, isTech } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('scenario12-theme');
    const shouldUseDark = savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);
  }, []);

  const toggleTheme = () => {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme);
    window.localStorage.setItem('scenario12-theme', nextTheme ? 'dark' : 'light');
  };

  const links = isAuthenticated
    ? [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/equipment', label: 'Equipment' },
        { href: '/bookings', label: 'My Bookings' },
        { href: '/faults', label: 'Report Fault' },
        { href: '/profile', label: 'Profile' },
        ...(user?.role === 'ADMIN' ? [{ href: '/admin/users', label: 'Users' }] : []),
        ...(isTech
          ? [
              { href: '/admin/bookings', label: 'Manage Bookings' },
              { href: '/admin/equipment', label: 'Manage Equipment' },
              { href: '/admin/reports', label: 'Reports' },
            ]
          : []),
      ]
    : [];

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-primary-700 dark:text-blue-400">
            <FlaskConical className="h-6 w-6" />
            <span>Scenario 12</span>
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={clsx('rounded-lg px-3 py-2 text-sm font-medium transition-colors', pathname.startsWith(l.href) ? 'bg-primary-50 text-primary-700 dark:bg-blue-950 dark:text-blue-300' : 'text-slate-600 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-800')}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <button type="button" onClick={toggleTheme} className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} title={darkMode ? 'Light mode' : 'Dark mode'}>
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600 dark:text-zinc-300">{user?.fullName}{' '}<span className="text-xs text-slate-400">({user?.role})</span></span>
                <button onClick={logout} className="btn-secondary py-1.5 text-sm"><LogOut className="h-4 w-4" />Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary py-1.5 text-sm">Login</Link>
                <Link href="/register" className="btn-primary py-1.5 text-sm">Register</Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button type="button" onClick={toggleTheme} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-slate-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={clsx('block rounded-lg border-l-4 px-3 py-3 text-sm font-semibold transition-colors', active ? 'border-primary-600 bg-primary-50 text-primary-800 dark:border-blue-400 dark:bg-blue-950/80 dark:text-blue-200' : 'border-transparent text-slate-700 hover:bg-slate-50 dark:text-zinc-200 dark:hover:bg-zinc-800')}>{l.label}</Link>;
          })}
          {isAuthenticated ? (
            <button onClick={logout} className="w-full px-3 py-2 text-left text-sm text-red-600">Logout</button>
          ) : (
            <div className="flex gap-2 pt-2"><Link href="/login" className="btn-secondary flex-1 text-center">Login</Link><Link href="/register" className="btn-primary flex-1 text-center">Register</Link></div>
          )}
        </div>
      )}
    </nav>
  );
}
