import { useState } from 'react';

const initialForm = {
  space: '',
  date: '',
  startTime: '',
  endTime: '',
};

const spaces = [
  'Study Room 1',
  'Study Room 2',
  'Computer Lab',
  'Discussion Room',
];
const minBookingDate = new Date().toLocaleDateString('en-CA');

export default function SpaceBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
    setError('');
    setSuccess('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.space || !form.date || !form.startTime || !form.endTime) {
      setError('Please complete all booking fields.');
      return;
    }

    const startMinutes = form.startTime
      .split(':')
      .reduce((hours, minutes) => Number(hours) * 60 + Number(minutes));
    const endMinutes = form.endTime
      .split(':')
      .reduce((hours, minutes) => Number(hours) * 60 + Number(minutes));

    if (endMinutes <= startMinutes) {
      setError('The end time must be later than the start time.');
      return;
    }

    setSuccess(
      'Your booking details are valid. This form is not connected to a booking service yet.',
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <section className="mx-auto w-full max-w-xl rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">
          Book a Library Space
        </h1>
        <p className="mb-6 text-center text-gray-600">
          Choose a space and booking time.
        </p>

        {error && (
          <p
            className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            className="mb-4 rounded bg-green-100 p-3 text-sm text-green-700"
            role="status"
          >
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="space"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Library Space
            </label>
            <select
              id="space"
              name="space"
              value={form.space}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="">Select a space</option>
              {spaces.map((space) => (
                <option key={space} value={space}>
                  {space}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="date"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Booking Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              min={minBookingDate}
              value={form.date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startTime"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Start Time
              </label>
              <input
                id="startTime"
                name="startTime"
                type="time"
                value={form.startTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="endTime"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                End Time
              </label>
              <input
                id="endTime"
                name="endTime"
                type="time"
                value={form.endTime}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Book Space
          </button>
        </form>
      </section>
    </main>
  );
}
