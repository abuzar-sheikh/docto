import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import DoctorProfile from "../../components/doctor/DoctorProfile";
import AvailabilitySchedule from "../../components/doctor/AvailabilitySchedule";
import DoctorAppointments from "../../components/doctor/DoctorAppointments";

const TABS = [
  { id: "appointments", label: "Appointments" },
  { id: "availability", label: "Availability" },
  { id: "profile", label: "Profile" },
];

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("appointments");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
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
          <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent text-center mb-2">
            Doctor Dashboard
          </h2>
          <p className="text-base text-slate-600 text-center italic">
            Welcome back,{" "}
            <b className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {" "}
              Dr. {user?.firstName} {user?.lastName}
            </b>{" "}
            Manage your profile, availability, and appointments.
          </p>
        </div>

        <div className="border-b border-slate-200 mb-8 ">
          <nav className="flex gap-2 sm:gap-8" aria-label="Tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? "border-emerald-600 text-emerald-700"
                    : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pb-8">
          {activeTab === "profile" && <DoctorProfile />}
          {activeTab === "availability" && <AvailabilitySchedule />}
          {activeTab === "appointments" && <DoctorAppointments />}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
