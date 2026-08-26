import React, { useState, useRef, useEffect } from 'react';
import LanguageSelector from '../LanguageSelector';

interface HeaderProps {
  title: string;
  selectedLanguage: string;
  onLanguageChange: (lang: string) => void;
  role: 'patient' | 'clinician' | 'admin';
  username: string;
  onSignOut: () => void;
  isGuest: boolean;
}

const Header: React.FC<HeaderProps> = ({
  title,
  selectedLanguage,
  onLanguageChange,
  role,
  username,
  onSignOut,
  isGuest
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-surfaceContainerLowest border-b border-outlineVariant shadow-sm w-full px-6 py-4 sticky top-0 z-30 flex justify-between items-center shrink-0">
      
      {/* Brand logo for mobile, page title for desktop */}
      <div className="flex items-center gap-4">
        <div className="md:hidden flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-2xl filled">ecg_heart</span>
          <span className="text-xl font-bold tracking-tight text-primary font-headline">HealSync</span>
        </div>
        <div className="hidden md:flex items-center">
          <h2 className="text-xl font-headline font-bold text-onSurface">{title}</h2>
        </div>
      </div>

      {/* Trailing actions: Language selector, notifications, user details with dropdown */}
      <div className="flex items-center gap-4 relative" ref={dropdownRef}>
        
        {/* Language selector */}
        <LanguageSelector value={selectedLanguage} onChange={onLanguageChange} />

        {/* Notifications */}
        <button className="p-2 text-onSurfaceVariant hover:bg-surfaceContainerLow rounded-full transition-colors cursor-pointer active:opacity-80">
          <span className="material-symbols-outlined">notifications</span>
        </button>

        {/* User Details Badge - Click triggers Dropdown */}
        <button 
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center gap-2 bg-surfaceContainerLow hover:bg-surfaceContainer border border-outlineVariant/50 rounded-xl px-3 py-1.5 shadow-sm transition-colors cursor-pointer select-none active:scale-95 text-left"
        >
          <span className="material-symbols-outlined text-primary text-xl">person</span>
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold text-onSurface leading-tight max-w-[120px] truncate">
              {username}
            </span>
            <span className="text-[9px] text-onSurfaceVariant font-body font-medium uppercase tracking-wider leading-none mt-0.5 flex items-center gap-0.5">
              {role}
              <span className="material-symbols-outlined text-[10px]">arrow_drop_down</span>
            </span>
          </div>
        </button>

        {/* Floating User Options Dropdown */}
        {isDropdownOpen && (
          <div className="absolute right-0 top-14 w-60 bg-surfaceContainerLowest border border-outlineVariant rounded-xl p-4 shadow-lg z-50 animate-slide-up flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-3 border-b border-outlineVariant/50">
              <div className="w-10 h-10 rounded-full bg-primaryContainer/15 text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl filled">person</span>
              </div>
              <div className="flex flex-col text-left min-w-0">
                <p className="text-sm font-semibold text-onSurface truncate" title={username}>
                  {username}
                </p>
                <p className="text-[10px] text-onSurfaceVariant font-body font-medium uppercase tracking-wider">
                  {role} {isGuest ? '(Guest)' : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  onSignOut();
                }}
                className="w-full text-left px-3 py-2 flex items-center gap-3 rounded-lg hover:bg-errorContainer/10 hover:text-error text-onSurfaceVariant transition-all text-xs font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">logout</span>
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
