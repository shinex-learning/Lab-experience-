'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import { PageLoadingSkeleton } from '@/components/LoadingSkeleton';
import { equipmentApi, bookingApi } from '@/lib/api';
import { MapPin, Clock, FileDown, FlaskConical } from 'lucide-react';

export default function EquipmentDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, isStudentOrLecturer, loading: authLoading } = useAuth();
  const router = useRouter();
  const [equipment, setEquipment] = useState<any>(null);
  const [availability, setAvailability] = useState<any>(null);
  const [form, setForm] = useState({
    bookingDate: '',
    startTime: '09:00',
    endTime: '11:00',
    purpose: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!id || !isAuthenticated) return;
    equipmentApi
      .getOne(id as string)
      .then((res) => setEquipment(res.data.data))
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  useEffect(() => {
    if (!form.bookingDate || !id) return;
    equipmentApi
      .availability(id as string, form.bookingDate)
      .then((res) => setAvailability(res.data.data))
      .catch(() => setAvailability(null));
  }, [form.bookingDate, id]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      await bookingApi.create({
        equipmentId: id,
        ...form,
      });
      setMessage({ type: 'success', text: 'Booking request submitted successfully. Awaiting approval.' });
      setForm({ ...form, purpose: '' });
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create booking',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <PageLoadingSkeleton variant="cards" />
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="text-center py-32 text-slate-500">Equipment not found</div>
      </div>
    );
  }

  const canBook =
    isStudentOrLecturer &&
    !['FAULTY', 'UNDER_MAINTENANCE', 'RETIRED', 'ISSUED'].includes(equipment.status);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 equipment-page-content">
        <div className="equipment-guide-print">
          <div className="guide-brand">
            <FlaskConical className="guide-logo" aria-hidden="true" />
            <span>Scenario 12</span>
          </div>
          <h1>LABORATORY EQUIPMENT GUIDE</h1>
          <h2>{equipment.name}</h2>
          <p><strong>Serial number:</strong> {equipment.serialNumber}</p>
          <p><strong>Category:</strong> {equipment.category || 'Not specified'}</p>
          <p><strong>Laboratory:</strong> {equipment.laboratory?.name || 'Not specified'}</p>
          <p><strong>Location:</strong> {equipment.location || 'Not specified'}</p>
          <p><strong>Condition:</strong> {equipment.condition}</p>
          <p><strong>Status:</strong> {equipment.status}</p>
          <h3>Description</h3>
          <p>{equipment.description || 'No equipment description has been provided.'}</p>
          <h3>Safe-use reminders</h3>
          <ul>
            <li>Read the manufacturer’s manual and follow the instructions approved by the laboratory.</li>
            <li>Ask the lecturer or laboratory technologist for a demonstration before using unfamiliar equipment.</li>
            <li>Use the required personal protective equipment and follow laboratory safety rules.</li>
            <li>Check the equipment for visible damage before use. Do not use equipment marked faulty or under maintenance.</li>
            <li>Report damage, unusual operation or safety concerns to the laboratory technologist immediately.</li>
            <li>Use the equipment only for its intended purpose and only when authorized.</li>
          </ul>
          <p className="guide-note">This guide contains the equipment record currently stored in the Lab Experience system and general safety reminders. It does not replace the manufacturer’s manual, local laboratory procedures or staff instruction.</p>
        </div>
        <div className="card p-6 mb-6 equipment-screen-content">
          <div className="flex justify-end mb-4">
            <button type="button" onClick={() => window.print()} className="btn-primary">
              <FileDown className="w-4 h-4" /> Download Equipment Guide (PDF)
            </button>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{equipment.name}</h1>
              <p className="text-sm text-slate-500 mt-1">{equipment.serialNumber}</p>
            </div>
            <span className="badge bg-primary-100 text-primary-800 text-sm">{equipment.status}</span>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Laboratory</p>
              <p className="font-medium text-slate-900">{equipment.laboratory?.name}</p>
            </div>
            <div>
              <p className="text-slate-500">Location</p>
              <p className="font-medium text-slate-900 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {equipment.location}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Condition</p>
              <p className="font-medium text-slate-900">{equipment.condition}</p>
            </div>
            <div>
              <p className="text-slate-500">Category</p>
              <p className="font-medium text-slate-900">{equipment.category || '—'}</p>
            </div>
          </div>

          {equipment.description && (
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">{equipment.description}</p>
          )}
        </div>

        {canBook && (
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600" />
              Request Booking
            </h2>

            {message.text && (
              <div
                className={`mb-4 text-sm rounded-lg px-3 py-2 border ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    : 'bg-red-50 text-red-700 border-red-100'
                }`}
              >
                {message.text}
              </div>
            )}

            <form onSubmit={handleBook} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Date</label>
                  <input
                    type="date"
                    className="input"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={form.bookingDate}
                    onChange={(e) => setForm({ ...form, bookingDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Start Time</label>
                  <input
                    type="time"
                    className="input"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input
                    type="time"
                    className="input"
                    required
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>

              {availability && availability.occupiedSlots?.length > 0 && (
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-sm">
                  <p className="font-medium text-amber-800 mb-1">Occupied slots on this date:</p>
                  <ul className="text-amber-700 space-y-0.5">
                    {availability.occupiedSlots.map((s: any) => (
                      <li key={s.id}>
                        {s.startTime} – {s.endTime} ({s.status})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <label className="label">Purpose of Booking</label>
                <textarea
                  className="input min-h-[80px]"
                  required
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  placeholder="e.g. Network practical for CSC 301"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting…' : 'Submit Booking Request'}
              </button>
            </form>
          </div>
        )}

        {!canBook && isStudentOrLecturer && (
          <div className="card p-6 text-center text-slate-500">
            This equipment is currently not available for booking ({equipment.status}).
          </div>
        )}
      </div>
    </div>
  );
}

