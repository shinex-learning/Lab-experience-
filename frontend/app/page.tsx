'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { FlaskConical, Calendar, Shield, ClipboardList } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="text-primary-200 text-sm font-medium mb-3">SEN 311 · Scenario 12</p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
              Laboratory Equipment Booking & Management System
            </h1>
            <p className="text-lg text-primary-100 mb-8 leading-relaxed">
              A complete platform for students and lecturers to request laboratory equipment,
              and for technologists to manage approvals, issuing, returns and fault reports.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="btn bg-white text-primary-700 hover:bg-primary-50 font-semibold">
                Get Started
              </Link>
              <Link href="/login" className="btn border border-primary-400 text-white hover:bg-primary-600">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">System Capabilities</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: FlaskConical, title: 'Equipment Catalogue', desc: 'Browse available laboratory equipment with location and condition details.' },
            { icon: Calendar, title: 'Smart Booking', desc: 'Request equipment for specific dates and time slots with conflict prevention.' },
            { icon: Shield, title: 'Approval Workflow', desc: 'Technologists review, approve, issue and record returns with condition checks.' },
            { icon: ClipboardList, title: 'Fault & Reports', desc: 'Report equipment faults and generate live operational reports.' },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-primary-600" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
          Lab Experience · SEN 311 Scenario 12 · Group 12 · Academic Project
        </div>
      </footer>
    </div>
  );
}

