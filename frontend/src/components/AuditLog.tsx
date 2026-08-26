import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface AuditLogEntry {
  timestamp: string;
  user_id: string;
  role: string;
  action: string;
  document_id: string;
  result: string;
  detail: string;
}

interface AuditLogProps {
  token: string;
}

const AuditLog: React.FC<AuditLogProps> = ({ token }) => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await axios.get('/api/audit', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(response.data);
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Failed to retrieve compliance audit logs.'
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [token]);

  return (
    <div className="w-full max-w-7xl mx-auto animate-slide-up text-left">
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-onSurface mb-2 tracking-tight">Compliance Audit Trail</h2>
        <p className="text-onSurfaceVariant text-sm">HIPAA &amp; GDPR immutable access log tracking all processing and verification actions.</p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-onSurfaceVariant/40">
          <span className="material-symbols-outlined text-3xl animate-spin">sync</span>
          <p className="mt-2 text-sm font-label">Loading audit logs...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-errorContainer/20 border border-error/30 rounded-2xl flex items-start gap-3">
          <span className="material-symbols-outlined text-error">warning</span>
          <p className="text-sm text-onErrorContainer font-body">{error}</p>
        </div>
      ) : (
        <div className="bg-surfaceContainerLowest rounded-2xl border border-outlineVariant shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surfaceContainerLow border-b border-outlineVariant text-sm font-label font-medium text-onSurfaceVariant">
                  <th className="py-4 px-6 whitespace-nowrap">Timestamp</th>
                  <th className="py-4 px-6 whitespace-nowrap">Operator</th>
                  <th className="py-4 px-6 whitespace-nowrap">Role</th>
                  <th className="py-4 px-6 whitespace-nowrap">Action</th>
                  <th className="py-4 px-6 whitespace-nowrap">Details</th>
                  <th className="py-4 px-6 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs font-body">
                {logs.map((log, idx) => (
                  <tr key={idx} className="border-b border-outlineVariant/50 hover:bg-surfaceBright transition-colors">
                    <td className="py-4 px-6 text-onSurface font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-onSurface font-semibold">{log.user_id}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        log.role === 'clinician' ? 'bg-indigo-100 text-indigo-800' : log.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {log.role}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-onSurface uppercase font-mono text-[10px] font-bold">{log.action}</td>
                    <td className="py-4 px-6 text-onSurfaceVariant max-w-xs truncate" title={log.detail}>
                      {log.detail}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        log.result === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {log.result === 'success' ? 'LOGGED' : 'FAIL'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLog;
