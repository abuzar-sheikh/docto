import { useAuth } from "../../contexts/AuthContext";
import { useCallback, useEffect, useState } from "react";
import api from "../../config/api";

const ROLES = ["Patient", "Doctor", "Admin"];
const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"];

const statusBadge = (status) => {
  if (status === "Completed") {
    return "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300";
  }
  if (status === "Confirmed") {
    return "bg-teal-100 text-teal-800 ring-1 ring-teal-300";
  }
  if (status === "Pending") {
    return "bg-blue-100 text-blue-800 ring-1 ring-blue-300";
  }
  return "bg-slate-100 text-slate-800 ring-1 ring-slate-300";
};

const cardClass = "rounded-3xl border border-slate-100 bg-white shadow-md hover:shadow-lg transition-shadow";
const sectionHeaderClass = "flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5";
const tableHeadClass = "px-4 py-4 text-left text-xs font-bold uppercase tracking-widest text-slate-700 bg-gradient-to-r from-slate-50 to-white";
const tableCellClass = "px-4 py-4 text-sm text-slate-700";
const inputClass =
  "h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const btnBase =
  "h-11 rounded-xl px-4 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50";

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [users, setUsers] = useState([]);
  const [uf, setUf] = useState({ role: "", isActive: "", search: "", page: 1, limit: 10 });
  const [up, setUp] = useState({ page: 1, limit: 10, total: 0 });
  const [selUserId, setSelUserId] = useState("");
  const [selUser, setSelUser] = useState(null);
  const [userForm, setUserForm] = useState({
    firstName: "",
    lastName: "",
    role: "Patient",
    isActive: "true",
  });

  const [doctors, setDoctors] = useState([]);
  const [df, setDf] = useState({
    specialization: "",
    isAvailable: "",
    isVerified: "",
    search: "",
    page: 1,
    limit: 10,
  });
  const [dp, setDp] = useState({ page: 1, limit: 10, total: 0 });
  const [selDoctorId, setSelDoctorId] = useState("");
  const [selDoctor, setSelDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState({
    specialization: "",
    qualifications: "[]",
    experience: "",
    bio: "",
    consultationFee: "",
    languages: "",
    isAvailable: "true",
    isVerified: "false",
  });

  const [appointments, setAppointments] = useState([]);
  const [af, setAf] = useState({
    status: "",
    doctorId: "",
    patientId: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 10,
  });
  const [ap, setAp] = useState({ page: 1, limit: 10, total: 0 });
  const [selAppointment, setSelAppointment] = useState(null);

  const [loading, setLoading] = useState(false);

  const safe = (fn) => async (...args) => {
    setErr("");
    setMsg("");
    setLoading(true);
    try {
      await fn(...args);
    } catch (e) {
      console.error(e);
      setErr(e?.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = useCallback(
    safe(async () => {
      const r = await api.get("/admin/dashboard/stats");
      setStats(r.data?.data || null);
    }),
    [],
  );

  const fetchUsers = useCallback(
    safe(async () => {
      const params = { page: uf.page, limit: uf.limit };
      if (uf.role) params.role = uf.role;
      if (uf.isActive !== "") params.isActive = uf.isActive;
      if (uf.search.trim()) params.search = uf.search.trim();
      const r = await api.get("/admin/users", { params });
      setUsers(r.data?.data?.users || []);
      setUp(r.data?.data?.pagination || { page: 1, limit: 10, total: 0 });
    }),
    [uf],
  );

  const fetchDoctors = useCallback(
    safe(async () => {
      const params = { page: df.page, limit: df.limit };
      if (df.specialization.trim()) params.specialization = df.specialization.trim();
      if (df.isAvailable !== "") params.isAvailable = df.isAvailable;
      if (df.isVerified !== "") params.isVerified = df.isVerified;
      if (df.search.trim()) params.search = df.search.trim();
      const r = await api.get("/admin/doctors", { params });
      setDoctors(r.data?.data?.doctors || []);
      setDp(r.data?.data?.pagination || { page: 1, limit: 10, total: 0 });
    }),
    [df],
  );

  const fetchAppointments = useCallback(
    safe(async () => {
      const params = { page: af.page, limit: af.limit };
      if (af.status) params.status = af.status;
      if (af.doctorId.trim()) params.doctorId = af.doctorId.trim();
      if (af.patientId.trim()) params.patientId = af.patientId.trim();
      if (af.startDate) params.startDate = af.startDate;
      if (af.endDate) params.endDate = af.endDate;
      const r = await api.get("/admin/appointments", { params });
      setAppointments(r.data?.data?.appointments || []);
      setAp(r.data?.data?.pagination || { page: 1, limit: 10, total: 0 });
    }),
    [af],
  );

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchDoctors();
    fetchAppointments();
  }, [fetchStats, fetchUsers, fetchDoctors, fetchAppointments]);

  const getUserById = safe(async (id) => {
    const r = await api.get(`/admin/users/${id}`);
    const u = r.data?.data?.user;
    setSelUserId(id);
    setSelUser(u || null);
    setUserForm({
      firstName: u?.firstName || "",
      lastName: u?.lastName || "",
      role: u?.role || "Patient",
      isActive: u?.isActive ? "true" : "false",
    });
  });

  const updateUser = safe(async () => {
    if (!selUserId) return;
    await api.patch(`/admin/users/${selUserId}`, {
      firstName: userForm.firstName.trim(),
      lastName: userForm.lastName.trim(),
      role: userForm.role,
      isActive: userForm.isActive === "true",
    });
    setMsg("User updated");
    await Promise.all([fetchUsers(), fetchStats(), getUserById(selUserId)]);
  });

  const toggleUser = safe(async (u) => {
    const id = u.id || u._id;
    await api.patch(`/admin/users/${id}/activate`, { isActive: !u.isActive });
    setMsg("User status updated");
    await Promise.all([fetchUsers(), fetchStats()]);
  });

  const deleteUser = safe(async (u) => {
    const id = u.id || u._id;
    if (!window.confirm("Delete user?")) return;
    await api.delete(`/admin/users/${id}`);
    setMsg("User deleted");
    if (selUserId === id) {
      setSelUserId("");
      setSelUser(null);
    }
    await Promise.all([fetchUsers(), fetchStats()]);
  });

  const getDoctorById = safe(async (id) => {
    const r = await api.get(`/admin/doctors/${id}`);
    const d = r.data?.data?.doctor;
    setSelDoctorId(id);
    setSelDoctor(d || null);
    setDoctorForm({
      specialization: d?.specialization || "",
      qualifications: JSON.stringify(d?.qualifications || [], null, 2),
      experience: d?.experience?.toString() || "",
      bio: d?.bio || "",
      consultationFee: d?.consultationFee?.toString() || "",
      languages: Array.isArray(d?.languages) ? d.languages.join(", ") : "",
      isAvailable: d?.isAvailable ? "true" : "false",
      isVerified: d?.isVerified ? "true" : "false",
    });
  });

  const updateDoctor = safe(async () => {
    if (!selDoctorId) return;
    const qualifications = doctorForm.qualifications.trim()
      ? JSON.parse(doctorForm.qualifications)
      : [];
    await api.patch(`/admin/doctors/${selDoctorId}`, {
      specialization: doctorForm.specialization.trim(),
      qualifications,
      experience: doctorForm.experience ? Number(doctorForm.experience) : 0,
      bio: doctorForm.bio,
      consultationFee: doctorForm.consultationFee ? Number(doctorForm.consultationFee) : 0,
      languages: doctorForm.languages
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
      isAvailable: doctorForm.isAvailable === "true",
      isVerified: doctorForm.isVerified === "true",
    });
    setMsg("Doctor updated");
    await Promise.all([fetchDoctors(), fetchStats(), getDoctorById(selDoctorId)]);
  });

  const verifyDoctor = safe(async (d) => {
    await api.patch(`/admin/doctors/${d._id}/verify`, { isVerified: !d.isVerified });
    setMsg("Doctor verification updated");
    await Promise.all([fetchDoctors(), fetchStats()]);
  });

  const deleteDoctor = safe(async (d) => {
    if (!window.confirm("Delete doctor profile?")) return;
    await api.delete(`/admin/doctors/${d._id}`);
    setMsg("Doctor deleted");
    if (selDoctorId === d._id) {
      setSelDoctorId("");
      setSelDoctor(null);
    }
    await Promise.all([fetchDoctors(), fetchStats()]);
  });

  const getAppointmentById = safe(async (id) => {
    const r = await api.get(`/admin/appointments/${id}`);
    setSelAppointment(r.data?.data?.appointment || null);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-blue-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/8 via-blue-700/8 to-teal-600/8" />
          <div className="relative flex flex-col gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Admin Dashboard</p>
              <h1 className="text-3xl font-bold text-slate-900">Docto Control Center</h1>
              <p className="text-sm text-slate-600">Welcome, {user?.firstName} {user?.lastName}</p>
            </div>
            <button
              onClick={logout}
              className={`${btnBase} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-sm`}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Alerts */}
        <div className="mt-6 space-y-3">
          {msg ? (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4 flex items-start gap-3">
              <div className="text-emerald-600 mt-0.5">✓</div>
              <div>
                <p className="text-sm font-semibold text-emerald-900">{msg}</p>
              </div>
            </div>
          ) : null}
          {err ? (
            <div className="rounded-2xl border border-slate-300 bg-gradient-to-r from-slate-100 to-slate-50 px-5 py-4 flex items-start gap-3">
              <div className="text-slate-600 mt-0.5">⚠</div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{err}</p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Stats Cards */}
        <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Users Card */}
          <div className={`${cardClass} p-6 bg-gradient-to-br from-blue-50 to-white`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Users</p>
                <p className="mt-2 text-4xl font-bold text-blue-700">{stats?.users?.total ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-blue-100 p-3 text-xl">👥</div>
            </div>
            <div className="mt-3 h-1 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full" />
          </div>

          {/* Doctors Card */}
          <div className={`${cardClass} p-6 bg-gradient-to-br from-emerald-50 to-white`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Doctors</p>
                <p className="mt-2 text-4xl font-bold text-emerald-700">{stats?.doctors?.total ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-emerald-100 p-3 text-xl">⚕️</div>
            </div>
            <div className="mt-3 h-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-full" />
          </div>

          {/* Appointments Card */}
          <div className={`${cardClass} p-6 bg-gradient-to-br from-teal-50 to-white`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Appointments</p>
                <p className="mt-2 text-4xl font-bold text-teal-700">{stats?.appointments?.total ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-teal-100 p-3 text-xl">📅</div>
            </div>
            <div className="mt-3 h-1 bg-gradient-to-r from-teal-600 to-blue-600 rounded-full" />
          </div>

          {/* Lab Reports Card */}
          <div className={`${cardClass} p-6 bg-gradient-to-br from-slate-50 to-white`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Lab Reports</p>
                <p className="mt-2 text-4xl font-bold text-slate-700">{stats?.labReports?.total ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-xl">📋</div>
            </div>
            <div className="mt-3 h-1 bg-gradient-to-r from-slate-400 to-slate-600 rounded-full" />
          </div>
        </section>

        {/* User Management */}
        <section className={`${cardClass} mt-8 overflow-hidden`}>
          <div className={`${sectionHeaderClass} bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white`}>
            <div>
              <h2 className="text-lg font-bold">User Management</h2>
              <p className="text-xs text-blue-100 mt-1">Manage system users and permissions</p>
            </div>
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm">
              {up.total} Users
            </span>
          </div>
          <div className="space-y-5 p-6">
            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
              <input
                placeholder="Search user..."
                className={inputClass}
                value={uf.search}
                onChange={(e) => setUf({ ...uf, page: 1, search: e.target.value })}
              />
              <select className={inputClass} value={uf.role} onChange={(e) => setUf({ ...uf, page: 1, role: e.target.value })}>
                <option value="">All roles</option>
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
              <select className={inputClass} value={uf.isActive} onChange={(e) => setUf({ ...uf, page: 1, isActive: e.target.value })}>
                <option value="">All status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <button className={`${btnBase} bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-lg hover:from-blue-700 hover:to-blue-800`} onClick={fetchUsers}>
                Refresh
              </button>
              <div className="flex gap-2">
                <button
                  className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
                  disabled={up.page <= 1}
                  onClick={() => setUf({ ...uf, page: uf.page - 1 })}
                >
                  ← Prev
                </button>
                <button
                  className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
                  disabled={up.page * up.limit >= up.total}
                  onClick={() => setUf({ ...uf, page: uf.page + 1 })}
                >
                  Next →
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-white">
                    <th className={tableHeadClass}>Name</th>
                    <th className={tableHeadClass}>Email</th>
                    <th className={tableHeadClass}>Role</th>
                    <th className={tableHeadClass}>Status</th>
                    <th className={tableHeadClass}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {users.map((u) => {
                    const id = u.id || u._id;
                    return (
                      <tr key={id} className="hover:bg-blue-50/40 transition">
                        <td className={tableCellClass}>
                          <span className="font-medium text-slate-900">{u.firstName} {u.lastName}</span>
                        </td>
                        <td className={tableCellClass}>{u.email}</td>
                        <td className={tableCellClass}>
                          <span className="inline-block px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold">
                            {u.role}
                          </span>
                        </td>
                        <td className={tableCellClass}>
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
                            {u.isActive ? "✓ Active" : "○ Inactive"}
                          </span>
                        </td>
                        <td className={`${tableCellClass} whitespace-nowrap`}>
                          <div className="flex gap-2">
                            <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition" onClick={() => getUserById(id)}>View</button>
                            <button className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 transition" onClick={() => toggleUser(u)}>{u.isActive ? "Deactivate" : "Activate"}</button>
                            <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 transition" onClick={() => deleteUser(u)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Edit Form */}
            {selUser ? (
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/60 to-blue-50/30 p-5">
                <p className="mb-4 text-sm font-bold text-blue-900">✎ Edit User</p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                  <input className={inputClass} placeholder="First Name" value={userForm.firstName} onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} />
                  <input className={inputClass} placeholder="Last Name" value={userForm.lastName} onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} />
                  <select className={inputClass} value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                    {ROLES.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  <select className={inputClass} value={userForm.isActive} onChange={(e) => setUserForm({ ...userForm, isActive: e.target.value })}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                  <button className={`${btnBase} bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:shadow-lg hover:from-blue-700 hover:to-blue-800`} onClick={updateUser}>
                    Save Changes
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Doctor Management */}
        <section className={`${cardClass} mt-8 overflow-hidden`}>
          <div className={`${sectionHeaderClass} bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white`}>
            <div>
              <h2 className="text-lg font-bold">Doctor Management</h2>
              <p className="text-xs text-emerald-100 mt-1">Manage and verify medical professionals</p>
            </div>
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm">
              {dp.total} Doctors
            </span>
          </div>
          <div className="space-y-5 p-6">
            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
              <input placeholder="Search doctor..." className={inputClass} value={df.search} onChange={(e) => setDf({ ...df, page: 1, search: e.target.value })} />
              <input placeholder="Specialization..." className={inputClass} value={df.specialization} onChange={(e) => setDf({ ...df, page: 1, specialization: e.target.value })} />
              <select className={inputClass} value={df.isAvailable} onChange={(e) => setDf({ ...df, page: 1, isAvailable: e.target.value })}>
                <option value="">All availability</option>
                <option value="true">Available</option>
                <option value="false">Unavailable</option>
              </select>
              <select className={inputClass} value={df.isVerified} onChange={(e) => setDf({ ...df, page: 1, isVerified: e.target.value })}>
                <option value="">All verification</option>
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>
              <button className={`${btnBase} bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-lg hover:from-emerald-700 hover:to-teal-700`} onClick={fetchDoctors}>Refresh</button>
              <div className="flex gap-2">
                <button className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`} disabled={dp.page <= 1} onClick={() => setDf({ ...df, page: df.page - 1 })}>← Prev</button>
                <button className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`} disabled={dp.page * dp.limit >= dp.total} onClick={() => setDf({ ...df, page: df.page + 1 })}>Next →</button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-white">
                    <th className={tableHeadClass}>Doctor</th>
                    <th className={tableHeadClass}>Specialization</th>
                    <th className={tableHeadClass}>Available</th>
                    <th className={tableHeadClass}>Verified</th>
                    <th className={tableHeadClass}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {doctors.map((d) => (
                    <tr key={d._id} className="hover:bg-emerald-50/40 transition">
                      <td className={tableCellClass}>
                        <span className="font-medium text-slate-900">{d.user ? `${d.user.firstName} ${d.user.lastName}` : "N/A"}</span>
                      </td>
                      <td className={tableCellClass}>{d.specialization}</td>
                      <td className={tableCellClass}>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${d.isAvailable ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
                          {d.isAvailable ? "✓ Available" : "○ Unavailable"}
                        </span>
                      </td>
                      <td className={tableCellClass}>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${d.isVerified ? "bg-teal-100 text-teal-700" : "bg-blue-100 text-blue-700"}`}>
                          {d.isVerified ? "✓ Verified" : "⧗ Pending"}
                        </span>
                      </td>
                      <td className={`${tableCellClass} whitespace-nowrap`}>
                        <div className="flex gap-2">
                          <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition" onClick={() => getDoctorById(d._id)}>View</button>
                          <button className="rounded-lg border border-teal-200 px-3 py-2 text-xs font-bold text-teal-700 hover:bg-teal-50 transition" onClick={() => verifyDoctor(d)}>{d.isVerified ? "Unverify" : "Verify"}</button>
                          <button className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 transition" onClick={() => deleteDoctor(d)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Edit Form */}
            {selDoctor ? (
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50/60 to-teal-50/60 p-5">
                <p className="mb-4 text-sm font-bold text-emerald-900">✎ Edit Doctor Profile</p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input className={inputClass} placeholder="Specialization" value={doctorForm.specialization} onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })} />
                  <input className={inputClass} placeholder="Experience (years)" value={doctorForm.experience} onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })} />
                  <input className={inputClass} placeholder="Consultation fee" value={doctorForm.consultationFee} onChange={(e) => setDoctorForm({ ...doctorForm, consultationFee: e.target.value })} />
                  <input className={inputClass} placeholder="Languages (comma separated)" value={doctorForm.languages} onChange={(e) => setDoctorForm({ ...doctorForm, languages: e.target.value })} />
                  <select className={inputClass} value={doctorForm.isAvailable} onChange={(e) => setDoctorForm({ ...doctorForm, isAvailable: e.target.value })}>
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                  </select>
                  <select className={inputClass} value={doctorForm.isVerified} onChange={(e) => setDoctorForm({ ...doctorForm, isVerified: e.target.value })}>
                    <option value="true">Verified</option>
                    <option value="false">Unverified</option>
                  </select>
                  <textarea rows={3} className={`${inputClass} h-auto py-2 md:col-span-2`} placeholder="Bio / Professional Summary" value={doctorForm.bio} onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })} />
                  <textarea rows={5} className={`${inputClass} h-auto py-2 font-mono text-xs md:col-span-2`} placeholder="Qualifications (JSON format)" value={doctorForm.qualifications} onChange={(e) => setDoctorForm({ ...doctorForm, qualifications: e.target.value })} />
                  <button className={`${btnBase} bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-lg hover:from-emerald-700 hover:to-teal-700 md:col-span-2`} onClick={updateDoctor}>Save Changes</button>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Appointment Management */}
        <section className={`${cardClass} mt-8 overflow-hidden`}>
          <div className={`${sectionHeaderClass} bg-gradient-to-r from-blue-700 via-blue-700 to-teal-700 text-white`}>
            <div>
              <h2 className="text-lg font-bold">Appointment Management</h2>
              <p className="text-xs text-blue-100 mt-1">Monitor and review all patient appointments</p>
            </div>
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm">
              {ap.total} Appointments
            </span>
          </div>
          <div className="space-y-5 p-6">
            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
              <select className={inputClass} value={af.status} onChange={(e) => setAf({ ...af, page: 1, status: e.target.value })}>
                <option value="">All Status</option>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <input className={inputClass} placeholder="Doctor ID..." value={af.doctorId} onChange={(e) => setAf({ ...af, page: 1, doctorId: e.target.value })} />
              <input className={inputClass} placeholder="Patient ID..." value={af.patientId} onChange={(e) => setAf({ ...af, page: 1, patientId: e.target.value })} />
              <input type="date" className={inputClass} value={af.startDate} onChange={(e) => setAf({ ...af, page: 1, startDate: e.target.value })} />
              <input type="date" className={inputClass} value={af.endDate} onChange={(e) => setAf({ ...af, page: 1, endDate: e.target.value })} />
              <button className={`${btnBase} bg-gradient-to-r from-blue-700 to-blue-800 text-white hover:shadow-lg hover:from-blue-800 hover:to-blue-900`} onClick={fetchAppointments}>Refresh</button>
              <div className="flex gap-2">
                <button className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`} disabled={ap.page <= 1} onClick={() => setAf({ ...af, page: af.page - 1 })}>← Prev</button>
                <button className={`${btnBase} flex-1 border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`} disabled={ap.page * ap.limit >= ap.total} onClick={() => setAf({ ...af, page: af.page + 1 })}>Next →</button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-white">
                    <th className={tableHeadClass}>Patient</th>
                    <th className={tableHeadClass}>Doctor</th>
                    <th className={tableHeadClass}>Date & Time</th>
                    <th className={tableHeadClass}>Status</th>
                    <th className={tableHeadClass}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {appointments.map((a) => (
                    <tr key={a._id} className="hover:bg-blue-50/40 transition">
                      <td className={tableCellClass}>
                        <span className="font-medium text-slate-900">{a.patient ? `${a.patient.firstName} ${a.patient.lastName}` : "N/A"}</span>
                      </td>
                      <td className={tableCellClass}>
                        <span className="font-medium text-slate-900">{a.doctor?.user ? `${a.doctor.user.firstName} ${a.doctor.user.lastName}` : "N/A"}</span>
                      </td>
                      <td className={tableCellClass}>
                        <div className="text-sm">
                          <p className="font-medium">{a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : "N/A"}</p>
                          <p className="text-slate-500">{a.appointmentTime || "—"}</p>
                        </div>
                      </td>
                      <td className={tableCellClass}>
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusBadge(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className={tableCellClass}>
                        <button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition" onClick={() => getAppointmentById(a._id)}>
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Details */}
            {selAppointment ? (
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50/60 to-teal-50/60 p-6">
                <p className="mb-4 text-sm font-bold text-blue-900">📋 Appointment Details</p>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Patient</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{selAppointment.patient?.firstName} {selAppointment.patient?.lastName}</p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Doctor</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{selAppointment.doctor?.user?.firstName} {selAppointment.doctor?.user?.lastName}</p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Status</p>
                    <p className="mt-2">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusBadge(selAppointment.status)}`}>
                        {selAppointment.status}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Appointment Date</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{selAppointment.appointmentDate ? new Date(selAppointment.appointmentDate).toLocaleString() : "N/A"}</p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Time</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{selAppointment.appointmentTime || "N/A"}</p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase">Reason</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">{selAppointment.reason || "N/A"}</p>
                  </div>
                  <div className="rounded-xl bg-white/60 backdrop-blur-sm p-4 border border-slate-100 md:col-span-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">Notes</p>
                    <p className="mt-1 text-base text-slate-900">{selAppointment.notes || "No notes provided"}</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Loading Indicator */}
        {loading ? (
          <div className="mt-8 flex items-center justify-center space-x-2">
            <div className="h-3 w-3 rounded-full bg-blue-600 animate-pulse" />
            <div className="h-3 w-3 rounded-full bg-teal-600 animate-pulse delay-100" />
            <div className="h-3 w-3 rounded-full bg-emerald-600 animate-pulse delay-200" />
            <p className="ml-3 text-sm font-medium text-slate-600">Processing...</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default AdminDashboard;
