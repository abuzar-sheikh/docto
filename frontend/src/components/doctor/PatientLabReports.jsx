import { useState, useEffect } from 'react';
import { getPatientLabReports } from '../../services/doctorApi';
import LoadingSpinner from '../LoadingSpinner';

const PatientLabReports = ({ patientId, onClose }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getPatientLabReports(patientId);
        if (!cancelled) setReports(res.data.labReports || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load reports');
          setReports([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [patientId]);

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN') : '—');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-hidden flex flex-col">
          <div className="p-4 border-b flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">Patient Lab Reports</h3>
            <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>
          <div className="p-4 overflow-y-auto flex-1">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm mb-4">
                {error}
              </div>
            )}
            {loading ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="lg" />
              </div>
            ) : reports.length === 0 ? (
              <p className="text-gray-500 text-sm">No lab reports for this patient.</p>
            ) : (
              <ul className="space-y-3">
                {reports.map((r) => (
                  <li key={r._id} className="card py-3">
                    <p className="font-medium text-gray-900">{r.reportName}</p>
                    <p className="text-sm text-primary-600">{r.reportType}</p>
                    <p className="text-sm text-gray-500">Test date: {formatDate(r.testDate)}</p>
                    <p className="text-xs text-gray-400">{r.fileName}</p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700 mt-1">
                      {r.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientLabReports;
