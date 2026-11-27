import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200/90 bg-gradient-to-b from-white via-slate-50/50 to-slate-100/60 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-200/80">
          {/* Brand Info & Mission */}
          <div className="md:col-span-1 space-y-3">
            <BrandLogo to="/dashboard" size="md" badgeText="2.0" />

            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              A high-performance real-time collaborative whiteboard built for modern product designers, software architects, and agile teams.
            </p>

            {/* Operational Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1 text-[11px] font-bold text-emerald-700 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Product Capabilities Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Workspace Tools
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5 hover:text-brand-600 transition">
                <i className="bi bi-arrows-move text-slate-400"></i>
                <span>Infinite Canvas & Pan</span>
              </li>
              <li className="flex items-center gap-1.5 hover:text-brand-600 transition">
                <i className="bi bi-cursor-fill text-slate-400"></i>
                <span>Live Multiplayer Cursors</span>
              </li>
              <li className="flex items-center gap-1.5 hover:text-brand-600 transition">
                <i className="bi bi-sticky-fill text-amber-500"></i>
                <span>Interactive Sticky Notes</span>
              </li>
              <li className="flex items-center gap-1.5 hover:text-brand-600 transition">
                <i className="bi bi-brush text-slate-400"></i>
                <span>Bézier Curve Pencil</span>
              </li>
              <li className="flex items-center gap-1.5 hover:text-brand-600 transition">
                <i className="bi bi-map text-slate-400"></i>
                <span>Minimap Navigator</span>
              </li>
            </ul>
          </div>

          {/* Technology Architecture Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Architecture & Stack
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
                <span>React.js 18 + Vite (SPA)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                <span>Socket.IO (WebSocket Sync)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                <span>Node.js & Express REST APIs</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                <span>MongoDB Mongoose ODM</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
                <span>Tailwind CSS Pro Design</span>
              </li>
            </ul>
          </div>

          {/* Security & Access Column */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Security & Rooms
            </h4>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <i className="bi bi-shield-check text-emerald-600"></i>
                <span>Enterprise Grade Security</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                Stateless JWT tokens, Bcrypt 10-round salted password encryption, and isolated cryptographic room keys.
              </p>
              <div className="pt-1 flex items-center gap-1 text-[10px] font-mono text-slate-400">
                <i className="bi bi-lock-fill"></i>
                <span>End-to-end Socket Isolation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Links */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800">CollabBoard</span>
            <span>•</span>
            <span>&copy; {new Date().getFullYear()} Master AI Development. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <Link to="/dashboard" className="hover:text-brand-600 transition">
              Dashboard
            </Link>
            <Link to="/create-board" className="hover:text-brand-600 transition">
              New Board
            </Link>
            <Link to="/profile" className="hover:text-brand-600 transition">
              Account
            </Link>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 text-slate-400 font-mono text-[11px]">
              <i className="bi bi-terminal-fill text-slate-500"></i>
              v1.2 Pro Edition
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
