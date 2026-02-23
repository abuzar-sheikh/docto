import { useState, useEffect } from 'react';
import {
  getMyAvailability,
  createAvailability,
  updateAvailability,
  deleteAvailability,
} from '../../services/doctorApi';
import LoadingSpinner from '../LoadingSpinner';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const AvailabilitySchedule = () => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [newSlot, setNewSlot] = useState({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' });

  const loadAvailability = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyAvailability();
      setAvailability(res.data.availability || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load availability');
      setAvailability([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setAdding(true);
    try {
      await createAvailability({
        dayOfWeek: parseInt(newSlot.dayOfWeek, 10),
        startTime: newSlot.startTime,
        endTime: newSlot.endTime,
      });
      await loadAvailability();
      setNewSlot({ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add slot');
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (slot) => {
    try {
      await updateAvailability(slot._id, { isAvailable: !slot.isAvailable });
      await loadAvailability();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this slot?')) return;
    try {
      await deleteAvailability(id);
      await loadAvailability();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  const existingDays = availability.map((a) => a.dayOfWeek);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">Availability Schedule</h2>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      <div className="card space-y-4">
        <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
            <select
              value={newSlot.dayOfWeek}
              onChange={(e) => setNewSlot((s) => ({ ...s, dayOfWeek: Number(e.target.value) }))}
              className="input-field w-40"
            >
              {DAYS.map((d, i) => (
                <option key={i} value={i} disabled={existingDays.includes(i)}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
            <input
              type="time"
              value={newSlot.startTime}
              onChange={(e) => setNewSlot((s) => ({ ...s, startTime: e.target.value }))}
              className="input-field w-32"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
            <input
              type="time"
              value={newSlot.endTime}
              onChange={(e) => setNewSlot((s) => ({ ...s, endTime: e.target.value }))}
              className="input-field w-32"
            />
          </div>
          <button type="submit" disabled={adding} className="btn-primary disabled:opacity-50">
            {adding ? 'Adding...' : 'Add Slot'}
          </button>
        </form>

        <ul className="divide-y divide-gray-200">
          {availability.length === 0 ? (
            <li className="py-4 text-gray-500 text-sm">No slots. Add your weekly availability above.</li>
          ) : (
            availability.map((slot) => (
              <li key={slot._id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{DAYS[slot.dayOfWeek]}</span>
                <span className="text-gray-600 text-sm">
                  {slot.startTime} – {slot.endTime}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(slot)}
                    className={`text-sm px-2 py-1 rounded ${slot.isAvailable ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {slot.isAvailable ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(slot._id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};

export default AvailabilitySchedule;
