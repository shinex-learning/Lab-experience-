'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { ArrowLeft, Download, FileText } from 'lucide-react';

type GroupMember = { id: string; name: string; matricNumber: string };

export default function ApplicationManualPage() {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [membersUnavailable, setMembersUnavailable] = useState(false);

  useEffect(() => {
    api.get('/group-members')
      .then((response) => setMembers(response.data.data || []))
      .catch(() => setMembersUnavailable(true))
      .finally(() => setLoadingMembers(false));
  }, []);

  const downloadPdf = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b]">
      <Navbar />
      <div className="application-manual-screen-only mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700 dark:text-zinc-300 dark:hover:text-blue-300"><ArrowLeft className="h-4 w-4" /> Back</Link>
        <button onClick={downloadPdf} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500"><Download className="h-4 w-4" /> Download PDF</button>
      </div>

      <main className="application-manual-print mx-auto max-w-4xl px-6 pb-16 pt-4 text-slate-900 dark:text-zinc-100 sm:px-10">
        <header className="border-b-4 border-blue-700 pb-7 dark:border-blue-500">
          <div className="flex items-center gap-3 text-blue-700 dark:text-blue-300"><FileText className="h-7 w-7" /><span className="text-sm font-extrabold uppercase tracking-[0.18em]">Group 12 · Scenario 12</span></div>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">LABORATORY EXPERIENCE</h1>
          <p className="mt-2 text-lg font-semibold text-slate-600 dark:text-zinc-300">Application User Manual</p>
          <div className="mt-6 grid gap-3 rounded-xl bg-slate-100 p-5 text-sm dark:bg-zinc-900 sm:grid-cols-2">
            <p><strong>Course Code:</strong> SEN 311</p>
            <p><strong>Course Title:</strong> OBJECT ORIENTED ANALYSIS AND DESIGN</p>
            <p className="sm:col-span-2"><strong>Lecturer in Charge:</strong> DR OMILABU</p>
          </div>
        </header>

        <section className="manual-section mt-8">
          <h2>1. About the Application</h2>
          <p>Laboratory Experience is a laboratory equipment booking and management system developed for the SEN 311 Scenario 12 project. Its purpose is to make laboratory equipment easier to discover, request, allocate, monitor and maintain.</p>
          <p>The application keeps equipment information and booking activities in one organised system. It helps reduce confusion around equipment availability, booking requests, equipment issue and return, and fault reporting.</p>
        </section>

        <section className="manual-section mt-7">
          <h2>2. How Students and Lecturers Book Equipment</h2>
          <ol>
            <li>Open the equipment catalogue and browse the available laboratory equipment.</li>
            <li>Select an equipment item to view its details, including its laboratory, location, condition and current status.</li>
            <li>Choose the required booking date, start time and end time. Review any occupied time slots displayed for that date.</li>
            <li>Enter the purpose of the booking and submit the booking request.</li>
            <li>Open the bookings area to follow the request and view its current status or any decision recorded against it.</li>
            <li>When a request is approved, follow the laboratory&apos;s arrangements for collecting and using the equipment. Return it as instructed.</li>
          </ol>
          <p>Students and lecturers use the same equipment-request process. A request is not a confirmation that the equipment has been issued; it must first pass through the application&apos;s review process.</p>
        </section>

        <section className="manual-section mt-7">
          <h2>3. Booking Review and Equipment Handling</h2>
          <p>Booking requests are reviewed by authorised laboratory personnel. The system records the request and its status so that equipment allocation can be followed.</p>
          <ul>
            <li><strong>Approval or rejection:</strong> a request is reviewed and a decision is recorded.</li>
            <li><strong>Issuing:</strong> approved equipment can be recorded as issued to the requester.</li>
            <li><strong>Return:</strong> the return is recorded and the equipment&apos;s condition can be checked.</li>
            <li><strong>Booking history:</strong> users can review their booking records and their current status.</li>
          </ul>
        </section>

        <section className="manual-section mt-7">
          <h2>4. Equipment and Laboratory Management</h2>
          <p>Laboratory technologists maintain the equipment catalogue and laboratory records. Equipment details can include the name, category, serial number, laboratory, location, condition and availability status.</p>
          <p>Keeping these records up to date helps users identify the correct equipment and helps the laboratory maintain an accurate view of its resources.</p>
        </section>

        <section className="manual-section mt-7">
          <h2>5. Fault Reporting and Reports</h2>
          <p>Equipment faults can be reported through the application so that the issue is recorded for attention. Laboratory personnel can review fault reports and update their status.</p>
          <p>Operational reports provide a summary of booking activity, equipment utilisation and reported faults. These records support monitoring, planning and better equipment care.</p>
        </section>

        <section className="manual-section mt-7">
          <h2>6. Application Features</h2>
          <ul>
            <li><strong>Equipment catalogue:</strong> view laboratory equipment, including its category, location, condition and availability.</li>
            <li><strong>Equipment booking:</strong> students and lecturers can select equipment, choose a date and time, state the purpose and submit a booking request.</li>
            <li><strong>Booking review:</strong> authorised laboratory personnel can review requests and record approval or rejection.</li>
            <li><strong>Equipment issue and return:</strong> issue and return activities can be recorded to maintain an equipment usage history.</li>
            <li><strong>Laboratory management:</strong> laboratory and equipment records can be maintained so resources are properly organised.</li>
            <li><strong>Fault reporting:</strong> equipment problems can be reported and followed up for maintenance.</li>
            <li><strong>Reports and monitoring:</strong> booking, equipment and fault records support laboratory monitoring and planning.</li>
          </ul>
        </section>

        <section className="manual-section mt-7">
          <h2>7. Project Team</h2>
          <p>The project team members and their matriculation numbers are listed below. This list is maintained in the application and updates when a member is added or edited.</p>
          {loadingMembers ? <p>Loading project members…</p> : membersUnavailable ? <p>The project member list could not be loaded. Please reopen the manual while connected to the application.</p> : members.length ? (
            <table className="manual-members">
              <thead><tr><th>S/N</th><th>Student Name</th><th>Matric Number</th></tr></thead>
              <tbody>{members.map((member, index) => <tr key={member.id}><td>{index + 1}</td><td>{member.name}</td><td>{member.matricNumber}</td></tr>)}</tbody>
            </table>
          ) : <p>No project members are currently listed.</p>}
        </section>

        <footer className="manual-footer mt-10 border-t border-slate-300 pt-4 text-xs text-slate-500 dark:border-zinc-700 dark:text-zinc-400">
          Scenario 12 Equipment Booking · SEN 311 · OBJECT ORIENTED ANALYSIS AND DESIGN · DR OMILABU
        </footer>
      </main>
    </div>
  );
}
