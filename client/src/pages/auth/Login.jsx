import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { 
  ScanFace, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

const DEMO_CREDENTIALS = {
  admin: {
    label: 'Admin',
    email: 'admin@example.com',
    password: 'Admin@123',
    roleName: 'Institutional Administrator',
    color: 'border-blue-500 bg-blue-50 text-blue-700',
  },
  faculty: {
    label: 'Faculty',
    email: 'faculty@example.com',
    password: 'Password@123',
    roleName: 'Teaching Staff / Faculty',
    color: 'border-emerald-500 bg-emerald-50 text-emerald-700',
  },
  student: {
    label: 'Student',
    email: 'student@example.com',
    password: 'Password@123',
    roleName: 'Enrolled Student',
    color: 'border-indigo-500 bg-indigo-50 text-indigo-700',
  },
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, error, clearError, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [activeFilledRole, setActiveFilledRole] = useState(null);

  // Determine redirect path after login
  const from = location.state?.from?.pathname;

  const handleRedirect = (role) => {
    if (from && from !== '/login') {
      navigate(from, { replace: true });
      return;
    }

    switch (role) {
      case 'admin':
        navigate('/admin/dashboard', { replace: true });
        break;
      case 'faculty':
        navigate('/faculty/dashboard', { replace: true });
        break;
      case 'student':
        navigate('/student/dashboard', { replace: true });
        break;
      default:
        navigate('/login', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    clearError();

    if (!email.trim() || !password) {
      setFormError('Please enter both email address and password');
      return;
    }

    try {
      const user = await login(email, password);
      handleRedirect(user.role);
    } catch (err) {
      setFormError(err.message || 'Invalid email or password. Please check your credentials.');
    }
  };

  // Pre-fill credentials into the input fields without automatically logging in
  const handleFillCredentials = (roleKey) => {
    const creds = DEMO_CREDENTIALS[roleKey];
    if (creds) {
      setEmail(creds.email);
      setPassword(creds.password);
      setActiveFilledRole(roleKey);
      setFormError('');
      clearError();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Background Decorative Blur Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Portal Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-xl shadow-blue-500/25 mb-4 ring-8 ring-blue-500/10">
            <ScanFace className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SmartFace Portal</h1>
          <p className="text-slate-400 text-sm mt-1">Smart Attendance Management System</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 border border-slate-100">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800">Account Login</h2>
            <p className="text-xs text-slate-500 mt-0.5">Sign in to access your role-based portal</p>
          </div>

          {/* Quick Demo Credentials Autofill Helper */}
          <div className="mb-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-blue-600" />
                Fill Sample Credentials
              </span>
              <span className="text-[10px] text-slate-400 font-normal lowercase">click to pre-fill</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {Object.entries(DEMO_CREDENTIALS).map(([key, cred]) => {
                const isActive = activeFilledRole === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleFillCredentials(key)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center flex flex-col items-center justify-center gap-0.5 ${
                      isActive
                        ? cred.color + ' ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span>{cred.label}</span>
                    <span className="text-[9px] font-normal text-slate-400">Autofill</span>
                  </button>
                );
              })}
            </div>

            {activeFilledRole && (
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 pt-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                Credentials filled for {DEMO_CREDENTIALS[activeFilledRole]?.roleName}. Click <strong>Sign In</strong> below.
              </p>
            )}
          </div>

          {/* Error Alert Message */}
          {(formError || error) && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-rose-600" />
              <div className="flex-1 font-medium">{formError || error}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setActiveFilledRole(null);
                    setFormError('');
                  }}
                  placeholder="name@college.edu"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setActiveFilledRole(null);
                    setFormError('');
                  }}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Authenticating Credentials...</span>
                </>
              ) : (
                <span>Sign In to Portal</span>
              )}
            </button>
          </form>
        </div>

        {/* Security Note Footer */}
        <div className="mt-6 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Biometric & Role-Based Security Verified</span>
        </div>
      </div>
    </div>
  );
}
