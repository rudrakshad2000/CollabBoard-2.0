import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col bg-slate-50/50 overflow-hidden">
      {/* Ambient Lighting Orbs */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-brand-500/15 via-indigo-500/20 to-purple-500/15 blur-3xl pointer-events-none" />
      <div className="absolute top-96 -left-20 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
      <div className="absolute top-[600px] -right-20 h-96 w-96 rounded-full bg-pink-400/10 blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <section className="relative z-10 pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto text-center">
        {/* Release Pill Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/90 bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-600"></span>
          </span>
          <span>CollabBoard 2.0 • Ultra-fast Multiplayer Whiteboard</span>
          <i className="bi bi-arrow-right text-[10px]"></i>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 leading-[1.1]">
          Visual collaboration <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent animate-gradient-flow">
            without boundaries.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
          The infinite real-time canvas built for engineers, designers, and fast teams. Sketch ideas, map architecture, and brainstorm together at 60 FPS.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-500/25 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <span>Go to Your Dashboard</span>
              <i className="bi bi-arrow-right font-bold"></i>
            </Link>
          ) : (
            <>
              {/* Prominent Login Button */}
              <Link
                to="/login"
                id="hero-login-btn"
                className="rounded-2xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-500/25 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
              >
                <i className="bi bi-box-arrow-in-right text-base group-hover:translate-x-0.5 transition-transform"></i>
                <span>Login to Workspace</span>
              </Link>

              {/* Register / Get Started Button */}
              <Link
                to="/register"
                className="rounded-2xl border border-slate-300/80 bg-white/90 backdrop-blur-md px-7 py-3.5 text-sm font-bold text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Create Free Account</span>
              </Link>
            </>
          )}
        </div>

        {/* Micro Trust Indicators */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
          <div className="flex items-center gap-1.5">
            <i className="bi bi-check-circle-fill text-emerald-500 text-sm"></i>
            <span>No Credit Card Required</span>
          </div>
          <div className="flex items-center gap-1.5">
            <i className="bi bi-lightning-charge-fill text-amber-500 text-sm"></i>
            <span>60 FPS Socket.IO Live Sync</span>
          </div>
          <div className="flex items-center gap-1.5">
            <i className="bi bi-shield-check text-brand-600 text-sm"></i>
            <span>End-to-End JWT Auth</span>
          </div>
        </div>

        {/* Interactive Whiteboard Canvas Preview Showcase */}
        <div className="relative mt-12 sm:mt-16 rounded-3xl border border-slate-200/90 bg-white/80 p-3 sm:p-4 shadow-2xl shadow-brand-900/10 backdrop-blur-xl">
          {/* Studio Top Simulation Bar */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 mb-2">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400 inline-block"></span>
              <span className="h-3 w-3 rounded-full bg-amber-400 inline-block"></span>
              <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block"></span>
              <span className="text-xs font-bold text-slate-700 ml-2">CollabBoard Live Studio Canvas</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>3 Online</span>
              </span>
            </div>
          </div>

          {/* Simulated Whiteboard Viewport */}
          <div className="relative h-80 sm:h-96 w-full rounded-2xl bg-white canvas-dot-grid overflow-hidden border border-slate-100 flex items-center justify-center">
            {/* Center Floating Dock Simulation */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur flex items-center gap-2 text-slate-600 text-sm">
              <span className="p-1.5 rounded-lg bg-brand-50 text-brand-600 font-bold"><i className="bi bi-pencil"></i></span>
              <span className="p-1.5 rounded-lg hover:bg-slate-100"><i className="bi bi-square"></i></span>
              <span className="p-1.5 rounded-lg hover:bg-slate-100"><i className="bi bi-circle"></i></span>
              <span className="p-1.5 rounded-lg hover:bg-slate-100"><i className="bi bi-arrow-up-right"></i></span>
              <span className="p-1.5 rounded-lg text-amber-500 bg-amber-50"><i className="bi bi-sticky-fill"></i></span>
              <div className="h-4 w-px bg-slate-200 mx-1"></div>
              <span className="text-[11px] font-bold text-brand-600">Live</span>
            </div>

            {/* Sticky Note 1 */}
            <div className="absolute top-16 left-12 sm:left-24 w-44 rounded-xl bg-amber-100 border border-amber-200 p-3 shadow-md rotate-[-3deg] text-left animate-float">
              <div className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Architecture Idea</div>
              <p className="text-xs text-amber-950 font-medium mt-1">Multiplayer WebSockets with 0ms visual latency!</p>
            </div>

            {/* Sticky Note 2 */}
            <div className="absolute bottom-16 right-12 sm:right-28 w-44 rounded-xl bg-purple-100 border border-purple-200 p-3 shadow-md rotate-[2deg] text-left animate-float-reverse">
              <div className="text-[10px] font-black uppercase text-purple-800 tracking-wider">Sprint Review</div>
              <p className="text-xs text-purple-950 font-medium mt-1">Infinite canvas zoom & minimap navigator works smoothly.</p>
            </div>

            {/* Simulated Live Cursor 1 */}
            <div className="absolute top-28 left-64 flex flex-col items-start pointer-events-none animate-pulse">
              <i className="bi bi-cursor-fill text-brand-600 text-base rotate-[-45deg] drop-shadow-md"></i>
              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm ml-2">
                Rudraksha (You)
              </span>
            </div>

            {/* Simulated Live Cursor 2 */}
            <div className="absolute bottom-24 left-1/3 flex flex-col items-start pointer-events-none">
              <i className="bi bi-cursor-fill text-emerald-600 text-base rotate-[-45deg] drop-shadow-md"></i>
              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm ml-2">
                Alex (Designer)
              </span>
            </div>

            {/* Simulated Geometric Arrow Shape */}
            <div className="border-2 border-dashed border-indigo-400 rounded-xl p-4 bg-indigo-50/50 max-w-xs text-center shadow-xs">
              <span className="text-xs font-bold text-indigo-900">User Flow & Mindmap</span>
              <p className="text-[10px] text-indigo-700 mt-0.5">Connected elements in real-time</p>
            </div>

            {/* Minimap preview simulation */}
            <div className="absolute bottom-3 right-3 rounded-xl border border-slate-200 bg-white/90 p-2 shadow-sm text-[9px] text-slate-400 flex flex-col items-center">
              <div className="h-8 w-14 bg-slate-100 rounded border border-indigo-300 relative flex items-center justify-center">
                <div className="h-4 w-7 border-2 border-brand-500 rounded bg-brand-50/50"></div>
              </div>
              <span className="mt-1 font-semibold text-slate-500">Navigator</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">
            Powerful Studio Capabilities
          </h2>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Built for seamless multiplayer work
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm hover:shadow-md transition">
            <div className="h-12 w-12 rounded-xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center text-xl mb-4">
              <i className="bi bi-people-fill"></i>
            </div>
            <h4 className="text-base font-bold text-slate-900">Multiplayer Socket Sync</h4>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Every stroke, shape, and cursor update broadcasts instantly to all connected team members with sub-millisecond precision.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm hover:shadow-md transition">
            <div className="h-12 w-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center text-xl mb-4">
              <i className="bi bi-aspect-ratio"></i>
            </div>
            <h4 className="text-base font-bold text-slate-900">Infinite Canvas & Minimap</h4>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Pan anywhere with spacebar, zoom from 10% to 500%, and jump across massive boards with the real-time interactive minimap navigator.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm hover:shadow-md transition">
            <div className="h-12 w-12 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center text-xl mb-4">
              <i className="bi bi-palette-fill"></i>
            </div>
            <h4 className="text-base font-bold text-slate-900">Full Creative Toolkit</h4>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Freehand pencil with Bézier curve smoothing, geometric shapes, dynamic arrows, sticky notes, color palettes, and instant PNG export.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom Call To Action Banner */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full text-center">
        <div className="rounded-3xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 p-8 sm:p-12 text-white shadow-2xl shadow-brand-500/30">
          <h3 className="text-2xl sm:text-4xl font-black tracking-tight">
            Start collaborating on CollabBoard today
          </h3>
          <p className="mt-3 text-sm text-indigo-100 max-w-lg mx-auto">
            Create your first whiteboard in seconds. Invite teammates with a single room token.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-white px-6 py-3 text-xs font-bold text-brand-700 shadow-md hover:bg-slate-50 transition"
            >
              Sign In to Your Account
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-white/30 bg-white/10 backdrop-blur px-6 py-3 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
