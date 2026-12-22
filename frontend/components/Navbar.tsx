'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { usePathname } from 'next/navigation';
import { FlaskConical, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

export default function Navbar() {
  const { user, logout, isAuthenticated, isTech } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-semibold text-primary-700">
            <FlaskConical className="w-6 h-6" />
            <span>Lab Experience</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  pathname.startsWith(l.href)
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600">
                  {user?.fullName}{' '}
                  <span className="text-xs text-slate-400">({user?.role})</span>
                </span>
                <button onClick={logout} className="btn-secondary text-sm py-1.5">
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm py-1.5">
                  Login
                </Link>
                <Link href="/register" className="btn-primary text-sm py-1.5">
                  Register
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {l.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <button onClick={logout} className="w-full text-left px-3 py-2 text-sm text-red-600">
              Logout
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="btn-secondary flex-1 text-center">
                Login
              </Link>
              <Link href="/register" className="btn-primary flex-1 text-center">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

