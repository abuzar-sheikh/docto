import { useState, useEffect } from 'react';
import { getDoctors } from '../../services/patientApi';
import LoadingSpinner from '../LoadingSpinner';
import BookAppointmentModal from './BookAppointmentModal';
import DoctorDetailsModal from './DoctorDetailsModal';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DoctorsList = () => {
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [specialization, setSpecialization] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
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
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
          Find a Doctor
        </h3>
        <p className="text-sm text-slate-600">Search and book appointments with qualified healthcare professionals</p>
      </div>

      <div className="bg-white rounded-xl shadow-md border border-slate-100 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by specialization..."
            className="flex-1 px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
          />
          <button
            type="button"
            onClick={() => fetchDoctors(1)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all whitespace-nowrap"
          >
            Search
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md border border-slate-100 text-center py-16">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-slate-600 font-medium">No doctors found</p>
          <p className="text-sm text-slate-500 mt-1">Try searching with a different specialization</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doc) => (
              <div
                key={doc._id}
                onClick={() => setSelectedDoctor(doc)}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-400 transition-all cursor-pointer overflow-hidden group"
              >
                <div className="p-5 space-y-4">
                  {/* Header with verification badge */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                        Dr. {doc.user?.firstName} {doc.user?.lastName}
                      </h3>
                      <p className="text-sm font-medium text-blue-600 truncate">{doc.specialization}</p>
                    </div>
                    {doc.isVerified && (
                      <div className="flex-shrink-0 px-2 py-1 bg-green-50 rounded-full">
                        <span className="text-sm font-semibold text-green-700">✓ Verified</span>
                      </div>
                    )}
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-blue-50 rounded-lg p-2">
                      <p className="text-xs text-slate-600">Experience</p>
                      <p className="text-sm font-bold text-blue-600">{doc.experience}+ yrs</p>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-2">
                      <p className="text-xs text-slate-600">Fee</p>
                      <p className="text-sm font-bold text-emerald-600">₹{doc.consultationFee}</p>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2 py-2">
                    <div className={`w-2 h-2 rounded-full ${doc.isAvailable ? 'bg-green-500' : 'bg-slate-300'}`} />
                    <span className={`text-xs font-medium ${doc.isAvailable ? 'text-green-700' : 'text-slate-600'}`}>
                      {doc.isAvailable ? 'Accepting Patients' : 'Not Available'}
                    </span>
                  </div>

                  {/* Availability Days */}
                  {doc.availability?.length > 0 && (
                    <p className="text-xs text-slate-500 bg-slate-50 px-2 py-2 rounded-lg">
                      <span className="font-medium text-slate-700">Available:</span> {doc.availability.map((a) => DAYS[a.dayOfWeek]).join(', ')}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDoctor(doc);
                      }}
                      className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-200 transition-colors"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBookingDoctor(doc);
                      }}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed"
                      disabled={!doc.isAvailable}
                    >
                      Book
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-4 py-2 bg-slate-200 text-slate-800 font-medium rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-slate-700 font-medium">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="px-4 py-2 bg-slate-200 text-slate-800 font-medium rounded-lg hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

      {selectedDoctor && (
        <DoctorDetailsModal
          doctor={selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
          onBookClick={() => {
            setSelectedDoctor(null); // Close details modal
            setBookingDoctor(selectedDoctor);
          }}
        />
      )}
    </div>
  );
};

export default DoctorsList;
