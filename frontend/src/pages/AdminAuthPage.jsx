import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminAuthPage = () => {
  const [tab, setTab] = useState('login'); // 'login' or 'register'
  const navigate = useNavigate();
  const { login, register } = useAuth();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState({ email: '', password: '' });

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [adminSecret, setAdminSecret] = useState('');
  const [regErrors, setRegErrors] = useState({ name: '', email: '', password: '', secret: '' });

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  // Validate Admin Login
  const validateLogin = () => {
    const errors = { email: '', password: '' };
    let isValid = true;

    if (!loginEmail.trim()) {
      errors.email = 'Admin email address is required.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(loginEmail)) {
      errors.email = 'Please enter a valid admin email address.';
      isValid = false;
    }

    if (!loginPassword) {
      errors.password = 'Password is required.';
      isValid = false;
    }

    setLoginErrors(errors);
    return isValid;
  };

  // Handle Admin Login Submit
  const handleLoginSubmit = async (e) => {
    e?.preventDefault();
    setGlobalError('');

    if (!validateLogin()) return;

    setLoading(true);
    try {
      await login({ email: loginEmail, password: loginPassword });
      navigate('/dashboard');
    } catch (err) {
      setGlobalError(err.response?.data?.message || 'Invalid administrator credentials.');
      setLoginErrors({
        email: 'Invalid credentials',
        password: 'Check your password',
      });
    } finally {
      setLoading(false);
    }
  };

  // Validate Admin Register
  const validateRegister = () => {
    const errors = { name: '', email: '', password: '', secret: '' };
    let isValid = true;

    if (!regName.trim()) {
      errors.name = 'Administrator name is required.';
      isValid = false;
    } else if (regName.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
      isValid = false;
    }

    if (!regEmail.trim()) {
      errors.email = 'Official admin email is required.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(regEmail)) {
      errors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    if (!regPassword) {
      errors.password = 'Password is required.';
      isValid = false;
    } else if (regPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
      isValid = false;
    }

    setRegErrors(errors);
    return isValid;
  };

  // Handle Admin Register Submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');

    if (!validateRegister()) return;

    setLoading(true);
    try {
      // Register with role: 'Admin'
      await register({
        name: regName,
        email: regEmail,
        password: regPassword,
        role: 'Admin',
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Admin registration failed. Please try again.';
      setGlobalError(msg);
      if (msg.toLowerCase().includes('email')) {
        setRegErrors((prev) => ({ ...prev, email: msg }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Fast Demo Admin Login
  const handleDemoAdminLogin = async () => {
    setLoginEmail('admin@collabboard.com');
    setLoginPassword('admin123');
    setGlobalError('');
    setLoginErrors({ email: '', password: '' });
    setLoading(true);
    try {
      await login({ email: 'admin@collabboard.com', password: 'admin123' });
      navigate('/dashboard');
    } catch (err) {
      setGlobalError(err.response?.data?.message || 'Could not sign in with demo admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-full w-full flex-1 flex flex-col items-center justify-center px-4 py-3 canvas-dot-grid overflow-hidden select-none">
      {/* High-security ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-gradient-to-tr from-purple-600/25 via-indigo-600/20 to-brand-500/15 blur-3xl pointer-events-none" />

      {/* Main Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-purple-200/90 bg-white/95 p-6 sm:p-7 shadow-2xl shadow-purple-950/15 backdrop-blur-2xl ring-1 ring-purple-500/20">
        {/* Top Header & Security Shield */}
        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-300 bg-purple-50/90 px-3 py-0.5 text-[10px] font-extrabold text-purple-800 shadow-xs mb-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-600"></span>
            </span>
            <span className="tracking-wide uppercase">Admin Security Portal</span>
          </div>

          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-700 via-indigo-700 to-brand-700 text-white shadow-lg shadow-purple-500/35 mb-2">
            <i className="bi bi-shield-lock-fill text-xl"></i>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            {tab === 'login' ? 'Admin Authentication' : 'Create Admin Account'}
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 max-w-xs mx-auto">
            {tab === 'login'
              ? 'Authorized administrator credentials are required to continue.'
              : 'Register an administrator profile with full workspace access.'}
          </p>
        </div>

        {/* Tab Switcher: Admin Login vs Admin Register */}
        <div className="grid grid-cols-2 p-1 mb-3.5 rounded-xl bg-slate-100/90 border border-slate-200/80">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setGlobalError('');
            }}
            className={`py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-white text-purple-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="bi bi-box-arrow-in-right"></i>
            <span>Admin Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setGlobalError('');
            }}
            className={`py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-white text-purple-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="bi bi-person-badge-fill"></i>
            <span>Admin Register</span>
          </button>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50/90 p-2 text-[11px] font-semibold text-rose-700 flex items-center gap-2 shadow-xs animate-shake">
            <i className="bi bi-exclamation-triangle-fill text-rose-600 text-xs shrink-0"></i>
            <span>{globalError}</span>
          </div>
        )}

        {/* TAB 1: ADMIN LOGIN FORM */}
        {tab === 'login' && (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-3">
            {/* Email Input */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
                Admin Email
              </label>
              <div className="relative">
                <i
                  className={`bi bi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-xs ${
                    loginErrors.email ? 'text-rose-500' : 'text-slate-400'
                  }`}
                ></i>
                <input
                  type="email"
                  placeholder="admin@collabboard.com"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (loginErrors.email) setLoginErrors({ ...loginErrors, email: '' });
                  }}
                  className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                    loginErrors.email
                      ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                      : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20'
                  }`}
                />
              </div>
              {loginErrors.email && (
                <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                  <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                  <span>{loginErrors.email}</span>
                </span>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
                Admin Password
              </label>
              <div className="relative">
                <i
                  className={`bi bi-lock absolute left-3 top-1/2 -translate-y-1/2 text-xs ${
                    loginErrors.password ? 'text-rose-500' : 'text-slate-400'
                  }`}
                ></i>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginErrors.password) setLoginErrors({ ...loginErrors, password: '' });
                  }}
                  className={`w-full rounded-xl border py-2 pl-9 pr-9 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                    loginErrors.password
                      ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                      : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 transition"
                  title={showLoginPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={`bi ${showLoginPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                </button>
              </div>
              {loginErrors.password && (
                <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                  <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                  <span>{loginErrors.password}</span>
                </span>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-1.5 rounded-xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-purple-600/30 hover:shadow-lg hover:shadow-purple-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In as Admin</span>
                  <i className="bi bi-arrow-right font-bold"></i>
                </>
              )}
            </button>

            {/* Quick Demo Admin Login */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleDemoAdminLogin}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-purple-200/90 bg-purple-50/70 hover:bg-purple-100 py-1.5 px-3 text-[11px] font-bold text-purple-900 transition"
              >
                <i className="bi bi-shield-check text-purple-600"></i>
                <span>One-Click Demo Admin Login</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: ADMIN REGISTER FORM */}
        {tab === 'register' && (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-2.5">
            {/* Full Name */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
                Admin Full Name
              </label>
              <div className="relative">
                <i
                  className={`bi bi-person absolute left-3 top-1/2 -translate-y-1/2 text-xs ${
                    regErrors.name ? 'text-rose-500' : 'text-slate-400'
                  }`}
                ></i>
                <input
                  type="text"
                  placeholder="Master Admin"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (regErrors.name) setRegErrors({ ...regErrors, name: '' });
                  }}
                  className={`w-full rounded-xl border py-1.5 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                    regErrors.name
                      ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                      : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20'
                  }`}
                />
              </div>
              {regErrors.name && (
                <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                  <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                  <span>{regErrors.name}</span>
                </span>
              )}
            </div>

            {/* Work Email */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
                Official Admin Email
              </label>
              <div className="relative">
                <i
                  className={`bi bi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-xs ${
                    regErrors.email ? 'text-rose-500' : 'text-slate-400'
                  }`}
                ></i>
                <input
                  type="email"
                  placeholder="admin@collabboard.com"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    if (regErrors.email) setRegErrors({ ...regErrors, email: '' });
                  }}
                  className={`w-full rounded-xl border py-1.5 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                    regErrors.email
                      ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                      : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20'
                  }`}
                />
              </div>
              {regErrors.email && (
                <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                  <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                  <span>{regErrors.email}</span>
                </span>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
                Admin Password
              </label>
              <div className="relative">
                <i
                  className={`bi bi-lock absolute left-3 top-1/2 -translate-y-1/2 text-xs ${
                    regErrors.password ? 'text-rose-500' : 'text-slate-400'
                  }`}
                ></i>
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    if (regErrors.password) setRegErrors({ ...regErrors, password: '' });
                  }}
                  className={`w-full rounded-xl border py-1.5 pl-9 pr-9 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                    regErrors.password
                      ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                      : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 transition"
                  title={showRegPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={`bi ${showRegPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                </button>
              </div>
              {regErrors.password && (
                <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                  <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                  <span>{regErrors.password}</span>
                </span>
              )}
            </div>

            {/* Role indicator banner */}
            <div className="rounded-xl border border-purple-200/90 bg-purple-50/60 p-2 text-[11px] font-bold text-purple-900 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <i className="bi bi-shield-check text-purple-600"></i>
                <span>Assigned Role:</span>
              </span>
              <span className="rounded-lg bg-purple-600 text-white text-[10px] px-2 py-0.5 font-black uppercase">
                ADMIN
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-1 rounded-xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-purple-600/30 hover:shadow-lg hover:shadow-purple-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                  <span>Creating Administrator...</span>
                </>
              ) : (
                <>
                  <span>Create Admin Account</span>
                  <i className="bi bi-shield-lock-fill"></i>
                </>
              )}
            </button>
          </form>
        )}

      </div>

      {/* Security micro badges */}
      <div className="relative z-10 mt-3 flex items-center justify-center gap-2 text-[10px] font-semibold text-slate-500">
        <span className="flex items-center gap-1 rounded-full bg-white/80 border border-slate-200/80 px-2.5 py-0.5 shadow-xs">
          <i className="bi bi-shield-shaded text-purple-600"></i>
          <span>Admin Role-Based Control</span>
        </span>
        <span className="flex items-center gap-1 rounded-full bg-white/80 border border-slate-200/80 px-2.5 py-0.5 shadow-xs">
          <i className="bi bi-lock-fill text-emerald-600"></i>
          <span>Encrypted Session</span>
        </span>
      </div>
    </div>
  );
};

export default AdminAuthPage;
