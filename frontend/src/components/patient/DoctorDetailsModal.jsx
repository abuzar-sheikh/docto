const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DoctorDetailsModal = ({ doctor, onClose, onBookClick }) => {
  if (!doctor) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header with close button */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-emerald-50 px-6 sm:px-8 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            {" "}
            Dr. {doctor.user?.firstName} {doctor.user?.lastName} <br />
            <p className="text-sm font-semibold text-blue-600 mb-2">
              --- {doctor.specialization}
            </p>
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-lg transition-colors text-slate-600 hover:text-slate-900"
            aria-label="Close modal"
          >
            X
          </button>
        </div>

        {/* Modal content */}
        <div className="px-6 sm:px-8 py-8 space-y-8">
          {/* Doctor Header Section */}
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Doctor Info */}
            <div className="flex-1">
              <div className="mb-4">
                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${doctor.isAvailable ? "bg-green-500" : "bg-slate-400"}`}
                  />
                  <span
                    className={`text-sm font-medium ${doctor.isAvailable ? "text-green-700" : "text-slate-600"}`}
                  >
                    {doctor.isAvailable
                      ? "Accepting Patients"
                      : "Not Accepting Patients"}
                  </span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    Experience
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-blue-600">
                    {doctor.experience}+ yrs
                  </p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-3">
                  <p className="text-xs sm:text-sm text-slate-600">Fee</p>
                  <p className="text-lg sm:text-xl font-bold text-emerald-600">
                    PKR {doctor.consultationFee}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-xs sm:text-sm text-slate-600">Verified</p>
                  <p className="text-lg sm:text-xl font-bold text-purple-600">
                    {doctor.isVerified ? "✓" : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-200" />

          {/* Bio Section */}
          {doctor.bio && (
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">
                Professional Summary
              </h4>
              <p className="text-slate-700 leading-relaxed">{doctor.bio}</p>
            </div>
          )}

          {/* Languages Section */}
          {doctor.languages && doctor.languages.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">
                Languages
              </h4>
              <div className="flex flex-wrap gap-2">
                {doctor.languages.map((lang, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Availability Section */}
          {doctor.availability && doctor.availability.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">
                Available Days
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {doctor.availability.map((slot, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium text-center border border-emerald-200"
                  >
                    {DAYS[slot.dayOfWeek]}
                    {slot.startTime && slot.endTime && (
                      <div className="text-xs text-emerald-600 mt-1">
                        {slot.startTime} - {slot.endTime}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <h4 className="text-sm font-semibold text-slate-900 mb-2">
              About This Doctor
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <span className="w-4 h-4 bg-blue-500 rounded-full" />
                Licensed Medical Professional
              </li>
              <li className="flex items-center gap-2">
                <span className="w-4 h-4 bg-blue-500 rounded-full" />
                {doctor.isVerified
                  ? "Verified on Docto Platform"
                  : "Profile Under Review"}
              </li>
              <li className="flex items-center gap-2">
                <span className="w-4 h-4 bg-blue-500 rounded-full" />
                {doctor.experience}+ Years of Medical Practice
              </li>
            </ul>
          </div>

          {/* CTA Button */}
          <button
            onClick={onBookClick}
            disabled={!doctor.isAvailable}
            className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {doctor.isAvailable ? "Book Appointment" : "Doctor Not Available"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailsModal;
