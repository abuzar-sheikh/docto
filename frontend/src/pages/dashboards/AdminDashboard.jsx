import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import api from "../../config/api";

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState({});

  useEffect(() => {
    let mounted = true;

    const fetchAll = async () => {
      setLoading(true);
      try {
        const [statsRes, appsRes, docsRes] = await Promise.all([
          api.get('/admin/dashboard/stats'),
          api.get('/admin/appointments', { params: { limit: 5 } }),
          api.get('/admin/doctors', { params: { limit: 50 } }),
        ]);

        if (!mounted) return;

        setStats(statsRes.data?.data ?? null);
        setAppointments(appsRes.data?.data?.appointments ?? []);

        // docsRes returns { data: { doctors, pagination } }
        setDoctors(docsRes.data?.data?.doctors ?? []);
      } catch (err) {
        console.error('Admin dashboard fetch error', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchAll();

    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleVerify = async (id, currentStatus) => {
    // optimistic UI: set loading
    setLoadingDocs((s) => ({ ...s, [id]: true }));
    try {
      const res = await api.patch(`/admin/doctors/${id}/verify`, { isVerified: !currentStatus });
      const updated = res.data?.data?.doctor;
      if (updated) {
        setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));

        // update stats counter for verified doctors if present
        setStats((prev) => {
          if (!prev) return prev;
          const verifiedBefore = currentStatus === true;
          const delta = verifiedBefore ? -1 : 1;
          return {
            ...prev,
            doctors: {
              ...prev.doctors,
              verified: (prev.doctors?.verified ?? 0) + delta,
            },
          };
        });
      }
    } catch (err) {
      console.error('Failed to toggle verification', err);
    } finally {
      setLoadingDocs((s) => ({ ...s, [id]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary-600">Docto Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">{user?.firstName} {user?.lastName}</span>
              <button onClick={logout} className="btn-secondary">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Admin Dashboard</h2>
            <p className="text-gray-600">Welcome, {user?.firstName}!</p>

            <div className="mt-6 space-y-6">
              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded shadow-sm">
                  <div className="text-sm text-gray-500">Total Patients</div>
                  <div className="text-2xl font-semibold text-gray-900">{stats ? stats.users?.patients ?? 0 : '...'}</div>
                </div>

                <div className="p-4 bg-white rounded shadow-sm">
                  <div className="text-sm text-gray-500">Total Doctors</div>
                  <div className="text-2xl font-semibold text-gray-900">{stats ? stats.doctors?.total ?? 0 : '...'}</div>
                </div>

                <div className="p-4 bg-white rounded shadow-sm">
                  <div className="text-sm text-gray-500">Total Appointments</div>
                  <div className="text-2xl font-semibold text-gray-900">{stats ? stats.appointments?.total ?? 0 : '...'}</div>
                </div>
              </div>

              {/* Recent appointments */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Recent Appointments</h3>
                <div className="overflow-x-auto bg-white rounded shadow-sm">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Patient</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Doctor</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {appointments.length === 0 && !loading && (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">No recent appointments</td>
                        </tr>
                      )}
                      {appointments.map((a) => (
                        <tr key={a._id}>
                          <td className="px-4 py-3 text-sm text-gray-700">{a.patient ? `${a.patient.firstName} ${a.patient.lastName}` : '—'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{a.doctor?.user ? `${a.doctor.user.firstName} ${a.doctor.user.lastName}` : '—'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{a.appointmentDate ? new Date(a.appointmentDate).toLocaleString() : '—'}</td>
                          <td className="px-4 py-3 text-sm"><span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{a.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Doctors verification panel */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Doctors</h3>
                <div className="bg-white rounded shadow-sm overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Doctor</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Specialization</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Verified</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {doctors.length === 0 && !loading && (
                        <tr>
                          <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-500">No doctors found</td>
                        </tr>
                      )}
                      {doctors.map((d) => (
                        <tr key={d._id}>
                          <td className="px-4 py-3 text-sm text-gray-700">{d.user ? `${d.user.firstName} ${d.user.lastName}` : '—'}</td>
                          <td className="px-4 py-3 text-sm text-gray-700">{d.specialization ?? '—'}</td>
                          <td className="px-4 py-3 text-sm">{d.isVerified ? <span className="text-green-700 font-semibold">Verified</span> : <span className="text-yellow-600 font-semibold">Unverified</span>}</td>
                          <td className="px-4 py-3 text-sm">
                            <button
                              className={`px-3 py-1 rounded text-sm ${d.isVerified ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}
                              onClick={() => handleToggleVerify(d._id, d.isVerified)}
                              disabled={Boolean(loadingDocs[d._id])}
                            >
                              {loadingDocs[d._id] ? '...' : d.isVerified ? 'Unverify' : 'Approve'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
