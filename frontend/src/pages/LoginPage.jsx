import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errors = { email: '', password: '' };
    let isValid = true;

    if (!email.trim()) {
      errors.email = 'Email address is required.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    if (!password) {
      errors.password = 'Password is required.';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password credentials.';
      setError(msg);
      setFieldErrors({
        email: 'Invalid credentials',
        password: 'Check your password',
      });
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo fill helper for testing
  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setFieldErrors({ email: '', password: '' });
    setLoading(true);
    try {
      await login({ email: demoEmail, password: demoPassword });
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Demo credentials could not be authenticated. You can register a new account.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-full w-full flex-1 flex flex-col items-center justify-center px-4 py-2 canvas-dot-grid overflow-hidden select-none">
      {/* Ambient Lighting Glow Behind Card */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-96 rounded-full bg-gradient-to-tr from-brand-500/20 via-indigo-500/20 to-purple-500/20 blur-3xl pointer-events-none" />

      {/* Main Glassmorphism Auth Card */}
      <div className="relative z-10 w-full max-w-[410px] rounded-2xl border border-slate-200/90 bg-white/95 p-6 sm:p-7 shadow-xl shadow-brand-900/10 backdrop-blur-2xl ring-1 ring-white/90">
        {/* Top Header & Brand Icon */}
        <div className="text-center mb-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/90 bg-brand-50/80 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 shadow-xs mb-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-600"></span>
            </span>
            <span>Real-Time Collaboration • 60 FPS</span>
          </div>

          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-brand-500/30 mb-1.5">
            <i className="bi bi-pencil-square text-lg"></i>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            Welcome back
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 max-w-xs mx-auto">
            Sign in to access your interactive whiteboards & teams.
          </p>
        </div>

        {/* Global Error Alert */}
        {error && (
          <div className="mb-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-2 text-[11px] font-semibold text-rose-700 flex items-center gap-2 shadow-xs">
            <i className="bi bi-exclamation-triangle-fill text-rose-600 text-xs flex-shrink-0"></i>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
          {/* Email Input */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
              Email Address
            </label>
            <div className="relative">
              <i className={`bi bi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-xs ${fieldErrors.email ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                }}
                className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                  fieldErrors.email
                    ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                    : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
            </div>
            {/* Red Validation Span with Box */}
            {fieldErrors.email && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.email}</span>
              </span>
            )}
          </div>

          {/* Password Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Password
              </label>
            </div>
            <div className="relative">
              <i className={`bi bi-lock absolute left-3 top-1/2 -translate-y-1/2 text-xs ${fieldErrors.password ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                }}
                className={`w-full rounded-xl border py-2 pl-9 pr-9 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                  fieldErrors.password
                    ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                    : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 transition"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
              </button>
            </div>
            {/* Red Validation Span with Box */}
            {fieldErrors.password && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.password}</span>
              </span>
            )}
          </div>

          {/* Remember me & forgot password */}
          <div className="flex items-center justify-between text-[11px] pt-0.5">
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500/30 accent-brand-600 cursor-pointer"
              />
              <span>Remember me</span>
            </label>
            <span className="text-slate-400 hover:text-slate-600 cursor-pointer transition">
              Forgot password?
            </span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1.5 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-brand-500/25 hover:shadow-lg hover:shadow-brand-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to CollabBoard</span>
                <i className="bi bi-arrow-right font-bold"></i>
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-400">
              <span className="bg-white px-2">or quick demo login</span>
            </div>
          </div>

          {/* Quick Demo Login Chip */}
          <div>
            <button
              type="button"
              onClick={() => handleDemoLogin('user@collabboard.com', 'user123')}
              className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/70 hover:bg-slate-100 py-1.5 px-2 text-[10px] font-bold text-slate-700 transition"
            >
              <i className="bi bi-person-workspace text-indigo-600"></i>
              <span>One-Click Demo Member Login</span>
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-500 pt-1">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700 transition underline underline-offset-2">
              Sign up free
            </Link>
          </p>
        </form>
      </div>

      {/* Feature Micro-Badges at Bottom */}
      <div className="relative z-10 mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold text-slate-500">
        <span className="flex items-center gap-1 rounded-full bg-white/80 border border-slate-200/80 px-2.5 py-0.5 shadow-xs">
          <i className="bi bi-lightning-charge-fill text-amber-500"></i>
          <span>Multiplayer Socket.IO</span>
        </span>
        <span className="flex items-center gap-1 rounded-full bg-white/80 border border-slate-200/80 px-2.5 py-0.5 shadow-xs">
          <i className="bi bi-shield-lock-fill text-emerald-500"></i>
          <span>JWT Secure Auth</span>
        </span>
        <span className="flex items-center gap-1 rounded-full bg-white/80 border border-slate-200/80 px-2.5 py-0.5 shadow-xs">
          <i className="bi bi-easel2-fill text-brand-500"></i>
          <span>Infinite Zoom & Pan</span>
        </span>
      </div>
    </div>
  );
};

export default LoginPage;
