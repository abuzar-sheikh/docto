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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-gradient-to-r from-blue-50 to-emerald-50">
            <h3 className="text-xl font-bold text-slate-900">Patient Lab Reports</h3>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-white rounded-lg transition-colors text-slate-600 hover:text-slate-900"
              aria-label="Close modal"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="p-6 overflow-y-auto flex-1">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg text-sm mb-4">
                {error}
              </div>
            )}
            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : reports.length === 0 ? (
              <div className="bg-slate-50 border border-slate-200 text-center py-12 rounded-lg">
                <div className="text-4xl mb-4">📋</div>
                <p className="text-slate-600 font-medium">No lab reports found</p>
                <p className="text-sm text-slate-500 mt-1">This patient hasn't uploaded any lab reports yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((r) => (
                  <div key={r._id} className="border border-slate-200 rounded-xl p-5 bg-white shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-slate-900 mb-1">{r.reportName}</h4>
                        <p className="text-sm font-medium text-blue-600 mb-2">{r.reportType}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                          <div>
                            <span className="font-medium">Test Date:</span> {formatDate(r.testDate)}
                          </div>
                          <div>
                            <span className="font-medium">Uploaded:</span> {formatDate(r.createdAt)}
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 font-mono bg-slate-100 px-2 py-1 rounded">
                          {r.fileName}
                        </p>
                      </div>
                      <a
                        href={`http://localhost:5000/uploads/${r.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View File
                      </a>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        r.status === 'Reviewed' ? 'bg-green-100 text-green-700' :
                        r.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {r.status}
                      </span>
                      {r.notes && (
                        <div className="text-xs text-slate-500 italic bg-slate-50 px-3 py-2 rounded-lg max-w-md">
                          {r.notes}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientLabReports;
