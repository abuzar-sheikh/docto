import { useState, useEffect } from 'react';
import { getMyProfile, createProfile, updateProfile } from '../../services/doctorApi';
import LoadingSpinner from '../LoadingSpinner';

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    specialization: '',
    experience: '',
    bio: '',
    consultationFee: '',
    languages: '',
    isAvailable: true,
  });

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyProfile();
      const doc = res.data.doctor;
      setProfile(doc);
      setFormData({
        specialization: doc.specialization || '',
        experience: doc.experience ?? '',
        bio: doc.bio || '',
        consultationFee: doc.consultationFee ?? '',
        languages: Array.isArray(doc.languages) ? doc.languages.join(', ') : '',
        isAvailable: doc.isAvailable !== false,
      });
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
        setFormData({
          specialization: '',
          experience: '',
          bio: '',
          consultationFee: '',
          languages: '',
          isAvailable: true,
        });
      } else {
        setError(err.response?.data?.message || 'Failed to load profile');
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
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        specialization: formData.specialization.trim(),
        experience: formData.experience === '' ? 0 : parseInt(formData.experience, 10),
        bio: formData.bio.trim() || undefined,
        consultationFee: formData.consultationFee === '' ? 0 : parseFloat(formData.consultationFee),
        languages: formData.languages
          ? formData.languages.split(',').map((s) => s.trim()).filter(Boolean)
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
      setError(err.response?.data?.message || 'Failed to save profile');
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
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">
        {profile ? 'Edit Profile' : 'Create Doctor Profile'}
      </h2>
      {profile && (
        <p className="text-sm text-gray-500">
          Dr. {profile.user?.firstName} {profile.user?.lastName}
        </p>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="card space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
          <input
            type="text"
            name="specialization"
            required
            className="input-field"
            value={formData.specialization}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
          <input
            type="number"
            name="experience"
            min={0}
            className="input-field"
            value={formData.experience}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Consultation fee (₹) *</label>
          <input
            type="number"
            name="consultationFee"
            min={0}
            step="any"
            required
            className="input-field"
            value={formData.consultationFee}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            name="bio"
            rows={3}
            className="input-field"
            value={formData.bio}
            onChange={handleChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Languages (comma-separated)</label>
          <input
            type="text"
            name="languages"
            className="input-field"
            placeholder="English, Hindi"
            value={formData.languages}
            onChange={handleChange}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isAvailable"
            name="isAvailable"
            checked={formData.isAvailable}
            onChange={handleChange}
            className="rounded border-gray-300"
          />
          <label htmlFor="isAvailable" className="text-sm text-gray-700">Accepting patients</label>
        </div>
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50 flex items-center gap-2">
          {saving && <LoadingSpinner size="sm" />}
          {profile ? 'Update Profile' : 'Create Profile'}
        </button>
      </form>
    </div>
  );
};

export default DoctorProfile;
