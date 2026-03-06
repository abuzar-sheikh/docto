import { useState, useEffect } from "react";
import {
  getMyAppointments,
  cancelAppointment,
} from "../../services/patientApi";
import LoadingSpinner from "../LoadingSpinner";
import AppointmentStatusBadge from "../AppointmentStatusBadge";

const APPOINTMENT_STATUSES = [
  "",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = async (page = 1) => {
    setLoading(true);
    setError("");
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
      setError(err.response?.data?.message || "Failed to load appointments");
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
    if (!window.confirm("Cancel this appointment?")) return;
    setCancellingId(id);
    try {
      await cancelAppointment(id);
      fetchAppointments(pagination.page);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel");
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (d) => {
    if (!d) return "—";
    const date = new Date(d);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
          My Appointments
        </h3>
        <p className="text-sm text-slate-600">View and manage your scheduled appointments</p>
      </div>

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="w-full sm:w-48 px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
      >
        {APPOINTMENT_STATUSES.map((s) => (
          <option key={s || "all"} value={s}>
            {s || "All statuses"}
          </option>
        ))}
      </select>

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
      ) : appointments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md border border-slate-100 text-center py-16">
          <div className="text-5xl mb-4">📅</div>
          <p className="text-slate-600 font-medium">No appointments found</p>
          <p className="text-sm text-slate-500 mt-1">Book your first appointment with a doctor</p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div
                key={apt._id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all p-5"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-slate-900">
                        Dr. {apt.doctor?.user?.firstName} {apt.doctor?.user?.lastName}
                      </h4>
                      <AppointmentStatusBadge status={apt.status} />
                    </div>
                    <p className="text-sm font-medium text-blue-600 mb-2">
                      {apt.doctor?.specialization}
                    </p>
                    <div className="space-y-1 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <span className="text-base">📅</span>
                        {formatDate(apt.appointmentDate)} at {apt.appointmentTime}
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="text-base">💰</span>
                        PKR {apt.consultationFee}
                      </p>
                      {apt.reason && (
                        <p className="flex items-center gap-2">
                          <span className="text-base">📝</span>
                          {apt.reason}
                        </p>
                      )}
                    </div>
                  </div>

                  {apt.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => handleCancel(apt._id)}
                      disabled={cancellingId === apt._id}
                      className="px-6 py-2 text-red-600 bg-red-50 hover:bg-red-100 font-semibold rounded-lg border border-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {cancellingId === apt._id ? "Cancelling..." : "Cancel"}
                    </button>
                  )}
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
    </div>
  );
};

export default AppointmentsList;
