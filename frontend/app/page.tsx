'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { FlaskConical, Calendar, Shield, ClipboardList, Users } from 'lucide-react';
import { SkeletonBlock } from '@/components/LoadingSkeleton';

type GroupMember = { id: string; name: string; matricNumber: string };

export default function HomePage() {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);

  useEffect(() => {
    api.get('/group-members').then((response) => setMembers(response.data.data || [])).catch(() => setMembers([])).finally(() => setMembersLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="text-primary-200 text-sm font-medium mb-3">SEN 311 · Scenario 12</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Laboratory Equipment Booking &amp; Management System</h1>
            <p className="text-lg text-primary-100 mb-8 leading-relaxed">A complete platform for students and lecturers to request laboratory equipment, and for technologists to manage approvals, issuing, returns and fault reports.</p>
            <div className="flex flex-wrap gap-3"><Link href="/register" className="btn bg-white text-primary-700 hover:bg-primary-50 font-semibold">Student Registration</Link><Link href="/staff/register" className="btn border border-white/70 text-white hover:bg-primary-600">Lecturer / Technologist</Link><Link href="/login" className="btn border border-primary-400 text-white hover:bg-primary-600">Sign In</Link></div>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-50 text-primary-700 mb-3"><Users className="w-6 h-6" /></div>
          <h2 className="text-2xl font-bold text-slate-900">Meet Group 12</h2>
          <p className="text-slate-600 mt-2">The students behind the Scenario 12 project.</p>
        </div>
        {membersLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" aria-label="Loading Group 12 contributors">
            {Array.from({ length: 8 }).map((_, index) => <div key={index} className="card p-5 text-center"><SkeletonBlock className="mx-auto mb-3 h-12 w-12 rounded-full" /><SkeletonBlock className="mx-auto h-4 w-4/5" /><SkeletonBlock className="mx-auto mt-3 h-3 w-3/5" /></div>)}
          </div>
        ) : members.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {members.map((member, index) => <div key={member.id} className="card p-5 text-center">
              <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center font-bold">{index + 1}</div>
              <p className="font-semibold text-slate-900">{member.name.toUpperCase()}</p>
              <p className="text-xs text-slate-500 mt-2">Matric No: {member.matricNumber}</p>
            </div>)}
          </div>
        ) : <p className="text-center text-sm text-slate-500">Group 12 member details will appear here.</p>}
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">System Capabilities</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: FlaskConical, title: 'Equipment Catalogue', desc: 'Browse available laboratory equipment with location and condition details.' },
            { icon: Calendar, title: 'Smart Booking', desc: 'Request equipment for specific dates and time slots with conflict prevention.' },
            { icon: Shield, title: 'Approval Workflow', desc: 'Technologists review, approve, issue and record returns with condition checks.' },
            { icon: ClipboardList, title: 'Fault & Reports', desc: 'Report equipment faults and generate live operational reports.' },
          ].map((f) => <div key={f.title} className="card p-6">
            <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-4"><f.icon className="w-5 h-5 text-primary-600" /></div>
            <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3><p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
          </div>)}
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white py-8"><div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">Scenario 12 · SEN 311 · Group 12 · Academic Project</div></footer>
    </div>
  );
}
