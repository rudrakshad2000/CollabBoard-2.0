import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as whiteboardService from '../services/whiteboardService';

const CreateWhiteboardPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [titleError, setTitleError] = useState('');

  const navigate = useNavigate();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Please provide a title for your whiteboard.');
      return;
    }
    setTitleError('');

    setLoading(true);
    setError('');

    try {
      const res = await whiteboardService.createBoard({
        title,
        description,
        backgroundColor,
        isPublic,
      });

      if (res.success && res.data) {
        navigate(`/board/${res.data.roomId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to create whiteboard. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const PRESETS = ['#ffffff', '#f8fafc', '#f1f5f9', '#fefce8', '#eff6ff', '#f0fdf4'];

  return (
    <div className="relative h-full w-full flex-1 flex flex-col items-center justify-center px-4 py-2 canvas-dot-grid overflow-hidden select-none">
      {/* Ambient Lighting Glow Behind Card */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-96 rounded-full bg-gradient-to-tr from-brand-500/20 via-indigo-500/20 to-purple-500/20 blur-3xl pointer-events-none" />

      {/* Main Glassmorphism Create Card */}
      <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-slate-200/90 bg-white/95 p-4 sm:p-6 shadow-xl shadow-brand-900/10 backdrop-blur-2xl ring-1 ring-white/90">
        {/* Top Header */}
        <div className="text-center mb-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/90 bg-brand-50/80 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 shadow-xs mb-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-600"></span>
            </span>
            <span>Real-Time Whiteboard Studio</span>
          </div>

          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-brand-500/30 mb-1.5">
            <i className="bi bi-easel2-fill text-lg"></i>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            Create New Whiteboard
          </h2>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500 max-w-xs mx-auto">
            Set up your canvas properties & invite teammates to collaborate live.
          </p>
        </div>

        {error && (
          <div className="mb-2.5 rounded-xl border border-rose-200 bg-rose-50/90 p-2 text-[11px] font-semibold text-rose-700 flex items-center gap-2 shadow-xs">
            <i className="bi bi-exclamation-triangle-fill text-rose-600 text-xs flex-shrink-0"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCreate} noValidate className="space-y-3">
          {/* Title input */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
              Whiteboard Title <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <i className={`bi bi-pencil-square absolute left-3 top-1/2 -translate-y-1/2 text-xs ${titleError ? 'text-rose-500' : 'text-slate-400'}`}></i>
              <input
                type="text"
                placeholder="e.g. Sprint Architecture & Retrospective"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError('');
                }}
                className={`w-full rounded-xl border py-2 pl-9 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none transition ${
                  titleError
                    ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                    : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                }`}
              />
            </div>
            {titleError && (
              <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1">
                <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                <span>{titleError}</span>
              </span>
            )}
          </div>

          {/* Description input */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
              Description (Optional)
            </label>
            <input
              type="text"
              placeholder="What are the goals of this whiteboard?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 px-3 text-xs font-semibold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
            />
          </div>

          {/* Canvas Background Presets */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 block mb-1">
              Canvas Background
            </label>
            <div className="flex items-center gap-2">
              <label className="relative cursor-pointer flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 overflow-hidden shadow-2xs hover:scale-105 transition">
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  className="absolute -top-4 -left-4 w-12 h-12 cursor-pointer opacity-0"
                />
                <span className="h-full w-full" style={{ backgroundColor }} />
              </label>

              <div className="flex items-center gap-1.5 flex-wrap">
                {PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    style={{ backgroundColor: preset }}
                    onClick={() => setBackgroundColor(preset)}
                    className={`h-6 w-6 rounded-md border border-slate-200 transition ${
                      backgroundColor === preset
                        ? 'ring-2 ring-brand-500 scale-110'
                        : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Direct link join checkbox */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
              <input
                type="checkbox"
                id="isPublic"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600 focus:ring-brand-500/30 accent-brand-600 cursor-pointer"
              />
              <span>Allow anyone with the room link to join directly</span>
            </label>
          </div>

          {/* Action buttons */}
          <div className="pt-1.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-1/3 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-brand-500/25 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <>
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-rocket-takeoff-fill text-xs"></i>
                  <span>Launch Whiteboard</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateWhiteboardPage;
