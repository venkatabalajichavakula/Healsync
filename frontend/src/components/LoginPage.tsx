import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onContinueAsGuest: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onContinueAsGuest }) => {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'patient' | 'clinician' | 'admin'>('patient');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Quick pre-seed logins for demo ease (these can be used for mock testing or real Supabase accounts)
  const handleQuickFill = (role: 'patient' | 'clinician' | 'admin') => {
    setSelectedRole(role);
    if (role === 'patient') {
      setEmail('patient@healsync.com');
      setPassword('patient123');
      setFullName('Jane Doe');
    } else if (role === 'clinician') {
      setEmail('clinician@healsync.com');
      setPassword('clinician123');
      setFullName('Dr. Sarah Jenkins');
    } else {
      setEmail('admin@healsync.com');
      setPassword('admin123');
      setFullName('Admin Operations');
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (activeTab === 'login') {
        await signIn(email, password);
      } else {
        const name = fullName || email.split('@')[0].toUpperCase();
        await signUp(email, password, selectedRole, name, 'en');
        setError('Registration successful! Please check your email for verification link (or sign in directly if auto-confirmation is enabled).');
      }
    } catch (err: any) {
      setError(
        err.message || 'Authentication failed. Please verify your credentials.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Google Sign-in failed.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center p-4">
      <div className="bg-surfaceContainerLowest border border-outlineVariant rounded-2xl p-8 shadow-sm max-w-md w-full text-left animate-slide-up">
        
        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-full bg-primaryContainer/15 text-primary flex items-center justify-center mx-auto mb-3">
            <span className="material-symbols-outlined text-3xl filled">ecg_heart</span>
          </div>
          <h2 className="text-2xl font-headline font-bold text-onSurface">HealSync Portal</h2>
          <p className="text-xs text-onSurfaceVariant mt-1">Secure, HIPAA-compliant patient and clinician services</p>
        </div>

        {/* Tab Headers */}
        <div className="bg-surfaceContainerLow rounded-xl p-1 flex gap-1 mb-6 border border-outlineVariant/50">
          <button
            onClick={() => { setActiveTab('login'); setError(null); }}
            className={`tab-btn py-2 text-xs rounded-lg flex-1 justify-center ${activeTab === 'login' ? 'active bg-surfaceContainerLowest shadow-sm' : ''}`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setActiveTab('register'); setError(null); }}
            className={`tab-btn py-2 text-xs rounded-lg flex-1 justify-center ${activeTab === 'register' ? 'active bg-surfaceContainerLowest shadow-sm' : ''}`}
          >
            Create Account
          </button>
        </div>

        {/* Quick Demo Pre-seed Logins (extremely helpful for evaluations) */}
        <div className="mb-6">
          <span className="block text-[10px] font-label font-bold text-onSurfaceVariant uppercase tracking-wider mb-2">
            Quick Fill Demo Accounts
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('patient')}
              className="flex-1 text-[11px] font-label font-semibold py-1.5 px-2 bg-surfaceContainerLow hover:bg-surfaceContainer text-primary rounded-lg border border-outlineVariant/50 transition-colors cursor-pointer text-center"
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('clinician')}
              className="flex-1 text-[11px] font-label font-semibold py-1.5 px-2 bg-surfaceContainerLow hover:bg-surfaceContainer text-primary rounded-lg border border-outlineVariant/50 transition-colors cursor-pointer text-center"
            >
              Clinician
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin')}
              className="flex-1 text-[11px] font-label font-semibold py-1.5 px-2 bg-surfaceContainerLow hover:bg-surfaceContainer text-primary rounded-lg border border-outlineVariant/50 transition-colors cursor-pointer text-center"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Login/Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'register' && (
            <div>
              <label className="block text-xs font-label font-bold text-onSurfaceVariant uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-surfaceContainerLow border border-outlineVariant rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-onSurface font-body"
                placeholder="John Doe"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-label font-bold text-onSurfaceVariant uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surfaceContainerLow border border-outlineVariant rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-onSurface font-body"
              placeholder="name@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-onSurfaceVariant uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surfaceContainerLow border border-outlineVariant rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-onSurface font-body"
              placeholder="••••••••"
              required
            />
          </div>

          {activeTab === 'register' && (
            <div>
              <label className="block text-xs font-label font-bold text-onSurfaceVariant uppercase tracking-wider mb-1.5">
                Register As
              </label>
              <select
                value={selectedRole}
                onChange={(e: any) => setSelectedRole(e.target.value)}
                className="w-full bg-surfaceContainerLow border border-outlineVariant rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-onSurface font-label cursor-pointer"
              >
                <option value="patient">Patient</option>
                <option value="clinician">Clinician (Healthcare Professional)</option>
                <option value="admin">Operations Administrator</option>
              </select>
            </div>
          )}

          {error && (
            <div className="p-3 bg-errorContainer/20 border border-error/30 rounded-xl text-xs text-onErrorContainer flex items-start gap-2 animate-fade-in">
              <span className="material-symbols-outlined text-error text-sm mt-0.5">warning</span>
              <span className="font-body leading-normal">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary hover:bg-primaryContainer text-white font-headline font-semibold py-3 px-4 rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer mt-6"
          >
            <span className="material-symbols-outlined">
              {isLoading ? 'sync' : 'login'}
            </span>
            {activeTab === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* OAuth Social Login */}
        <div className="mt-4 flex flex-col gap-2">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-outlineVariant/50"></div>
            <span className="flex-shrink mx-4 text-[10px] font-label font-bold text-onSurfaceVariant uppercase tracking-wider">Or continue with</span>
            <div className="flex-grow border-t border-outlineVariant/50"></div>
          </div>
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full bg-surface hover:bg-surfaceContainerLow text-onSurface font-label font-semibold py-3 px-4 rounded-full border border-outlineVariant flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <img 
              src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" 
              alt="Google Logo" 
              className="w-4 h-4 object-contain"
            />
            Continue with Google
          </button>
        </div>

        {/* Guest access option */}
        <div className="mt-6 pt-4 border-t border-outlineVariant/50 text-center">
          <button
            onClick={onContinueAsGuest}
            className="text-xs font-label font-semibold text-primary hover:underline cursor-pointer bg-transparent border-0"
          >
            Continue as Guest / Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
