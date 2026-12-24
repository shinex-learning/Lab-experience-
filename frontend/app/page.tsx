'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { FlaskConical, CalendarDays, ClipboardCheck, Wrench, Users, FileDown, ArrowRight, Microscope, ShieldCheck, RotateCcw } from 'lucide-react';
import { SkeletonBlock } from '@/components/LoadingSkeleton';

type GroupMember = { id: string; name: string; matricNumber: string };

const features = [
  { icon: FlaskConical, title: 'Equipment catalogue', description: 'Browse laboratory equipment and check its condition, location and availability.' },
  { icon: CalendarDays, title: 'Equipment booking', description: 'Students and lecturers can request equipment for a selected date and time.' },
  { icon: ClipboardCheck, title: 'Booking review', description: 'Requests are reviewed and their status can be followed in the application.' },
  { icon: Wrench, title: 'Laboratory care', description: 'Equipment records, fault reports and returns help keep laboratory resources organised.' },
];

function initials(name: string) {
  return name.trim().split(/\\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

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
    <div className="min-h-screen bg-[#f4f7fc] text-slate-950 dark:bg-[#071426] dark:text-[#edf4ff]">
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden border-b border-[#dbe6f5] bg-[#eaf2ff] dark:border-[#193250] dark:bg-[#081a33]">
          <div className="pointer-events-none absolute -right-24 -top-28 h-[26rem] w-[26rem] rounded-full bg-[#8bbcff]/35 blur-3xl dark:bg-[#1672d8]/20" />
          <div className="pointer-events-none absolute -bottom-40 left-[-5rem] h-[24rem] w-[24rem] rounded-full bg-[#b7d6ff]/50 blur-3xl dark:bg-[#0c4f9b]/20" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.2fr_.8fr] lg:px-10">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#bfd5f4] bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#245b9d] dark:border-[#28517d] dark:bg-[#102847]/80 dark:text-[#8fc1ff]">
                <span className="h-2 w-2 rounded-full bg-[#3988ed]" /> SEN 311 · SCENARIO 12
              </p>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#10243e] sm:text-5xl md:text-6xl dark:text-white">
                Laboratory Experience
                <span className="mt-2 block text-[#276fc2] dark:text-[#73b5ff]">Equipment Booking &amp; Management</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#536984] sm:text-lg dark:text-[#b2c3d9]">
                A central place for students and lecturers to discover laboratory equipment, request bookings and follow equipment activities, while supporting organised laboratory management.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#2f83ed] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#216fd2]">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-[#b9cce5] bg-white/75 px-6 py-3.5 text-sm font-bold text-[#1b3555] transition hover:bg-white dark:border-[#355577] dark:bg-[#102847]/80 dark:text-[#e5f0ff] dark:hover:bg-[#16365c]">
                  Sign in
                </Link>
              </div>
              <p className="mt-4 text-xs font-medium text-[#6b809b] dark:text-[#8fa8c6]">A SEN 311 Object Oriented Analysis and Design project · Group 12</p>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="rounded-[2rem] border border-[#c6d9f2] bg-white/75 p-5 shadow-2xl shadow-[#244c7c]/10 backdrop-blur-xl dark:border-[#25466b] dark:bg-[#0d2340]/90 dark:shadow-black/25 sm:p-6">
                <div className="flex items-center justify-between border-b border-[#dce7f5] pb-4 dark:border-[#25415f]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e4efff] text-[#276fc2] dark:bg-[#173d68] dark:text-[#91c4ff]"><FlaskConical className="h-6 w-6" /></div>
                    <div><p className="font-extrabold text-[#172e4b] dark:text-white">Group 12</p><p className="text-xs text-[#70839c] dark:text-[#9bb0ca]">Laboratory Experience</p></div>
                  </div>
                  <span className="rounded-full bg-[#e8f2ff] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#286bb5] dark:bg-[#16385e] dark:text-[#9bcaff]">SEN 311</span>
                </div>
                <div className="space-y-3 py-5">
                  <div className="flex items-center gap-3 rounded-xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><Microscope className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#1d3553] dark:text-white">Equipment catalogue</p><p className="text-xs text-[#71849d] dark:text-[#9bb0c8]">Find laboratory resources</p></div>
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><CalendarDays className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#1d3553] dark:text-white">Booking requests</p><p className="text-xs text-[#71849d] dark:text-[#9bb0c8]">Choose a date and time</p></div>
                    <span className="h-2 w-2 rounded-full bg-[#3b8bf0]" />
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><ShieldCheck className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#1d3553] dark:text-white">Equipment oversight</p><p className="text-xs text-[#71849d] dark:text-[#9bb0c8]">Track issue, return and care</p></div>
                    <span className="h-2 w-2 rounded-full bg-[#3b8bf0]" />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#eaf2ff] px-4 py-3 dark:bg-[#102c4b]">
                  <div><p className="text-xs font-bold text-[#244d7b] dark:text-[#b5d6ff]">One organised workspace</p><p className="text-[11px] text-[#6c84a2] dark:text-[#91aaca]">For laboratory activities</p></div>
                  <RotateCcw className="h-5 w-5 text-[#347bc7] dark:text-[#8fc2ff]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
          <Link href="/manual" className="group flex flex-col gap-5 rounded-2xl border-2 border-[#7eafea] bg-white p-6 shadow-lg shadow-[#315d91]/5 transition hover:border-[#347fda] hover:shadow-xl dark:border-[#326aa8] dark:bg-[#0d2038] dark:hover:border-[#5599e8] sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e8f2ff] text-[#236fc2] dark:bg-[#173b63] dark:text-[#9bcaff]"><FileDown className="h-7 w-7" /></div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#286fbe] dark:text-[#8fc2ff]">Public guide · Available to everyone</p>
                <h2 className="mt-1 text-xl font-black leading-snug text-[#122b49] dark:text-white sm:text-2xl">DOWNLOAD APPLICATION MANUAL (PDF)</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#60748e] dark:text-[#a8bad0]">Understand the purpose of the application and how its equipment booking and laboratory features work.</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2f83ed] px-5 py-3.5 text-sm font-extrabold text-white transition group-hover:bg-[#216fd2]">View manual <ArrowRight className="ml-2 h-4 w-4" /></span>
          </Link>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-14 pt-3 sm:px-8 lg:px-10">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2c75c6] dark:text-[#86bdff]">Application features</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#142c49] dark:text-white sm:text-3xl">Laboratory activities, organised in one place</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-[#d9e5f3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#9bbfe9] hover:shadow-lg dark:border-[#1c3552] dark:bg-[#0d2038] dark:hover:border-[#35689e]">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f2ff] text-[#286fbe] dark:bg-[#173b63] dark:text-[#9bcaff]"><feature.icon className="h-5 w-5" /></div>
                <h3 className="font-extrabold text-[#18314f] dark:text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#647891] dark:text-[#9fb2c9]">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10">
          <div className="rounded-[2rem] border border-[#1e3b5e] bg-[#0b1d34] px-5 py-10 shadow-xl shadow-[#183a61]/10 sm:px-8 sm:py-12 dark:bg-[#08182c]">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#173b63] text-[#9bcaff]"><Users className="h-6 w-6" /></div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8fc2ff]">SEN 311 · Scenario 12</p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">Meet Group 12</h2>
              <p className="mt-3 text-sm leading-6 text-[#a8bdd6]">The students who worked together on the Laboratory Experience project.</p>
            </div>
            {membersLoading ? (
              <div className="mx-auto mt-9 grid max-w-5xl gap-4 sm:grid-cols-2">
                {Array.from({ length: 8 }).map((_, index) => <div key={index} className="flex items-center gap-4 rounded-2xl border border-[#294665] bg-[#102641] p-5"><SkeletonBlock className="h-14 w-14 rounded-full" /><div className="flex-1"><SkeletonBlock className="h-4 w-4/5" /><SkeletonBlock className="mt-3 h-3 w-2/5" /></div></div>)}
              </div>
            ) : members.length > 0 ? (
              <div className="mx-auto mt-9 grid max-w-5xl gap-4 sm:grid-cols-2">
                {members.map((member, index) => (
                  <div key={member.id} className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#294665] bg-[#102641] p-5 transition hover:border-[#4d83bb] hover:bg-[#13304f]">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#31c5d5] to-[#4a8df1] text-base font-extrabold text-white shadow-lg shadow-black/20">{initials(member.name)}</div>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-extrabold uppercase leading-6 text-[#f0f6ff]">{member.name}</p>
                      <p className="mt-1 font-mono text-sm tracking-wide text-[#9db3ce]">{member.matricNumber}</p>
                    </div>
                    <span className="ml-auto hidden shrink-0 text-[10px] font-extrabold tracking-wider text-[#7294b8] sm:block">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                ))}
              </div>
            ) : <p className="mt-8 text-center text-sm text-[#a8bdd6]">Group member details are currently unavailable.</p>}
          </div>
        </section>
      </main>
      <footer className="border-t border-[#dbe6f5] bg-white py-7 text-center text-sm text-[#6b8099] dark:border-[#193250] dark:bg-[#061326] dark:text-[#8198b5]">
        SEN 311 · OBJECT ORIENTED ANALYSIS AND DESIGN · Scenario 12 · Group 12
      </footer>
    </div>
  );
}
