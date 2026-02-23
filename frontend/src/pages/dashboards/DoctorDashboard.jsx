import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import DoctorProfile from '../../components/doctor/DoctorProfile';
import AvailabilitySchedule from '../../components/doctor/AvailabilitySchedule';
import DoctorAppointments from '../../components/doctor/DoctorAppointments';

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'availability', label: 'Availability' },
  { id: 'appointments', label: 'Appointments' },
];

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary-600">Docto</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-700 text-sm sm:text-base">
                Dr. {user?.firstName} {user?.lastName}
              </span>
              <button type="button" onClick={logout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h2>
          <p className="text-gray-500 mt-1">Welcome back, Dr. {user?.firstName}!</p>
        </div>

        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-6" aria-label="Tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'profile' && <DoctorProfile />}
        {activeTab === 'availability' && <AvailabilitySchedule />}
        {activeTab === 'appointments' && <DoctorAppointments />}
      </div>
    </div>
  );
};

export default DoctorDashboard;
