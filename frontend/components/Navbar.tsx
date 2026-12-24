'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, FlaskConical, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

export default function Navbar() {
  const { user, logout, isAuthenticated, isTech, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('scenario12-theme');
    const shouldUseDark = savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);
  }, []);

  const goBack = () => {
    const previousPage = document.referrer;
    if (previousPage) {
      try {
        if (new URL(previousPage).origin === window.location.origin) {
          router.back();
          return;
        }
      } catch {
        // Use the safe in-app fallback when the referrer cannot be parsed.
      }
    }
    router.push(isAuthenticated ? '/dashboard' : '/');
  };

  const toggleTheme = () => {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme);
    window.localStorage.setItem('scenario12-theme', nextTheme ? 'dark' : 'light');
  };

  const links = loading ? [] : isAuthenticated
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
    <nav className="sticky top-0 z-50 border-b border-[#d8e5f5] bg-white/95 backdrop-blur-xl supports-[backdrop-filter]:bg-white/85 dark:border-[#1b3553] dark:bg-[#071426]/95">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[76px] items-center justify-between">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {pathname !== '/' && (
              <button type="button" onClick={goBack} aria-label="Go back" title="Back" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d8e5f5] bg-white text-[#315a83] transition hover:bg-[#edf5ff] dark:border-[#294866] dark:bg-[#10233a] dark:text-[#c7e0ff] dark:hover:bg-[#173654]">
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <Link href="/" className="flex min-w-0 items-center gap-3 text-[#16395f] dark:text-white">
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#c7dcf5] bg-[#eaf3ff] text-[#286fbe] dark:border-[#294d73] dark:bg-[#102b49] dark:text-[#9bcaff]">
              <FlaskConical className="h-6 w-6" />
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-[#e8b84b] dark:border-[#071426]" />
            </span>
            <span className="min-w-0">
              <span className="block text-lg font-extrabold leading-tight sm:text-xl">Scenario 12</span>
              <span className="block max-w-[175px] text-[11px] font-semibold leading-tight text-[#647b98] dark:text-[#9bb1cb] sm:max-w-none">Equipment Booking</span>
            </span>
            </Link>
          </div>
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={clsx('rounded-lg px-3 py-2 text-sm font-medium transition-colors', pathname.startsWith(l.href) ? 'bg-[#eaf3ff] text-[#245f9e] dark:bg-[#15395f] dark:text-[#b4d7ff]' : 'text-[#5e7189] hover:bg-[#f1f6fc] dark:text-[#c0cee0] dark:hover:bg-[#112b47]')}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <button type="button" onClick={toggleTheme} className="rounded-lg border border-[#d8e5f5] p-2 text-[#526b89] transition hover:bg-[#eef5fd] dark:border-[#294866] dark:text-[#c2d5ec] dark:hover:bg-[#132f4e]" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} title={darkMode ? 'Light mode' : 'Dark mode'}>
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            {!loading && isAuthenticated ? (
              <>
                <span className="text-sm text-[#5e7189] dark:text-[#c0cee0]">{user?.fullName}{' '}<span className="text-xs text-[#8da0b8]">({user?.role})</span></span>
                <button onClick={logout} className="btn-secondary py-1.5 text-sm"><LogOut className="h-4 w-4" />Logout</button>
              </>
            ) : !loading ? (
              <div className="flex items-center gap-2">
                <Link href="/register" className="rounded-lg bg-[#2f83ed] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#216fd2]">Register</Link>
                <Link href="/login" className="rounded-lg border border-[#c8d9ed] px-4 py-2 text-sm font-bold text-[#244d79] transition hover:bg-[#edf5ff] dark:border-[#315477] dark:text-[#c7e0ff] dark:hover:bg-[#122e4c]">Sign in</Link>
              </div>
            ) : null}
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button type="button" onClick={toggleTheme} className="rounded-lg p-2 text-[#526b89] hover:bg-[#eef5fd] dark:text-[#c2d5ec] dark:hover:bg-[#132f4e]" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button className="rounded-lg p-2 text-[#294866] hover:bg-[#eef5fd] dark:text-[#c2d5ec] dark:hover:bg-[#132f4e]" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-[#d8e5f5] bg-white px-4 py-3 dark:border-[#1b3553] dark:bg-[#071426] md:hidden">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={clsx('block rounded-lg border-l-4 px-3 py-3 text-sm font-semibold transition-colors', active ? 'border-[#3988ed] bg-[#eaf3ff] text-[#1f5e9f] dark:border-[#70b2ff] dark:bg-[#15395f] dark:text-[#c7e0ff]' : 'border-transparent text-[#405975] hover:bg-[#f1f6fc] dark:text-[#c0cee0] dark:hover:bg-[#112b47]')}>{l.label}</Link>;
          })}
          {!loading && isAuthenticated ? (
            <button onClick={logout} className="w-full px-3 py-2 text-left text-sm text-red-600">Logout</button>
          ) : !loading ? (
            <>
              <Link href="/register" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold text-[#245f9e] dark:text-[#9bcaff]">Register</Link>
              <Link href="/login" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold text-[#245f9e] dark:text-[#9bcaff]">Sign in</Link>
            </>
          ) : null}
        </div>
      )}
    </nav>
  );
}
