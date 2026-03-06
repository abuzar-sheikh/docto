import { useState, useEffect } from "react";
import {
  getMyProfile,
  createProfile,
  updateProfile,
} from "../../services/doctorApi";
import LoadingSpinner from "../LoadingSpinner";

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    specialization: "",
    experience: "",
    bio: "",
    consultationFee: "",
    languages: "",
    isAvailable: true,
  });

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getMyProfile();
      const doc = res.data.doctor;
      setProfile(doc);
      setFormData({
        specialization: doc.specialization || "",
        experience: doc.experience ?? "",
        bio: doc.bio || "",
        consultationFee: doc.consultationFee ?? "",
        languages: Array.isArray(doc.languages) ? doc.languages.join(", ") : "",
        isAvailable: doc.isAvailable !== false,
      });
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
        setFormData({
          specialization: "",
          experience: "",
          bio: "",
          consultationFee: "",
          languages: "",
          isAvailable: true,
        });
      } else {
        setError(err.response?.data?.message || "Failed to load profile");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        specialization: formData.specialization.trim(),
        experience:
          formData.experience === "" ? 0 : parseInt(formData.experience, 10),
        bio: formData.bio.trim() || undefined,
        consultationFee:
          formData.consultationFee === ""
            ? 0
            : parseFloat(formData.consultationFee),
        languages: formData.languages
          ? formData.languages
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        isAvailable: formData.isAvailable,
      };
      if (profile) {
        await updateProfile(payload);
      } else {
        await createProfile(payload);
      }
      await loadProfile();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          {profile ? "Edit Your Profile" : "Create Doctor Profile"}
        </h3>
        {profile && (
          <p className="text-sm text-slate-600 mt-1">
            Dr. {profile.user?.firstName} {profile.user?.lastName}
          </p>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden"
      >
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-slate-200">
          <h4 className="text-lg font-semibold text-slate-900">
            Professional Information
          </h4>
          <p className="text-sm text-slate-600 mt-1">
            Update your medical profile details
          </p>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Specialization *<span className="text-emerald-600 ml-1">●</span>
              </label>
              <input
                type="text"
                name="specialization"
                required
                placeholder="e.g., Cardiology, Neurology"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
                value={formData.specialization}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Consultation Fee (PKR) *
                <span className="text-emerald-600 ml-1">●</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-600 font-medium">
                  PKR
                </span>
                <input
                  type="number"
                  name="consultationFee"
                  min={0}
                  step="0.01"
                  required
                  placeholder="50"
                  className="w-full pl-16 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
                  value={formData.consultationFee}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Years of Experience
              </label>
              <input
                type="number"
                name="experience"
                min={0}
                placeholder="10"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
                value={formData.experience}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Languages (comma-separated)
              </label>
              <input
                type="text"
                name="languages"
                placeholder="English, Hindi, Spanish"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all"
                value={formData.languages}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Professional Bio
            </label>
            <textarea
              name="bio"
              rows={4}
              placeholder="Tell patients about your experience, specialties, and approach to healthcare..."
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white transition-all resize-none"
              value={formData.bio}
              onChange={handleChange}
            />
            <p className="text-xs text-slate-500 mt-1">
              Maximum 1000 characters
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Availability
            </label>
            <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors">
              <input
                type="checkbox"
                id="isAvailable"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                className="w-4 h-4 accent-emerald-600"
              />
              <label
                htmlFor="isAvailable"
                className="flex-1 text-sm text-slate-700 cursor-pointer font-medium"
              >
                I am accepting new patients
              </label>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full ${formData.isAvailable ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-600"}`}
              >
                {formData.isAvailable ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold py-3 rounded-lg hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving && <LoadingSpinner size="sm" />}
            {profile ? "Save Changes" : "Create Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;
