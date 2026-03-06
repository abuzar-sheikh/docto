import { useState, useEffect } from 'react';
import { uploadLabReport, getLabReports } from '../../services/patientApi';
import LoadingSpinner from '../LoadingSpinner';

const LabReportUpload = () => {
  const [reportName, setReportName] = useState('');
  const [reportType, setReportType] = useState('');
  const [testDate, setTestDate] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const loadReports = async () => {
    setLoadingReports(true);
    try {
      const res = await getLabReports({ limit: 20 });
      setReports(res.data.labReports || []);
    } catch (err) {
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!file) {
      setError('Please select a file');
      return;
    }
    if (!reportName.trim() || !reportType.trim() || !testDate) {
      setError('Report name, type, and test date are required');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('labReport', file);
      formData.append('reportName', reportName.trim());
      formData.append('reportType', reportType.trim());
      formData.append('testDate', new Date(testDate).toISOString().split('T')[0]);
      if (notes.trim()) formData.append('notes', notes.trim());

      await uploadLabReport(formData);
      setSuccess('Lab report uploaded successfully.');
      setReportName('');
      setReportType('');
      setTestDate('');
      setNotes('');
      setFile(null);
      document.getElementById('lab-report-file').value = '';
      loadReports();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN');
  };

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
          Upload Lab Report
        </h3>
        <p className="text-sm text-slate-600 mb-4">Add your medical test results and reports</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-slate-200">
            <h4 className="text-lg font-semibold text-slate-900">New Report</h4>
          </div>

          <div className="p-6 space-y-4">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-4 py-3 rounded-r-lg text-sm">
                {success}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Report Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  placeholder="e.g., Blood Test Results"
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Report Type *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="e.g., Complete Blood Count"
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Test Date *
              </label>
              <input
                type="date"
                required
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                File (PDF, DOC, or Image) *
              </label>
              <input
                id="lab-report-file"
                type="file"
                accept=".pdf,.doc,.docx,image/*"
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                rows={3}
                placeholder="Any additional notes about this report..."
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all resize-none"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <LoadingSpinner size="sm" />}
              Upload Report
            </button>
          </div>
        </form>
      </div>

      {/* Reports List */}
      <div>
        <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-2">
          My Lab Reports
        </h3>
        <p className="text-sm text-slate-600 mb-4">View all your uploaded medical reports</p>

        {loadingReports ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md border border-slate-100 text-center py-12">
            <div className="text-5xl mb-4">📋</div>
            <p className="text-slate-600 font-medium">No lab reports yet</p>
            <p className="text-sm text-slate-500 mt-1">Upload your first report above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r._id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all p-4"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-slate-900">{r.reportName}</h4>
                    <p className="text-sm font-medium text-blue-600 mt-1">{r.reportType}</p>
                    <p className="text-sm text-slate-600 mt-2">📅 Test Date: {formatDate(r.testDate)}</p>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 mt-2">
                      {r.status}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500 px-4 py-2 bg-slate-50 rounded-lg">
                    {r.fileName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LabReportUpload;
