import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as whiteboardService from '../services/whiteboardService';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [joinRoomInput, setJoinRoomInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedToken, setCopiedToken] = useState(null);

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const res = await whiteboardService.getMyBoards();
      setBoards(res.data || []);
    } catch (err) {
      setError('Failed to load your whiteboards. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const promptDeleteBoard = (id, title, e) => {
    e.stopPropagation();
    setDeleteTarget({ id, title });
  };

  const confirmDeleteBoard = async () => {
    if (!deleteTarget) return;
    try {
      await whiteboardService.deleteBoard(deleteTarget.id);
      setBoards(boards.filter((b) => b._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete whiteboard');
      setDeleteTarget(null);
    }
  };

  const handleJoinByRoomId = (e) => {
    e.preventDefault();
    const raw = joinRoomInput.trim();
    if (!raw) {
      setJoinError('Please enter a room code or link');
      return;
    }
    setJoinError('');

    // Automatically parse room code if user pasted a full URL
    let cleanCode = raw;
    if (cleanCode.includes('/board/')) {
      cleanCode = cleanCode.split('/board/').pop().split('?')[0].split('#')[0];
    } else if (cleanCode.startsWith('http')) {
      cleanCode = cleanCode.split('/').pop().split('?')[0].split('#')[0];
    }

    cleanCode = cleanCode.replace(/^\/+|\/+$/g, '');

    if (cleanCode) {
      navigate(`/board/${cleanCode}`);
    } else {
      setJoinError('Please enter a valid room code');
    }
  };

  // 1-Click Template Quick Launch
  const handleLaunchTemplate = async (templateTitle, templateDescription, bg = '#ffffff') => {
    try {
      setCreatingTemplate(true);
      const res = await whiteboardService.createBoard({
        title: templateTitle,
        description: templateDescription,
        backgroundColor: bg,
        isPublic: true,
      });
      if (res.success && res.data) {
        navigate(`/board/${res.data.roomId}`);
      }
    } catch (err) {
      setError('Could not launch template. Please try again.');
    } finally {
      setCreatingTemplate(false);
    }
  };

  const handleCopyRoomToken = (roomId, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(roomId);
    setCopiedToken(roomId);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  // Filter boards based on search query
  const filteredBoards = boards.filter((b) =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
    b.roomId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative min-h-[calc(100vh-64px)] w-full bg-slate-50/60 pb-16">
      {/* Ambient Lighting Gradient Orbs */}
      <div className="absolute top-0 left-1/3 h-72 w-96 rounded-full bg-brand-500/10 blur-3xl pointer-events-none" />
      <div className="absolute top-48 right-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 w-full">
        {/* Top Hero Welcome Banner with Live Metrics */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 p-6 sm:p-8 shadow-xl shadow-brand-900/5 backdrop-blur-xl">
          {/* Subtle Background Pattern */}
          <div className="absolute inset-0 canvas-dot-grid opacity-60 pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              {/* Status Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/90 bg-gradient-to-r from-brand-50 to-indigo-50/80 px-3 py-1 text-[11px] font-bold text-brand-700 shadow-xs mb-3">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-600"></span>
                </span>
                <span>Real-Time Collaboration Engine</span>
                <span className="text-slate-300">|</span>
                <span className="uppercase text-[10px] text-brand-600 font-extrabold">{user?.role || 'Member'}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-950">
                Welcome back, {user?.name}! 👋
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-xl font-medium">
                Create interactive whiteboards, sketch system diagrams with your team, and brainstorm at 60 FPS.
              </p>

              {/* Live Metric Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-slate-600">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 shadow-2xs">
                  <i className="bi bi-kanban text-brand-600"></i>
                  <span>{boards.length} Whiteboards</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 shadow-2xs">
                  <i className="bi bi-lightning-charge-fill text-amber-500"></i>
                  <span>60 FPS Sync</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 shadow-2xs">
                  <i className="bi bi-shield-check text-emerald-600"></i>
                  <span>JWT Protected</span>
                </span>
              </div>
            </div>

            {/* Action Bar (Join Code + New Board) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Quick Room Join Form */}
              <form onSubmit={handleJoinByRoomId} noValidate className="flex flex-col">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-56">
                    <i className={`bi bi-door-open absolute left-3 top-1/2 -translate-y-1/2 text-xs ${joinError ? 'text-rose-500' : 'text-slate-400'}`}></i>
                    <input
                      type="text"
                      placeholder="Enter code or paste link..."
                      value={joinRoomInput}
                      onChange={(e) => {
                        setJoinRoomInput(e.target.value);
                        if (joinError) setJoinError('');
                      }}
                      className={`w-full rounded-xl border py-2.5 pl-8 pr-3 text-xs font-semibold placeholder-slate-400 focus:outline-none shadow-xs transition ${
                        joinError
                          ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20 text-rose-900 animate-shake'
                          : 'border-slate-200 bg-slate-50/60 text-slate-800 focus:bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition active:scale-95 flex items-center gap-1.5"
                  >
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>Join</span>
                  </button>
                </div>
                {joinError && (
                  <span className="text-[10px] font-bold text-rose-600 flex items-center gap-1 mt-1 pl-1">
                    <i className="bi bi-exclamation-circle-fill text-rose-500 text-xs"></i>
                    <span>{joinError}</span>
                  </span>
                )}
              </form>

              {/* New Whiteboard Button with Gradient Glow */}
              <Link
                to="/create-board"
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <i className="bi bi-plus-lg font-bold"></i>
                <span>New Whiteboard</span>
              </Link>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs font-semibold text-rose-700 flex items-center gap-2.5 shadow-xs">
            <i className="bi bi-exclamation-triangle-fill text-rose-600 text-sm"></i>
            <span>{error}</span>
          </div>
        )}

        {/* Templates Showcase - Visual Only (Non-clickable) */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <i className="bi bi-stars text-amber-500"></i>
              <span>Canvas Formats</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">Layout Presets</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 select-none cursor-default">
            {/* Template 1 */}
            <div className="flex flex-col p-3.5 rounded-2xl border border-amber-200/70 bg-gradient-to-b from-amber-50/40 to-white shadow-xs text-left relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="h-8 w-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm shadow-2xs">
                  <i className="bi bi-sticky-fill"></i>
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900">Brainstorming</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Sticky notes & ideas</span>
            </div>

            {/* Template 2 */}
            <div className="flex flex-col p-3.5 rounded-2xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/40 to-white shadow-xs text-left relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm shadow-2xs">
                  <i className="bi bi-diagram-3-fill"></i>
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900">Architecture Flow</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Boxes & connectors</span>
            </div>

            {/* Template 3 */}
            <div className="flex flex-col p-3.5 rounded-2xl border border-purple-200/70 bg-gradient-to-b from-purple-50/40 to-white shadow-xs text-left relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="h-8 w-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-sm shadow-2xs">
                  <i className="bi bi-kanban-fill"></i>
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900">Agile Sprint</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Kanban & roadmap</span>
            </div>

            {/* Template 4 */}
            <div className="flex flex-col p-3.5 rounded-2xl border border-indigo-200/70 bg-gradient-to-b from-indigo-50/40 to-white shadow-xs text-left relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="h-8 w-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm shadow-2xs">
                  <i className="bi bi-easel2-fill"></i>
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900">Blank Canvas</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Pure infinite board</span>
            </div>
          </div>
        </div>

        {/* Boards Section */}
        <div className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <span>Your Whiteboards</span>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 border border-brand-200">
                {boards.length}
              </span>
            </h2>

            {/* Search Input Filter */}
            {boards.length > 0 && (
              <div className="relative w-full sm:w-64">
                <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                <input
                  type="text"
                  placeholder="Filter whiteboards..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-xs transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                  >
                    <i className="bi bi-x"></i>
                  </button>
                )}
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 rounded-3xl border border-slate-200/80 bg-white/70">
              <div className="h-9 w-9 animate-spin rounded-full border-3 border-brand-200 border-t-brand-600"></div>
              <p className="mt-3.5 text-xs font-bold text-slate-500">Loading workspaces...</p>
            </div>
          ) : boards.length === 0 ? (
            /* Pro-Level Empty State with Interactive Action */
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 p-10 sm:p-14 text-center shadow-lg shadow-brand-900/5">
              <div className="absolute inset-0 canvas-dot-grid opacity-40 pointer-events-none" />

              <div className="relative z-10 max-w-md mx-auto flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-500 via-indigo-600 to-purple-600 text-white shadow-xl shadow-brand-500/25 mb-4 group hover:scale-105 transition">
                  <i className="bi bi-easel2-fill text-2xl"></i>
                </div>

                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  No whiteboards created yet
                </h3>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed font-medium">
                  Launch your first infinite canvas to brainstorm ideas, draw wireframes, and invite teammates with a single room token.
                </p>

                <div className="mt-6 flex items-center justify-center">
                  <Link
                    to="/create-board"
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-brand-500/25 hover:shadow-xl hover:scale-105 transition"
                  >
                    <i className="bi bi-plus-lg font-bold"></i>
                    <span>Create Whiteboard</span>
                  </Link>
                </div>
              </div>
            </div>
          ) : filteredBoards.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-slate-200 bg-white">
              <p className="text-xs font-bold text-slate-500">No whiteboards match "{searchQuery}"</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-bold text-brand-600 hover:underline"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBoards.map((board, idx) => (
                <div
                  key={board._id}
                  onClick={() => navigate(`/board/${board.roomId}`)}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="group relative flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-sm hover:shadow-xl hover:border-brand-300 hover:-translate-y-1.5 hover-glow transition-all duration-300 cursor-pointer overflow-hidden ring-1 ring-slate-100 animate-card-enter"
                >
                  {/* Board Preview Thumbnail */}
                  <div
                    className="relative h-44 w-full flex items-center justify-center overflow-hidden border-b border-slate-100 canvas-dot-grid"
                    style={{ backgroundColor: board.backgroundColor || '#fafbfc' }}
                  >
                    {board.snapshot ? (
                      <img
                        src={board.snapshot}
                        alt={board.title}
                        className="h-full w-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400 group-hover:scale-105 transition duration-200">
                        <div className="h-10 w-10 rounded-xl bg-white/90 border border-slate-200 shadow-2xs flex items-center justify-center text-slate-500 mb-2">
                          <i className="bi bi-easel2 text-lg text-brand-600"></i>
                        </div>
                        <span className="text-[11px] font-bold text-slate-400 tracking-wide">
                          Live Canvas Studio
                        </span>
                      </div>
                    )}

                    {/* Room Token Chip with Copy Feedback */}
                    <button
                      type="button"
                      onClick={(e) => handleCopyRoomToken(board.roomId, e)}
                      title="Click to copy Room Token"
                      className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-900 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md shadow-md transition"
                    >
                      <i className={`bi ${copiedToken === board.roomId ? 'bi-check-lg text-emerald-400' : 'bi-copy text-slate-300'}`}></i>
                      <span>{copiedToken === board.roomId ? 'Copied!' : board.roomId}</span>
                    </button>
                  </div>

                  {/* Board Details */}
                  <div className="p-4 sm:p-5 flex flex-col flex-grow">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-slate-900 text-sm truncate group-hover:text-brand-600 transition">
                        {board.title}
                      </h3>
                      <button
                        onClick={(e) => promptDeleteBoard(board._id, board.title, e)}
                        title="Delete whiteboard"
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition"
                      >
                        <i className="bi bi-trash3 text-xs"></i>
                      </button>
                    </div>

                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 font-medium">
                      {board.description || 'Interactive collaborative whiteboard canvas.'}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={
                            board.owner?.avatar ||
                            `https://api.dicebear.com/7.x/identicon/svg?seed=${board.owner?.name}`
                          }
                          alt="owner"
                          className="h-5 w-5 rounded-full object-cover ring-1 ring-slate-200"
                        />
                        <span className="font-semibold text-slate-600 truncate max-w-[100px]">
                          {board.owner?.name || 'Owner'}
                        </span>
                      </div>
                      <span className="font-medium text-slate-400">
                        {new Date(board.updatedAt || board.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pro-Level Delete Confirmation Modal */}
      <ConfirmModal
        show={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteBoard}
        title="Delete Whiteboard?"
        itemName={deleteTarget?.title}
        message="This will permanently remove this whiteboard and all its elements. Collaborators will no longer be able to access it."
        confirmText="Delete Board"
        type="danger"
      />
    </div>
  );
};

export default DashboardPage;
