'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { FlaskConical, CalendarDays, ClipboardCheck, FileDown, ArrowRight, Microscope, ShieldCheck, Clock3, PackageCheck, Users } from 'lucide-react';
import { SkeletonBlock } from '@/components/LoadingSkeleton';

type GroupMember = { id: string; name: string; matricNumber: string };

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}



export default function HomePage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);

  useEffect(() => {
    api.get('/group-members')
      .then((response) => setMembers(response.data.data || []))
      .catch(() => setMembers([]))
      .finally(() => setMembersLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#f3f7fd] text-slate-950 dark:bg-[#071426] dark:text-[#edf4ff]">
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden border-b border-[#dbe6f5] bg-[#eaf2ff] dark:border-[#193250] dark:bg-[#081a33]">
          <div className="pointer-events-none absolute -right-24 -top-28 h-[26rem] w-[26rem] rounded-full bg-[#8bbcff]/35 blur-3xl dark:bg-[#1672d8]/20" />
          <div className="pointer-events-none absolute -bottom-40 left-[-5rem] h-[24rem] w-[24rem] rounded-full bg-[#b7d6ff]/50 blur-3xl dark:bg-[#0c4f9b]/20" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-[1.08fr_.92fr] lg:px-10">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#bfd5f4] bg-white/75 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#245b9d] dark:border-[#28517d] dark:bg-[#102847]/80 dark:text-[#8fc1ff]">
                <span className="h-2 w-2 rounded-full bg-[#3988ed]" /> SCENARIO 12
              </p>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-[#10243e] sm:text-5xl md:text-6xl dark:text-white">
                Equipment Booking
                <span className="mt-2 block text-[#276fc2] dark:text-[#73b5ff]">Management System</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#536984] sm:text-lg dark:text-[#b2c3d9]">
                A central place for students and lecturers to discover laboratory equipment, request bookings and follow equipment activities, while supporting organised laboratory management.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                {authLoading ? (
                  <span className="inline-flex h-12 w-36 animate-pulse rounded-xl bg-[#c8d9ed] dark:bg-[#203b59]" />
                ) : isAuthenticated ? (
                  <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-[#2f83ed] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#216fd2]">
                    View Dashboard <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#2f83ed] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#216fd2]">
                      Get started <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-[#b9cce5] bg-white/75 px-6 py-3.5 text-sm font-bold text-[#1b3555] transition hover:bg-white dark:border-[#355577] dark:bg-[#102847]/80 dark:text-[#e5f0ff] dark:hover:bg-[#16365c]">
                      Sign in
                    </Link>
                  </>
                )}
              </div>
              <p className="mt-4 text-xs font-medium text-[#6b809b] dark:text-[#8fa8c6]">A practical laboratory equipment booking and management application.</p>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-[#9bc8ff]/30 blur-2xl dark:bg-[#1b67b0]/20" />
              <div className="relative rounded-[2rem] border border-[#c6d9f2] bg-white/90 p-5 shadow-2xl shadow-[#244c7c]/10 backdrop-blur-xl dark:border-[#25466b] dark:bg-[#0d2038] dark:shadow-black/30 sm:p-7">
                <div className="flex items-center justify-between border-b border-[#dce7f5] pb-5 dark:border-[#25415f]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4efff] text-[#276fc2] dark:bg-[#173d68] dark:text-[#91c4ff]"><FlaskConical className="h-6 w-6" /></div>
                    <div><p className="font-extrabold text-[#172e4b] dark:text-white">Equipment workspace</p><p className="text-xs text-[#70839c] dark:text-[#9bb0ca]">Laboratory resources</p></div>
                  </div>
                  <span className="rounded-full bg-[#e8f2ff] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#286bb5] dark:bg-[#16385e] dark:text-[#9bcaff]">LIVE RECORDS</span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><Microscope className="h-5 w-5" /></div>
                    <p className="text-sm font-bold text-[#1d3553] dark:text-white">Equipment</p>
                    <p className="mt-1 text-xs text-[#71849d] dark:text-[#9bb0c8]">Browse resources</p>
                  </div>
                  <div className="rounded-2xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><CalendarDays className="h-5 w-5" /></div>
                    <p className="text-sm font-bold text-[#1d3553] dark:text-white">Bookings</p>
                    <p className="mt-1 text-xs text-[#71849d] dark:text-[#9bb0c8]">Request a time slot</p>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><Clock3 className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#1d3553] dark:text-white">Booking status</p><p className="text-xs text-[#71849d] dark:text-[#9bb0c8]">Follow request progress</p></div>
                    <span className="rounded-full bg-[#e5f5ed] px-2.5 py-1 text-[10px] font-bold text-[#168052] dark:bg-[#153e36] dark:text-[#91e2c2]">TRACKED</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-[#dce8f6] bg-[#f7faff] p-4 dark:border-[#203c5d] dark:bg-[#102743]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e3efff] text-[#2b73c4] dark:bg-[#193e66] dark:text-[#8fc2ff]"><ShieldCheck className="h-5 w-5" /></div>
                    <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#1d3553] dark:text-white">Equipment oversight</p><p className="text-xs text-[#71849d] dark:text-[#9bb0c8]">Issue, return and maintenance</p></div>
                    <PackageCheck className="h-5 w-5 text-[#347bc7] dark:text-[#8fc2ff]" />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between rounded-xl bg-[#eaf2ff] px-4 py-3 dark:bg-[#102c4b]">
                  <div><p className="text-xs font-bold text-[#244d7b] dark:text-[#b5d6ff]">One organised workspace</p><p className="text-[11px] text-[#6c84a2] dark:text-[#91aaca]">For laboratory activities</p></div>
                  <ClipboardCheck className="h-5 w-5 text-[#347bc7] dark:text-[#8fc2ff]" />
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
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#286fbe] dark:text-[#8fc2ff]">PUBLIC GUIDE · AVAILABLE TO EVERYONE</p>
                <h2 className="mt-1 text-xl font-black leading-snug text-[#122b49] dark:text-white sm:text-2xl">DOWNLOAD APPLICATION MANUAL (PDF)</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#60748e] dark:text-[#a8bad0]">Read what the application does and how students, lecturers and laboratory personnel use its equipment and booking features.</p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#2f83ed] px-5 py-3.5 text-sm font-extrabold text-white transition group-hover:bg-[#216fd2]">Open manual <ArrowRight className="ml-2 h-4 w-4" /></span>
          </Link>
        </section>




        <section className="mx-auto max-w-7xl px-5 pb-2 pt-8 sm:px-8 lg:px-10" aria-labelledby="project-details-heading">
          <div className="grid max-w-5xl gap-3 rounded-2xl border border-[#dce6f2] bg-white p-5 shadow-sm dark:border-[#25415f] dark:bg-[#0d2038] sm:grid-cols-2 sm:p-6">
            <div className="sm:col-span-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#286fbe] dark:text-[#8fc2ff]">PROJECT DETAILS</p>
              <h2 id="project-details-heading" className="mt-2 text-2xl font-extrabold text-[#10243e] dark:text-white">Equipment Booking</h2>
            </div>
            <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#102743]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#71849d] dark:text-[#9bb0c8]">Code</p>
              <p className="mt-1 font-extrabold text-[#17304f] dark:text-[#f0f6ff]">SEN 311</p>
            </div>
            <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#102743]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#71849d] dark:text-[#9bb0c8]">Course Title</p>
              <p className="mt-1 font-extrabold text-[#17304f] dark:text-[#f0f6ff]">OBJECT ORIENTED ANALYSIS AND DESIGN</p>
            </div>
            <div className="rounded-xl bg-[#f3f7fd] p-4 dark:bg-[#102743] sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#71849d] dark:text-[#9bb0c8]">Lecturer in Charge</p>
              <p className="mt-1 font-extrabold text-[#17304f] dark:text-[#f0f6ff]">DR OMILABU</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:px-10" aria-labelledby="group-team-heading" aria-label="Group 12 project team" data-deployment-refresh="2026-12-24">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4efff] text-[#276fc2] dark:bg-[#173d68] dark:text-[#91c4ff]"><Users className="h-5 w-5" /></div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#286fbe] dark:text-[#8fc2ff]">SCENARIO 12</p>
            </div>
            <h2 id="group-team-heading" className="mt-3 text-3xl font-extrabold tracking-tight text-[#10243e] dark:text-white">Meet Group 12</h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#536984] dark:text-[#b2c3d9]">The students who worked together on the Equipment Booking project.</p>
          </div>
          {membersLoading ? (
            <div className="mt-8 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading Group 12 members" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 rounded-2xl border border-[#dce6f2] bg-white p-4 dark:border-[#25415f] dark:bg-[#0d2038]">
                  <SkeletonBlock className="h-14 w-14 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <SkeletonBlock className="h-4 w-3/5 max-w-64" />
                    <SkeletonBlock className="mt-3 h-3 w-36 max-w-[40%]" />
                  </div>
                </div>
              ))}
            </div>
          ) : members.length > 0 ? (
            <div className="mt-8 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Group 12 project members">
              {members.map((member) => (
                <div key={member.id} className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#dce6f2] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-[#25415f] dark:bg-[#0d2038] dark:shadow-black/20 sm:p-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#dcecff] text-base font-extrabold text-[#245f9e] dark:bg-[#173d68] dark:text-[#b8d9ff]">{initials(member.name)}</div>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-extrabold uppercase leading-6 text-[#17304f] dark:text-[#f0f6ff]">{member.name}</p>
                    <p className="mt-1 font-mono text-sm tracking-wide text-[#71849d] dark:text-[#9db3ce]">{member.matricNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="mt-8 text-sm text-[#71849d] dark:text-[#9db3ce]">Group member details are currently unavailable.</p>}
        </section>
      </main>
      <footer className="border-t border-[#dbe6f5] bg-white py-7 text-center text-sm text-[#6b8099] dark:border-[#193250] dark:bg-[#061326] dark:text-[#8198b5]">
        Scenario 12 Equipment Booking · Laboratory Equipment Management
      </footer>
    </div>
  );
}
