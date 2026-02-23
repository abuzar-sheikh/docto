import { useAuth } from "../../contexts/AuthContext";

const AdminDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary-600">
                Docto Admin
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                {user?.firstName} {user?.lastName}
              </span>
              <button onClick={logout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Admin Dashboard
            </h2>
            <p className="text-gray-600">Welcome, {user?.firstName}!</p>
            <p className="text-gray-600 mt-2">Admin features coming soon...</p>
            // TODO: Admin Dashboard Content // Show summary cards: // - Total
            Patients // - Total Doctors // - Total Appointments // // Add
            sections below cards: // 1. Recent Appointments table // 2. Doctors
            list with approve / block actions // // Use existing axios service
            // Fetch data from admin APIs // Keep everything inside this page
            (no new pages)
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
