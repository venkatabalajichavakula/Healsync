import React from 'react';

interface SidebarProps {
  activeView: 'history' | 'upload' | 'summary' | 'audit';
  onNavigate: (view: 'history' | 'upload' | 'audit') => void;
  role: 'patient' | 'clinician' | 'admin';
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, 
  onNavigate, 
  role
}) => {
  return (
    <aside className="hidden md:flex flex-col bg-surfaceContainerLow docked left-0 h-screen w-64 fixed left-0 top-0 h-full border-r border-outlineVariant py-6 z-40 text-left shrink-0">
      
      {/* Brand Logo */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <span className="material-symbols-outlined text-primary text-3xl filled">ecg_heart</span>
        <div>
          <h1 className="text-xl font-black text-primary font-headline tracking-tight">HealSync</h1>
          <p className="text-[10px] text-onSurfaceVariant font-label uppercase tracking-wider">Patient Services</p>
        </div>
      </div>

      {/* Navigation Links */}
      <ul className="flex-1 px-2 space-y-1 mt-4 font-label text-label-lg">
        <li>
          <button 
            onClick={() => onNavigate('history')}
            className={`w-full text-left mx-2 my-1 px-4 py-3 flex items-center gap-3 rounded-xl transition-all duration-200 cursor-pointer ${
              activeView === 'history' 
                ? 'bg-secondaryContainer text-onSecondaryContainer font-bold' 
                : 'text-onSurfaceVariant hover:bg-surfaceContainerHigh'
            }`}
          >
            <span className="material-symbols-outlined">dashboard</span>
            Dashboard
          </button>
        </li>
        <li>
          <button 
            onClick={() => onNavigate('upload')}
            className={`w-full text-left mx-2 my-1 px-4 py-3 flex items-center gap-3 rounded-xl transition-all duration-200 cursor-pointer ${
              activeView === 'upload' 
                ? 'bg-secondaryContainer text-onSecondaryContainer font-bold' 
                : 'text-onSurfaceVariant hover:bg-surfaceContainerHigh'
            }`}
          >
            <span className="material-symbols-outlined">upload_file</span>
            Upload Report
          </button>
        </li>

        {/* Audit Log link - visible to Clinician and Admin role only */}
        {role !== 'patient' && (
          <li>
            <button 
              onClick={() => onNavigate('audit')}
              className={`w-full text-left mx-2 my-1 px-4 py-3 flex items-center gap-3 rounded-xl transition-all duration-200 cursor-pointer ${
                activeView === 'audit' 
                  ? 'bg-secondaryContainer text-onSecondaryContainer font-bold' 
                  : 'text-onSurfaceVariant hover:bg-surfaceContainerHigh'
              }`}
            >
              <span className="material-symbols-outlined">verified_user</span>
              Audit Trail
            </button>
          </li>
        )}
      </ul>
    </aside>
  );
};

export default Sidebar;
