import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

const Register = () => {
  const [step, setStep] = useState('role'); // 'role' | 'details'
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'Patient',
    // Doctor specific fields
    specialization: '',
    qualifications: [],
    experience: 0,
    bio: '',
    consultationFee: '',
    languages: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setFormData({ ...formData, role });
    setStep('details');
    setError('');
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? (value === '' ? 0 : parseFloat(value)) : value,
    });
    setError('');
  };

  const handleAddQualification = () => {
    setFormData({
      ...formData,
      qualifications: [...formData.qualifications, { degree: '', institution: '', year: new Date().getFullYear() }],
    });
  };

  const handleRemoveQualification = (index) => {
    setFormData({
      ...formData,
      qualifications: formData.qualifications.filter((_, i) => i !== index),
    });
  };

  const handleQualificationChange = (index, field, value) => {
    const updated = [...formData.qualifications];
    updated[index] = { ...updated[index], [field]: field === 'year' ? parseInt(value) : value };
    setFormData({ ...formData, qualifications: updated });
  };

  const handleLanguageChange = (e) => {
    const langs = e.target.value.split(',').map((l) => l.trim()).filter((l) => l);
    setFormData({ ...formData, languages: langs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Prepare data to send
    const submitData = {
      email: formData.email,
      password: formData.password,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role,
    };

    // Add doctor-specific fields if registering as doctor
    if (formData.role === 'Doctor') {
      submitData.specialization = formData.specialization;
      submitData.qualifications = formData.qualifications;
      submitData.experience = formData.experience;
      submitData.bio = formData.bio;
      submitData.consultationFee = formData.consultationFee;
      submitData.languages = formData.languages;
    }

    const result = await register(submitData);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="text-center text-3xl font-extrabold text-gray-900">Create your account</h2>
            <p className="mt-2 text-center text-sm text-gray-600">Choose your role to get started</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => handleRoleSelect('Patient')}
              className="w-full p-6 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition space-y-2"
            >
              <div className="text-lg font-semibold text-gray-900">Patient</div>
              <div className="text-sm text-gray-600">Book appointments with doctors and manage your health</div>
            </button>

            <button
              onClick={() => handleRoleSelect('Doctor')}
              className="w-full p-6 border-2 border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition space-y-2"
            >
              <div className="text-lg font-semibold text-gray-900">Doctor</div>
              <div className="text-sm text-gray-600">Set up your profile and manage appointments</div>
            </button>
          </div>

          <div className="text-center text-sm">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create your {selectedRole?.toLowerCase()} account</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <button onClick={() => setStep('role')} className="font-medium text-primary-600 hover:text-primary-500 cursor-pointer">
              change your role
            </button>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
          )}
          <div className="space-y-4">
            {/* General Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  className="input-field"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  className="input-field"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input-field"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="input-field"
                value={formData.password}
                onChange={handleChange}
              />
              <p className="mt-1 text-xs text-gray-500">
                Must be at least 8 characters with uppercase, lowercase, and number
              </p>
            </div>

            {/* Doctor Specific Fields */}
            {selectedRole === 'Doctor' && (
              <div className="border-t pt-6 space-y-4">
                <div>
                  <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-1">
                    Specialization *
                  </label>
                  <input
                    id="specialization"
                    name="specialization"
                    type="text"
                    required
                    placeholder="e.g., Cardiology"
                    className="input-field"
                    value={formData.specialization}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    id="experience"
                    name="experience"
                    type="number"
                    min="0"
                    className="input-field"
                    value={formData.experience}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="consultationFee" className="block text-sm font-medium text-gray-700 mb-1">
                    Consultation Fee (USD) *
                  </label>
                  <input
                    id="consultationFee"
                    name="consultationFee"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="e.g., 50"
                    className="input-field"
                    value={formData.consultationFee}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    rows="3"
                    placeholder="Tell patients about yourself"
                    className="input-field"
                    value={formData.bio}
                    onChange={handleChange}
                  />
                  <p className="mt-1 text-xs text-gray-500">Max 1000 characters</p>
                </div>
                <div>
                  <label htmlFor="languages" className="block text-sm font-medium text-gray-700 mb-1">
                    Languages (comma-separated)
                  </label>
                  <input
                    id="languages"
                    type="text"
                    placeholder="e.g., English, Spanish"
                    className="input-field"
                    value={formData.languages.join(', ')}
                    onChange={handleLanguageChange}
                  />
                </div>

                {/* Qualifications */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Qualifications</label>
                    <button
                      type="button"
                      onClick={handleAddQualification}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      + Add
                    </button>
                  </div>
                  <div className="space-y-3">
                    {formData.qualifications.map((qual, index) => (
                      <div key={index} className="p-3 border rounded bg-gray-50 space-y-2">
                        <input
                          type="text"
                          placeholder="Degree (e.g., MD, MBBS)"
                          className="input-field"
                          value={qual.degree}
                          onChange={(e) => handleQualificationChange(index, 'degree', e.target.value)}
                        />
                        <input
                          type="text"
                          placeholder="Institution"
                          className="input-field"
                          value={qual.institution}
                          onChange={(e) => handleQualificationChange(index, 'institution', e.target.value)}
                        />
                        <input
                          type="number"
                          placeholder="Year"
                          className="input-field"
                          value={qual.year}
                          onChange={(e) => handleQualificationChange(index, 'year', e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveQualification(index)}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('role')} className="btn-secondary flex-1">
              Back
            </button>
            <button
              type="submit"
              disabled={loading || (selectedRole === 'Doctor' && (!formData.specialization || !formData.consultationFee))}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Creating account...
                </>
              ) : (
                'Create account'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
