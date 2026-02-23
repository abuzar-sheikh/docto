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
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Lab Report</h2>
        <form onSubmit={handleSubmit} className="card space-y-4 max-w-xl">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded text-sm">
              {success}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report name *</label>
            <input
              type="text"
              required
              maxLength={200}
              className="input-field"
              placeholder="e.g. Blood Test Results"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report type *</label>
            <input
              type="text"
              required
              maxLength={100}
              className="input-field"
              placeholder="e.g. Complete Blood Count"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Test date *</label>
            <input
              type="date"
              required
              className="input-field"
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF, DOC, or image) *</label>
            <input
              id="lab-report-file"
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              className="input-field"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
            <textarea
              rows={2}
              className="input-field"
              placeholder="Any additional notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50 flex items-center gap-2">
            {loading && <LoadingSpinner size="sm" />}
            Upload
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">My Lab Reports</h2>
        {loadingReports ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner size="lg" />
          </div>
        ) : reports.length === 0 ? (
          <div className="card text-center py-12 text-gray-500">No lab reports yet.</div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r._id} className="card flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">{r.reportName}</p>
                  <p className="text-sm text-primary-600">{r.reportType}</p>
                  <p className="text-sm text-gray-500">Test date: {formatDate(r.testDate)}</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                    {r.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{r.fileName}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LabReportUpload;
