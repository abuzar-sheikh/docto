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
      await updateAvailability(slot._id, {
        dayOfWeek: slot.dayOfWeek,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isAvailable: !slot.isAvailable,
      });
      await loadAvailability();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this availability slot?')) return;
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
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          Manage Your Schedule
        </h3>
        <p className="text-sm text-slate-600 mt-1">Set your weekly availability for patient appointments</p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Add New Slot Card */}
      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-slate-200">
          <h4 className="text-lg font-semibold text-slate-900">Add New Slot</h4>
          <p className="text-sm text-slate-600 mt-1">Add your availability for a specific day of the week</p>
        </div>

        <form onSubmit={handleAdd} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Day of Week *</label>
              <select
                value={newSlot.dayOfWeek}
                onChange={(e) => setNewSlot((s) => ({ ...s, dayOfWeek: Number(e.target.value) }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all appearance-none cursor-pointer"
              >
                {DAYS.map((d, i) => (
                  <option key={i} value={i} disabled={existingDays.includes(i)}>
                    {d} {existingDays.includes(i) ? '(already set)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Start Time *</label>
              <input
                type="time"
                value={newSlot.startTime}
                onChange={(e) => setNewSlot((s) => ({ ...s, startTime: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">End Time *</label>
              <input
                type="time"
                value={newSlot.endTime}
                onChange={(e) => setNewSlot((s) => ({ ...s, endTime: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={adding || existingDays.includes(parseInt(newSlot.dayOfWeek, 10))}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {adding ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Adding...
                  </>
                ) : (
                  '+ Add Slot'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Slots List Card */}
      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-slate-200">
          <h4 className="text-lg font-semibold text-slate-900">
            Your Availability
            {availability.length > 0 && (
              <span className="ml-2 text-sm font-normal text-slate-600">({availability.length} slots)</span>
            )}
          </h4>
        </div>

        <div className="divide-y divide-slate-200">
          {availability.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-3">📅</div>
              <p className="text-slate-600 font-medium">No availability slots yet</p>
              <p className="text-sm text-slate-500 mt-1">Add your first weekly slot above to start accepting patients</p>
            </div>
          ) : (
            availability.map((slot) => (
              <div
                key={slot._id}
                className="p-5 hover:bg-slate-50 transition-colors flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent min-w-max">
                      {DAYS[slot.dayOfWeek]}
                    </span>
                    <span className="text-slate-600 font-medium">
                      {slot.startTime}
                      <span className="text-slate-400 mx-2">→</span>
                      {slot.endTime}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Duration: {Math.round((parseInt(slot.endTime.split(':')[0]) * 60 + parseInt(slot.endTime.split(':')[1]) - parseInt(slot.startTime.split(':')[0]) * 60 - parseInt(slot.startTime.split(':')[1])) / 60)} hours
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(slot)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                      slot.isAvailable
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {slot.isAvailable ? '✓ Active' : '○ Inactive'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(slot._id)}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium text-sm transition-all"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Info Card */}
      {availability.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-900 font-medium">💡 Tip</p>
          <p className="text-sm text-blue-800 mt-1">
            Patients will see your available slots automatically. You can toggle slots on/off anytime without deleting them. Slots generate 30-minute appointment intervals.
          </p>
        </div>
      )}
    </div>
  );
};

export default AvailabilitySchedule;
