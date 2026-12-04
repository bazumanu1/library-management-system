import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfWeek(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  return date;
}

function addDays(value, amount) {
  const date = new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
}

function timeLabel(value) {
  if (!value) return '';
  const match = String(value).match(/T(\\d{2}:\\d{2})/);
  return match ? match[1] : String(value).slice(0, 5);
}

function dateLabel(value) {
  return value.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [form, setForm] = useState({
    spaceId: '',
    bookingDate: toDateInput(new Date()),
    startTime: '10:00',
    endTime: '11:00',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const from = toDateInput(days[0]);
  const to = toDateInput(days[6]);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [spacesResponse, bookingsResponse] = await Promise.all([
        api.get('/spaces'),
        api.get('/bookings/calendar', { params: { from, to } }),
      ]);
      setSpaces(spacesResponse.data);
      setBookings(bookingsResponse.data);
      setForm((previous) => ({
        ...previous,
        spaceId: previous.spaceId || String(spacesResponse.data[0]?.id || ''),
      }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load the booking calendar. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  function bookingsFor(spaceId, day) {
    const key = toDateInput(day);
    return bookings.filter((booking) => (
      booking.spaceId === spaceId
      && String(booking.bookingDate).slice(0, 10) === key
    ));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!form.spaceId) {
      setError('There are no available spaces to book at the moment.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        spaceId: Number(form.spaceId),
        bookingDate: form.bookingDate,
        startTime: form.startTime,
        endTime: form.endTime,
      });
      setNotice('Your booking request has been submitted. It will appear on the calendar as pending.');
      const chosen = new Date(`${form.bookingDate}T12:00:00`);
      setWeekStart(startOfWeek(chosen));
      await loadCalendar();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'The booking could not be submitted. Please check the details and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Study spaces</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Weekly booking calendar</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Check occupied study-space slots and send a reservation request. Personal details of other patrons are kept private.</p>
        </header>

        {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Availability</h2>
              <p className="text-sm text-slate-500">{dateLabel(days[0])} – {dateLabel(days[6])}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Previous week</button>
              <button type="button" onClick={() => setWeekStart(startOfWeek(new Date()))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">This week</button>
              <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Next week</button>
            </div>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading availability…</p>
          ) : spaces.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No bookable spaces are currently listed.</p>
          ) : (
            <div className="space-y-5">
              {spaces.map((space) => (
                <div key={space.id}>
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{space.name}</h3>
                    <span className="text-xs text-slate-500">{space.location || `Capacity: ${space.capacity}`}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                    {days.map((day) => {
                      const dayBookings = bookingsFor(space.id, day);
                      return (
                        <div key={toDateInput(day)} className="min-h-24 rounded-lg border border-slate-200 bg-slate-50 p-2">
                          <p className="mb-2 text-xs font-semibold text-slate-600">{dateLabel(day)}</p>
                          {dayBookings.length === 0 ? (
                            <p className="text-xs text-emerald-700">No reservations</p>
                          ) : (
                            <div className="space-y-1">
                              {dayBookings.map((booking) => (
                                <div key={booking.id} className="rounded-md bg-amber-100 px-2 py-1 text-xs text-amber-900">
                                  <p className="font-semibold">{timeLabel(booking.startTime)}–{timeLabel(booking.endTime)}</p>
                                  <p>{booking.status.toLowerCase()}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-slate-500">Pending and confirmed reservations appear as occupied slots. Availability may change while you are viewing this page.</p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Request a study space</h2>
          <p className="mb-5 mt-1 text-sm text-slate-500">Choose a space, date and time. The server checks for overlapping reservations before accepting your request.</p>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <label className="text-sm font-medium text-slate-700">
              Space
              <select required value={form.spaceId} onChange={(event) => setForm({ ...form, spaceId: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5">
                <option value="">Select a space</option>
                {spaces.map((space) => <option key={space.id} value={space.id}>{space.name}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Date
              <input required type="date" min={toDateInput(new Date())} value={form.bookingDate} onChange={(event) => setForm({ ...form, bookingDate: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Start time
              <input required type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              End time
              <input required type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            </label>
            <div className="flex items-end">
              <button disabled={submitting || loading || spaces.length === 0} type="submit" className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? 'Submitting…' : 'Request booking'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
