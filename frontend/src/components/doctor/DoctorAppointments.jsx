import { useState, useEffect } from 'react';
import {
  getMyAppointments,
  confirmAppointment,
  cancelAppointment,
  completeAppointment,
} from '../../services/doctorApi';
import LoadingSpinner from '../LoadingSpinner';
import AppointmentStatusBadge from '../AppointmentStatusBadge';
import PatientLabReports from './PatientLabReports';

const STATUSES = ['', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actioningId, setActioningId] = useState(null);
  const [viewReportsPatientId, setViewReportsPatientId] = useState(null);
  const [completeNotes, setCompleteNotes] = useState({});

  const fetchAppointments = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await getMyAppointments(params);
      setAppointments(res.data.appointments || []);
      const p = res.data.pagination || {};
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

  const handleConfirm = async (id) => {
    setActioningId(id);
    try {
      await confirmAppointment(id);
      fetchAppointments(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm');
    } finally {
      setActioningId(null);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Cancellation reason (optional):');
    if (reason === null) return;
    setActioningId(id);
    try {
      await cancelAppointment(id, reason);
      fetchAppointments(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setActioningId(null);
    }
  };

  const handleComplete = async (id) => {
    const notes = completeNotes[id] || window.prompt('Notes (optional):');
    if (notes === null && !completeNotes[id]) return;
    setActioningId(id);
    try {
      await completeAppointment(id, notes || '');
      setCompleteNotes((prev) => ({ ...prev, [id]: '' }));
      fetchAppointments(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete');
    } finally {
      setActioningId(null);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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
          {STATUSES.map((s) => (
            <option key={s || 'all'} value={s}>
              {s || 'All statuses'}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">No appointments.</div>
      ) : (
        <>
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div key={apt._id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {apt.patient?.firstName} {apt.patient?.lastName}
                      </span>
                      <AppointmentStatusBadge status={apt.status} />
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {formatDate(apt.appointmentDate)} at {apt.appointmentTime}
                    </p>
                    {apt.reason && <p className="text-sm text-gray-600 mt-1">Reason: {apt.reason}</p>}
                    <p className="text-sm text-gray-500">Fee: ₹{apt.consultationFee}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewReportsPatientId(apt.patient?._id || apt.patient)}
                      className="btn-secondary text-sm"
                    >
                      View Lab Reports
                    </button>
                    {apt.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleConfirm(apt._id)}
                          disabled={actioningId === apt._id}
                          className="btn-primary text-sm disabled:opacity-50"
                        >
                          {actioningId === apt._id ? '...' : 'Accept'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(apt._id)}
                          disabled={actioningId === apt._id}
                          className="btn-secondary text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {apt.status === 'Confirmed' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Notes"
                          className="input-field w-32 text-sm"
                          value={completeNotes[apt._id] || ''}
                          onChange={(e) =>
                            setCompleteNotes((prev) => ({ ...prev, [apt._id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() => handleComplete(apt._id)}
                          disabled={actioningId === apt._id}
                          className="btn-primary text-sm disabled:opacity-50"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => fetchAppointments(pagination.page - 1)}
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
                onClick={() => fetchAppointments(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {viewReportsPatientId && (
        <PatientLabReports
          patientId={viewReportsPatientId}
          onClose={() => setViewReportsPatientId(null)}
        />
      )}
    </div>
  );
};

export default DoctorAppointments;
