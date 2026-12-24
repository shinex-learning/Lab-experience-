'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { FlaskConical, CalendarDays, ClipboardCheck, Wrench, Users, FileDown, ArrowRight } from 'lucide-react';
import { SkeletonBlock } from '@/components/LoadingSkeleton';

type GroupMember = { id: string; name: string; matricNumber: string };

const features = [
  { icon: FlaskConical, title: 'Equipment catalogue', description: 'Explore laboratory equipment, its condition, location and availability.' },
  { icon: CalendarDays, title: 'Equipment booking', description: 'Students and lecturers can request equipment for a chosen date and time.' },
  { icon: ClipboardCheck, title: 'Booking review', description: 'Booking requests are reviewed before equipment is issued.' },
  { icon: Wrench, title: 'Equipment care', description: 'Equipment records, returns and fault reports help keep laboratories organised.' },
];

export default function HomePage() {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);

  useEffect(() => {
    api.get('/group-members')
      .then((response) => setMembers(response.data.data || []))
      .catch(() => setMembers([]))
      .finally(() => setMembersLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b]">
      <Navbar />
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-100 text-slate-950 dark:border-zinc-800 dark:bg-[#101114] dark:text-white">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-blue-700 dark:text-blue-300">
              <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
              SEN 311 · SCENARIO 12
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
              Laboratory Equipment Booking <span className="text-blue-700 dark:text-blue-300">&amp; Management</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 dark:text-zinc-300 sm:text-lg">
              A simple digital system for students and lecturers to find laboratory equipment and request bookings, while supporting organised equipment management and reporting.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="inline-flex items-center rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-white dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Link href="/manual" className="group flex flex-col gap-5 rounded-2xl border-2 border-blue-200 bg-white p-6 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-blue-900/70 dark:bg-zinc-900 dark:hover:border-blue-700 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <FileDown className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">Free public guide</p>
              <h2 className="mt-1 text-xl font-extrabold leading-snug text-slate-950 dark:text-white sm:text-2xl">DOWNLOAD APPLICATION MANUAL (PDF)</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-zinc-400">Read what the system is for and how students, lecturers and laboratory staff use its main features.</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white transition group-hover:bg-blue-800 dark:bg-blue-600 dark:group-hover:bg-blue-500">Open Manual <ArrowRight className="ml-2 h-4 w-4" /></span>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">What the system does</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">Laboratory activities, organised in one place</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-950 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><Users className="h-6 w-6" /></div>
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Meet Group 12</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400">The students who worked on the SEN 311 Scenario 12 project.</p>
          {membersLoading ? (
            <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Loading Group 12 members">
              {Array.from({ length: 8 }).map((_, index) => <div key={index} className="rounded-lg border border-slate-200 p-4 dark:border-zinc-800"><SkeletonBlock className="mx-auto h-4 w-4/5" /><SkeletonBlock className="mx-auto mt-3 h-3 w-3/5" /></div>)}
            </div>
          ) : members.length > 0 ? (
            <div className="mx-auto mt-8 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {members.map((member, index) => (
                <div key={member.id} className="rounded-lg border border-slate-200 p-4 dark:border-zinc-800">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-300">MEMBER {index + 1}</p>
                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-zinc-100">{member.name.toUpperCase()}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-500">{member.matricNumber}</p>
                </div>
              ))}
            </div>
          ) : <p className="mt-6 text-sm text-slate-500">Group member details are currently unavailable.</p>}
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white py-7 text-center text-sm text-slate-500 dark:border-zinc-800 dark:bg-[#09090b] dark:text-zinc-500">
        SEN 311 · Scenario 12 · Group 12
      </footer>
    </div>
  );
}
