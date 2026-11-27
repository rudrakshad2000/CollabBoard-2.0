import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import BrandLogo from './BrandLogo';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    const isAdmin = user?.role === 'Admin';
    logout();
    navigate(isAdmin ? '/admin' : '/login');
  };

  const isWhiteboardWorkspace = location.pathname.startsWith('/board/');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/75 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo with Ambient Glow */}
        <div className="flex items-center gap-3">
          <BrandLogo
            to={isAuthenticated ? "/dashboard" : "/"}
            size="md"
            badgeText="2.0"
          />

          {/* Connection status indicator */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border border-slate-200/80 bg-slate-50/70">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? 'bg-emerald-500 animate-pulse ring-2 ring-emerald-500/20' : 'bg-amber-400'
              }`}
            />
            <span className="text-slate-600 text-[11px]">
              {isConnected ? 'Live Sync' : 'Reconnecting'}
            </span>
          </div>
        </div>

        {/* Center Navigation Links */}
        {isAuthenticated && !isWhiteboardWorkspace && (
          <nav className="hidden md:flex items-center bg-slate-100/70 p-1 rounded-xl border border-slate-200/60 backdrop-blur-md">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                location.pathname === '/dashboard'
                  ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <i className="bi bi-grid-1x2"></i>
              Dashboard
            </Link>
          </nav>
        )}

        {/* User Account Section */}
        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              {/* Pro Logout Button (Positioned to the left of Profile Pill) */}
              <button
                onClick={handleLogout}
                title="Sign out of CollabBoard"
                className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 hover:bg-rose-50 hover:border-rose-200/90 hover:text-rose-600 text-slate-700 px-2 sm:px-3 py-1.5 text-xs font-bold transition-all shadow-xs hover:shadow-sm active:scale-95 group select-none"
              >
                <i className="bi bi-box-arrow-right text-xs text-slate-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all"></i>
                <span className="hidden xs:inline">Logout</span>
              </button>

              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 sm:gap-2.5 rounded-full border border-slate-200 bg-white/90 p-1 pr-2 sm:pr-3 text-xs font-semibold text-slate-800 shadow-sm hover:border-brand-300 hover:bg-slate-50 transition focus:outline-none"
                >
                  <img
                    src={
                      user?.avatar ||
                      `https://api.dicebear.com/7.x/identicon/svg?seed=${user?.name}`
                    }
                    alt={user?.name}
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full object-cover ring-2 ring-brand-500/10"
                  />
                  <span className="hidden sm:inline font-bold text-slate-900 max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <span className="hidden md:inline rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-black text-brand-700 border border-brand-200 uppercase tracking-wide">
                    {user?.role}
                  </span>
                  <i className="bi bi-chevron-down text-[10px] text-slate-400"></i>
                </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setDropdownOpen(false)}
                  ></div>
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-floating animate-in fade-in slide-in-from-top-2">
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-[11px] text-slate-400 font-medium">Logged in as</p>
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user?.email}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition"
                    >
                      <i className="bi bi-person text-slate-400"></i>
                      My Profile
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition"
                    >
                      <i className="bi bi-kanban text-slate-400"></i>
                      My Whiteboards
                    </Link>
                    <div className="my-1 border-t border-slate-100"></div>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                    >
                      <i className="bi bi-box-arrow-right"></i>
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : location.pathname !== '/admin' ? (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-brand-500/25 hover:shadow-glow transition"
            >
              Get Started
            </Link>
          </div>
        ) : null}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
