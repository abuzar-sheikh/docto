import { useState, useEffect } from 'react';
import { bookAppointment, getDoctorAvailability } from '../../services/patientApi';
import LoadingSpinner from '../LoadingSpinner';

const BookAppointmentModal = ({ doctor, onClose, onSuccess }) => {
  const [date, setDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [error, setError] = useState('');
  const [availability, setAvailability] = useState([]);

  const today = new Date().toISOString().split('T')[0];

  // Fetch doctor availability on mount
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        setSlotsLoading(true);
        const response = await getDoctorAvailability(doctor._id);
        setAvailability(response.data.availability || []);
        setError('');
      } catch (err) {
        setError('Failed to load doctor availability');
        console.error(err);
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchAvailability();
  }, [doctor._id]);

  // Generate available slots when date changes
  useEffect(() => {
    if (!date || !availability.length) {
      setAvailableSlots([]);
      setSelectedSlot(null);
      return;
    }

    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.getDay(); // 0 = Sunday, 6 = Saturday

    // Find availability for the selected day
    const dayAvailability = availability.find((a) => a.dayOfWeek === dayOfWeek);

    if (!dayAvailability || !dayAvailability.isAvailable) {
      setAvailableSlots([]);
      setSelectedSlot(null);
      return;
    }

    // Generate 30-minute slots between start and end times
    const slots = [];
    const [startHour, startMin] = dayAvailability.startTime.split(':').map(Number);
    const [endHour, endMin] = dayAvailability.endTime.split(':').map(Number);

    let currentHour = startHour;
    let currentMin = startMin;
    const endTotalMin = endHour * 60 + endMin;

    while (currentHour * 60 + currentMin < endTotalMin) {
      const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
      slots.push(timeStr);
      currentMin += 30;
      if (currentMin >= 60) {
        currentMin -= 60;
        currentHour += 1;
      }
    }

    setAvailableSlots(slots);
    setSelectedSlot(null);
  }, [date, availability]);

  const handleDateChange = (e) => {
    setDate(e.target.value);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      setError('Please select a time slot');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await bookAppointment({
        doctorId: doctor._id,
        appointmentDate: new Date(date).toISOString().split('T')[0],
        appointmentTime: selectedSlot,
        reason: reason.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto border border-slate-200">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-slate-900">
              Book with Dr. {doctor.user?.firstName} {doctor.user?.lastName}
            </h3>
            <p className="text-sm font-medium text-blue-600 mt-1">{doctor.specialization}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-3 py-3 rounded-r-lg text-sm">
                {error}
              </div>
            )}

            {slotsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="md" />
              </div>
            ) : !availability.length ? (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 px-3 py-3 rounded-r-lg text-sm">
                Doctor has not set their availability yet
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Select Date *</label>
                  <input
                    type="date"
                    required
                    min={today}
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                    value={date}
                    onChange={handleDateChange}
                  />
                  {date && availableSlots.length === 0 && !slotsLoading && (
                    <p className="mt-2 text-sm text-yellow-600 font-medium">
                      No availability on this day
                    </p>
                  )}
                </div>

                {date && availableSlots.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-3">Select Time Slot *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => handleSlotSelect(slot)}
                          className={`py-3 px-2 rounded-lg text-sm font-medium transition-all ${
                            selectedSlot === slot
                              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                              : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Reason (optional)</label>
                  <textarea
                    rows={2}
                    className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all resize-none"
                    placeholder="Brief reason for visit"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="flex gap-2 pt-4">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-3 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !selectedSlot || !availability.length || slotsLoading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointmentModal;
