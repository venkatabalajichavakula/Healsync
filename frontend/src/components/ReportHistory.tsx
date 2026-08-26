import React from 'react';

interface Report {
  id: string;
  name: string;
  type: string;
  date: string;
  size: string;
  status: 'Ready' | 'Processing' | 'Requires Attention';
  data?: any; // The full API response object if uploaded
}

interface ReportHistoryProps {
  reports: Report[];
  onSelectReport: (report: Report) => void;
  onNavigateToUpload: () => void;
}

const ReportHistory: React.FC<ReportHistoryProps> = ({
  reports,
  onSelectReport,
  onNavigateToUpload
}) => {
  return (
    <div className="w-full max-w-7xl mx-auto animate-slide-up text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-onSurface mb-2 tracking-tight">Medical Reports History</h2>
          <p className="text-onSurfaceVariant text-sm">Manage and view your uploaded health documents.</p>
        </div>
        <button 
          onClick={onNavigateToUpload}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white hover:bg-primaryContainer rounded-full font-label font-medium transition-colors shadow-sm active:opacity-85 self-start sm:self-auto cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">upload</span>
          Upload New Report
        </button>
      </div>

      {/* Data Table Card */}
      <div className="bg-surfaceContainerLowest rounded-2xl border border-outlineVariant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surfaceContainerLow border-b border-outlineVariant text-sm font-label font-medium text-onSurfaceVariant">
                <th className="py-4 px-6 whitespace-nowrap">Report Name</th>
                <th className="py-4 px-6 whitespace-nowrap">Document Type</th>
                <th className="py-4 px-6 whitespace-nowrap">Upload Date</th>
                <th className="py-4 px-6 whitespace-nowrap">Status</th>
                <th className="py-4 px-6 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {reports.map((report) => (
                <tr 
                  key={report.id} 
                  className="border-b border-outlineVariant/50 hover:bg-surfaceBright transition-colors group cursor-pointer"
                  onClick={() => report.status === 'Ready' && onSelectReport(report)}
                >
                  <td className="py-4 px-6">
                    <div className="font-semibold text-onSurface">{report.name}</div>
                    <div className="text-xs text-onSurfaceVariant mt-1">PDF • {report.size}</div>
                  </td>
                  <td className="py-4 px-6 text-onSurfaceVariant">{report.type}</td>
                  <td className="py-4 px-6 text-onSurfaceVariant">{report.date}</td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                      report.status === 'Ready'
                        ? 'bg-secondaryContainer text-onSecondaryContainer'
                        : report.status === 'Processing'
                        ? 'bg-surfaceContainerHighest text-onSurface'
                        : 'bg-errorContainer text-onSecondaryContainer'
                    }`}>
                      <span className={`material-symbols-outlined text-[16px] ${report.status === 'Processing' ? 'animate-spin' : ''}`}>
                        {report.status === 'Ready' ? 'check_circle' : report.status === 'Processing' ? 'sync' : 'error'}
                      </span>
                      {report.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => report.status === 'Ready' && onSelectReport(report)}
                      disabled={report.status !== 'Ready'}
                      className="p-2 text-primary hover:bg-secondaryContainer rounded-full transition-colors inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined">
                        {report.status === 'Ready' ? 'visibility' : 'hourglass_empty'}
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportHistory;
