import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, AlertCircle, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import { Court, CourtBooking } from '../types';

export function BookingsPage() {
  const [searchParams] = useSearchParams();
  const [courts, setCourts] = useState<Court[]>([]);
  const [selectedCourtId, setSelectedCourtId] = useState(searchParams.get('courtId') || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<{ timeSlot: string; available: boolean }[]>([]);
  const [bookings, setBookings] = useState<CourtBooking[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadBookings = async () => {
    const res = await api.get('/bookings');
    setBookings(res.data.bookings);
  };

  const loadSlots = async (cId: string, d: string) => {
    if (!cId || !d) return;
    const res = await api.get(`/courts/${cId}/slots`, { params: { date: d } });
    setSlots(res.data.slots);
  };

  useEffect(() => {
    api.get('/courts').then((r) => {
      setCourts(r.data.courts);
      if (!selectedCourtId && r.data.courts.length > 0) {
        setSelectedCourtId(r.data.courts[0].id);
      }
    });
    loadBookings();
  }, []);

  useEffect(() => {
    if (selectedCourtId && date) {
      loadSlots(selectedCourtId, date);
    }
  }, [selectedCourtId, date]);

  const handleBook = async (timeSlot: string) => {
    setError('');
    setMessage('');
    try {
      await api.post('/bookings', {
        courtId: selectedCourtId,
        bookingDate: date,
        timeSlot,
      });
      setMessage(`Demo booking confirmed for ${date} (${timeSlot})!`);
      await Promise.all([loadSlots(selectedCourtId, date), loadBookings()]);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Failed to book slot');
    }
  };

  const handleCancel = async (bookingId: string) => {
    await api.patch(`/bookings/${bookingId}/cancel`);
    await Promise.all([loadSlots(selectedCourtId, date), loadBookings()]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Court Bookings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Simulated reservation system with PostgreSQL transaction-based double-booking prevention.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Simulation Notice:</strong> Demo bookings are for scheduling practice and are not
          actual reservations with physical sports facilities.
        </span>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm border border-emerald-200">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      {/* Slot Picker */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Reserve a Time Slot</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Select Court</label>
            <select
              value={selectedCourtId}
              onChange={(e) => setSelectedCourtId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.sport?.name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-2">
          {slots.map((s) => (
            <button
              key={s.timeSlot}
              disabled={!s.available}
              onClick={() => handleBook(s.timeSlot)}
              className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                s.available
                  ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white'
                  : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed line-through'
              }`}
            >
              {s.timeSlot}
            </button>
          ))}
        </div>
      </div>

      {/* Booking History */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-blue-600" />
          My Booking History
        </h2>
        <div className="space-y-3">
          {bookings.length === 0 && <p className="text-sm text-slate-500">No bookings yet.</p>}
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border border-slate-100 bg-slate-50"
            >
              <div>
                <p className="font-medium text-sm text-slate-900">{b.court?.name}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {b.bookingDate} • {b.timeSlot}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    b.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : b.status === 'PENDING'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {b.status}
                </span>
                {b.status !== 'CANCELLED' && (
                  <button
                    onClick={() => handleCancel(b.id)}
                    className="text-xs text-red-600 hover:underline flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
