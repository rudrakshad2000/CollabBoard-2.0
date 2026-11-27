import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Collaborator');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ name: '', email: '', password: '', terms: '' });
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errors = { name: '', email: '', password: '', terms: '' };
    let isValid = true;

    if (!name.trim()) {
      errors.name = 'Full name is required.';
      isValid = false;
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
      isValid = false;
    }

    if (!email.trim()) {
      errors.email = 'Work email is required.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid work email address.';
      isValid = false;
    }

    if (!password) {
      errors.password = 'Password is required.';
      isValid = false;
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
      isValid = false;
    }

    if (!agreeTerms) {
      errors.terms = 'Please accept the Terms of Service to continue.';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      await register({ name, email, password, role });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(msg);
      if (msg.toLowerCase().includes('email')) {
        setFieldErrors((prev) => ({ ...prev, email: msg }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-full w-full flex-1 flex flex-col items-center justify-center px-4 py-2 canvas-dot-grid overflow-hidden select-none">
      {/* Ambient Lighting Glow Behind Card */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-96 rounded-full bg-gradient-to-tr from-brand-500/20 via-indigo-500/20 to-purple-500/20 blur-3xl pointer-events-none" />

      {/* Main Glassmorphism Auth Card */}
      <div className="relative z-10 w-full max-w-[420px] rounded-2xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 shadow-xl shadow-brand-900/10 backdrop-blur-2xl ring-1 ring-white/90">
        {/* Top Header & Brand Icon */}
        <div className="text-center mb-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/90 bg-brand-50/80 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 shadow-xs mb-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-600"></span>
            </span>
            <span>Free Workspace • Instant Access</span>
          </div>

          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-brand-500/30 mb-1">
            <i className="bi bi-person-plus-fill text-base"></i>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            Create an Account
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 max-w-xs mx-auto">
            Experience multiplayer whiteboard canvas with live cursors & tools.
          </p>
        </div>

        {/* Global Error Alert */}
        {error && (
          <div className="mb-2 rounded-xl border border-rose-200 bg-rose-50/90 p-2 text-[11px] font-semibold text-rose-700 flex items-center gap-2 shadow-xs">
            <i className="bi bi-exclamation-triangle-fill text-rose-600 text-xs flex-shrink-0"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-2">
          {/* Full Name */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
              Full Name
            </label>
            <div className="relative">
              <i className={`bi bi-person absolute left-3 top-1/2 -translate-y-1/2 text-xs ${fieldErrors.name ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' });
                }}
                className={`w-full rounded-xl border py-1.5 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${fieldErrors.name
                  ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900'
                  : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                  }`}
              />
            </div>
            {/* Red Validation Span with Box */}
            {fieldErrors.name && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.name}</span>
              </span>
            )}
          </div>

          {/* Work Email */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
              Work Email
            </label>
            <div className="relative">
              <i className={`bi bi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-xs ${fieldErrors.email ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type="email"
                placeholder="alex@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                }}
                className={`w-full rounded-xl border py-1.5 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${fieldErrors.email
                  ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                  : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                  }`}
              />
            </div>
            {/* Red Validation Span with Box */}
            {fieldErrors.email && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.email}</span>
              </span>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-0.5">
              Password
            </label>
            <div className="relative">
              <i className={`bi bi-lock absolute left-3 top-1/2 -translate-y-1/2 text-xs ${fieldErrors.password ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                }}
                className={`w-full rounded-xl border py-1.5 pl-9 pr-9 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${fieldErrors.password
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
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.password}</span>
              </span>
            )}
          </div>

          {/* Terms checkbox */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => {
                  setAgreeTerms(e.target.checked);
                  if (fieldErrors.terms) setFieldErrors({ ...fieldErrors, terms: '' });
                }}
                className={`h-3.5 w-3.5 rounded ${fieldErrors.terms
                  ? 'border-rose-500 text-rose-600 ring-2 ring-rose-500/30'
                  : 'border-slate-300 text-brand-600 focus:ring-brand-500/30 accent-brand-600'
                  } cursor-pointer`}
              />
              <span className={fieldErrors.terms ? 'text-rose-600 font-semibold' : ''}>
                I agree to the Terms of Service & Privacy
              </span>
            </label>
            {fieldErrors.terms && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-0.5">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{fieldErrors.terms}</span>
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-brand-500/25 hover:shadow-lg hover:shadow-brand-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <span>Create Free Account</span>
                <i className="bi bi-arrow-right font-bold"></i>
              </>
            )}
          </button>

          <p className="text-center text-[11px] text-slate-500 pt-0.5">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700 transition underline underline-offset-2">
              Sign in
            </Link>
          </p>
        </form>
      </div>

      {/* Feature Micro-Badges at Bottom */}
      <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold text-slate-500">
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

export default RegisterPage;
