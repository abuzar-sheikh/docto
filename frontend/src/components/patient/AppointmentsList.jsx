import { useState, useEffect } from 'react';
import { getMyAppointments, cancelAppointment } from '../../services/patientApi';
import LoadingSpinner from '../LoadingSpinner';
import AppointmentStatusBadge from '../AppointmentStatusBadge';

const APPOINTMENT_STATUSES = ['', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await getMyAppointments(params);
      setAppointments(res.data.appointments);
      const p = res.data.pagination;
      setPagination({
        ...p,
        totalPages: Math.ceil((p.total || 0) / (p.limit || 10)) || 1,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments(1);
  }, [statusFilter]);

  const handlePageChange = (newPage) => {
    fetchAppointments(newPage);
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      fetchAppointments(pagination.page);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const date = new Date(d);
    return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <h2 className="text-xl font-semibold text-gray-900">My Appointments</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-48"
        >
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s || 'all'} value={s}>
              {s || 'All statuses'}
            </option>
          ))}
        </select>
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
      ) : appointments.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">
          No appointments found.
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div key={apt._id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-gray-900">
                      Dr. {apt.doctor?.user?.firstName} {apt.doctor?.user?.lastName}
                    </span>
                    <AppointmentStatusBadge status={apt.status} />
                  </div>
                  <p className="text-sm text-primary-600">{apt.doctor?.specialization}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(apt.appointmentDate)} at {apt.appointmentTime}
                  </p>
                  {apt.reason && (
                    <p className="text-sm text-gray-600 mt-1">Reason: {apt.reason}</p>
                  )}
                  <p className="text-sm text-gray-500">Fee: ₹{apt.consultationFee}</p>
                </div>
                <div className="flex items-center gap-2">
                  {apt.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(apt._id)}
                      disabled={cancellingId === apt._id}
                      className="btn-secondary text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      {cancellingId === apt._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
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
    </div>
  );
};

export default AppointmentsList;
