import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import DoctorsList from "../../components/patient/DoctorsList";
import AppointmentsList from "../../components/patient/AppointmentsList";
import LabReportUpload from "../../components/patient/LabReportUpload";

const TABS = [
  { id: "doctors", label: "Find Doctors" },
  { id: "appointments", label: "My Appointments" },
  { id: "lab-reports", label: "Lab Reports" },
];

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("doctors");
  const [showProfile, setShowProfile] = useState(false);

  if (showProfile) {
    return <PatientProfilePage onBack={() => setShowProfile(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                Doctos
              </h1>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
            Welcome Back, <i> {user?.firstName} </i>
          </h2>
          <p className="text-base text-center text-slate-600">
            Manage your healthcare journey and find the best doctors for your
            needs.
          </p>
          <hr className="mt-4 text-red-500" />
        </div>

        <div className="border-b border-slate-200 mb-8">
          <nav className="flex gap-2 sm:gap-8" aria-label="Tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pb-8">
          {activeTab === "doctors" && <DoctorsList />}
          {activeTab === "appointments" && <AppointmentsList />}
          {activeTab === "lab-reports" && <LabReportUpload />}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
