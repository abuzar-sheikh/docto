import { useState, useEffect } from 'react';
import { getDoctors } from '../../services/patientApi';
import LoadingSpinner from '../LoadingSpinner';
import BookAppointmentModal from './BookAppointmentModal';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DoctorsList = () => {
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [specialization, setSpecialization] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingDoctor, setBookingDoctor] = useState(null);

  const fetchDoctors = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (specialization.trim()) params.specialization = specialization.trim();
      const res = await getDoctors(params);
      setDoctors(res.data.doctors);
      const p = res.data.pagination;
      setPagination({
        ...p,
        totalPages: Math.ceil((p.total || 0) / (p.limit || 10)) || 1,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors(1);
  }, [specialization]);

  const handlePageChange = (newPage) => {
    fetchDoctors(newPage);
  };

  const handleBookSuccess = () => {
    setBookingDoctor(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <h2 className="text-xl font-semibold text-gray-900">Find a Doctor</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Filter by specialization..."
            className="input-field flex-1 sm:w-64"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
          />
          <button
            type="button"
            onClick={() => fetchDoctors(1)}
            className="btn-primary whitespace-nowrap"
          >
            Search
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">
          No doctors found. Try a different specialization.
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <div key={doc._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Dr. {doc.user?.firstName} {doc.user?.lastName}
                    </h3>
                    <p className="text-sm text-primary-600">{doc.specialization}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Experience: {doc.experience} yrs • Fee: ₹{doc.consultationFee}
                    </p>
                  </div>
                </div>
                {doc.availability?.length > 0 && (
                  <p className="text-xs text-gray-500 mt-2">
                    Available: {doc.availability.map((a) => DAYS[a.dayOfWeek]).join(', ')}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setBookingDoctor(doc)}
                  className="btn-primary w-full mt-4"
                >
                  Book Appointment
                </button>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>
              <span className="flex items-center px-4 text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {bookingDoctor && (
        <BookAppointmentModal
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          onSuccess={handleBookSuccess}
        />
      )}
    </div>
  );
};

export default DoctorsList;
