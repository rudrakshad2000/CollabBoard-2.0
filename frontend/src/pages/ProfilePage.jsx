import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);

  // Curated Designer 3D Avatars (Dicebear Collection)
  const PRESET_AVATARS = [
    { id: 'lorelei', name: 'Aria', url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Aria' },
    { id: 'adventurer', name: 'Felix', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix' },
    { id: 'bottts', name: 'Cyber', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=CyberCollab' },
    { id: 'micah', name: 'Morgan', url: 'https://api.dicebear.com/7.x/micah/svg?seed=Morgan' },
    { id: 'avataaars', name: 'Sammy', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=SammyPro' },
    { id: 'identicon', name: 'Neon', url: `https://api.dicebear.com/7.x/identicon/svg?seed=${name || 'Rudraksha'}` },
  ];

  // Direct Photo Upload from PC / Phone
  const handleFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('File size is too large. Please select an image under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
      setError('');
      setMessage('Photo loaded! Click "Save Changes" below to apply.');
    };
    reader.readAsDataURL(file);
  };

  // Randomize Avatar
  const handleRandomize = () => {
    const seed = Math.random().toString(36).substring(5);
    const styles = ['lorelei', 'adventurer', 'bottts', 'micah', 'avataaars'];
    const style = styles[Math.floor(Math.random() * styles.length)];
    setAvatar(`https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`);
    setMessage('Generated new avatar! Click "Save Changes" to apply.');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name is required';
    }
    if (password) {
      if (password.length < 6) {
        errors.password = 'Password must be at least 6 characters long';
      }
      if (password !== confirmPassword) {
        errors.confirmPassword = 'New passwords do not match';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setLoading(true);

    try {
      const payload = { name, bio, avatar };
      if (password) payload.password = password;

      const res = await authService.updateProfile(payload);
      if (res.success) {
        updateUser(res.data);
        setMessage('Your profile and security credentials have been updated!');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 w-full">
      {/* Page Breadcrumb & Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
            <Link to="/dashboard" className="hover:text-brand-600 transition">
              Dashboard
            </Link>
            <i className="bi bi-chevron-right text-[10px]"></i>
            <span className="text-slate-800">Account Settings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Profile & Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your personal identity, avatar styling, and account security.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition w-fit"
        >
          <i className="bi bi-arrow-left"></i>
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Alert Notifications */}
      {message && (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2.5 shadow-xs animate-in fade-in">
          <i className="bi bi-check-circle-fill text-emerald-600 text-base"></i>
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs font-bold text-rose-800 flex items-center gap-2.5 shadow-xs animate-in fade-in">
          <i className="bi bi-exclamation-triangle-fill text-rose-600 text-base"></i>
          <span>{error}</span>
        </div>
      )}

      {/* Main 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Form Settings (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleUpdate} noValidate className="space-y-6">
            {/* 1. Identity & Avatar Studio Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
              {/* Cover Gradient Banner */}
              <div className="h-28 w-full bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 relative overflow-hidden">
                <div className="absolute inset-0 bg-white/10 backdrop-blur-xs"></div>
                <div className="absolute top-3 right-3 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white tracking-wide border border-white/30">
                  Visual Identity Studio
                </div>
              </div>

              {/* Avatar Overlap & Info */}
              <div className="px-6 pb-6 pt-0 relative">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-6">
                  {/* Avatar Container with Camera Action */}
                  <div className="relative group w-fit">
                    <img
                      src={avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${name || 'User'}`}
                      alt="Avatar"
                      className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-xl bg-slate-50 transition group-hover:opacity-95"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload photo from device"
                      className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-md hover:bg-brand-500 hover:scale-105 transition ring-2 ring-white"
                    >
                      <i className="bi bi-camera-fill text-xs"></i>
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>

                  {/* Quick Photo Upload & Randomize Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-brand-300 transition"
                    >
                      <i className="bi bi-upload text-brand-600"></i>
                      <span>Upload Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRandomize}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 hover:border-brand-300 transition"
                    >
                      <i className="bi bi-dice-5 text-accent-600"></i>
                      <span>Randomize 🎲</span>
                    </button>
                  </div>
                </div>

                {/* Preset Avatars Carousel */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
                    Or Pick an Illustrated Avatar:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {PRESET_AVATARS.map((item) => {
                      const isSelected = avatar === item.url;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAvatar(item.url)}
                          className={`group flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition ${
                            isSelected
                              ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20 shadow-xs scale-105'
                              : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <div className="h-11 w-11 rounded-full overflow-hidden ring-1 ring-slate-200 group-hover:scale-105 transition">
                            <img src={item.url} alt={item.name} className="h-full w-full object-cover" />
                          </div>
                          <span className="text-[11px] font-bold text-slate-700 truncate w-full text-center">
                            {item.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Personal Information Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Personal Details
                  </h3>
                  <p className="text-xs text-slate-400">
                    Public information displayed to your whiteboard collaborators.
                  </p>
                </div>
                <div className="h-8 w-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <i className="bi bi-person-badge-fill text-sm"></i>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <i className={`bi bi-person absolute left-3.5 top-1/2 -translate-y-1/2 text-sm ${fieldErrors.name ? 'text-rose-500' : 'text-slate-400'}`}></i>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' });
                    }}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-semibold focus:outline-none transition ${
                      fieldErrors.name
                        ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900'
                        : 'border-slate-200 bg-slate-50/50 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <span className="text-[11px] font-bold text-rose-600 flex items-center gap-1 mt-1.5">
                    <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                    <span>{fieldErrors.name}</span>
                  </span>
                )}
              </div>

              {/* Bio / Role Headline */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Headline / Bio
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {bio.length}/200
                  </span>
                </div>
                <textarea
                  rows="2"
                  maxLength={200}
                  placeholder="e.g. Lead Product Designer & Full-Stack Architect"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
                ></textarea>
              </div>

              {/* Email (Read Only Verified) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Account Email Address
                  </label>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                    <i className="bi bi-patch-check-fill text-emerald-600"></i>
                    <span>Verified</span>
                  </span>
                </div>
                <div className="relative">
                  <i className="bi bi-envelope absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-500 cursor-not-allowed select-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. Password & Security Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Security & Password
                  </h3>
                  <p className="text-xs text-slate-400">
                    Leave blank if you do not wish to change your current password.
                  </p>
                </div>
                <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <i className="bi bi-shield-lock-fill text-sm"></i>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <i className={`bi bi-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-sm ${fieldErrors.password ? 'text-rose-500' : 'text-slate-400'}`}></i>
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                      }}
                      className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-medium focus:outline-none transition ${
                        fieldErrors.password
                          ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900'
                          : 'border-slate-200 bg-slate-50/50 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.password && (
                    <span className="text-[11px] font-bold text-rose-600 flex items-center gap-1 mt-1.5">
                      <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                      <span>{fieldErrors.password}</span>
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <i className={`bi bi-shield-check absolute left-3.5 top-1/2 -translate-y-1/2 text-sm ${fieldErrors.confirmPassword ? 'text-rose-500' : 'text-slate-400'}`}></i>
                    <input
                      type="password"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (fieldErrors.confirmPassword) setFieldErrors({ ...fieldErrors, confirmPassword: '' });
                      }}
                      className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-medium focus:outline-none transition ${
                        fieldErrors.confirmPassword
                          ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900'
                          : 'border-slate-200 bg-slate-50/50 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.confirmPassword && (
                    <span className="text-[11px] font-bold text-rose-600 flex items-center gap-1 mt-1.5">
                      <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                      <span>{fieldErrors.confirmPassword}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Save Action Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                to="/dashboard"
                className="rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200/80 px-6 py-2.5 text-xs font-bold text-slate-700 transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-7 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/25 hover:shadow-glow transition disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle text-sm"></i>
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Account Snapshot & Sidebar Cards (1 Col) */}
        <div className="space-y-6">
          {/* Account Role & Badge Card */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Account Tier
              </span>
              <span className="rounded-full bg-brand-50 border border-brand-200/80 px-3 py-0.5 text-xs font-black text-brand-700 uppercase tracking-wide">
                {user?.role || 'Collaborator'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400 font-medium">Real-Time Sync</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-t border-slate-100">
                <span className="text-slate-400 font-medium">Max Whiteboards</span>
                <span className="font-bold text-slate-900">Unlimited</span>
              </div>
              <div className="flex items-center justify-between py-1 border-t border-slate-100">
                <span className="text-slate-400 font-medium">Multiplayer Room</span>
                <span className="font-bold text-slate-900">Supported</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/create-board"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-sm"
              >
                <i className="bi bi-plus-lg"></i>
                <span>Create New Whiteboard</span>
              </Link>
            </div>
          </div>

          {/* Quick Danger Zone Card */}
          <div className="rounded-3xl border border-rose-100 bg-rose-50/50 p-6 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
              Session Management
            </h4>
            <p className="text-xs text-rose-600 leading-normal">
              Sign out from this device to end your active session across all rooms.
            </p>
            <button
              type="button"
              onClick={() => {
                const isAdmin = user?.role === 'Admin';
                logout();
                navigate(isAdmin ? '/admin' : '/login');
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition shadow-xs"
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Log Out of CollabBoard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
