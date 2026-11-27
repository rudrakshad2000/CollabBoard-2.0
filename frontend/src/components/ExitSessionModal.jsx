import React, { useState } from 'react';

const ExitSessionModal = ({
  show,
  onClose,
  onConfirmExit,
  onDeleteBoard,
  boardTitle,
  roomId,
  elementsCount = 0,
  onlineUsers = [],
}) => {
  const [downloadPngCopy, setDownloadPngCopy] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/95 p-5 sm:p-7 shadow-2xl backdrop-blur-xl max-h-[92vh] overflow-y-auto no-scrollbar">
        {/* Header with Icon */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white shadow-md shadow-rose-500/20">
              <i className="bi bi-door-open-fill text-xl"></i>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                End Whiteboard Session?
              </h3>
              <p className="text-xs text-slate-500">
                Save your progress and return to dashboard
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </button>
        </div>

        {/* Session Token & Stats Card */}
        <div className="my-5 space-y-3">
          {/* Room Token Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Board Name & Room Token
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/60">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Autosaved
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 truncate">
              {boardTitle || 'Untitled Whiteboard'}
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <i className="bi bi-key-fill text-brand-600 text-xs"></i>
              <span className="font-mono text-xs font-semibold text-brand-700 select-all">
                {roomId}
              </span>
            </div>
          </div>

          {/* Metrics Pills Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 flex items-center gap-2.5 shadow-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 text-sm">
                <i className="bi bi-pencil-square"></i>
              </div>
              <div>
                <div className="text-xs font-black text-slate-900">{elementsCount}</div>
                <div className="text-[10px] text-slate-400 font-medium">Elements Drawn</div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/70 bg-white p-2.5 flex items-center gap-2.5 shadow-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 text-sm">
                <i className="bi bi-people-fill"></i>
              </div>
              <div>
                <div className="text-xs font-black text-slate-900">{onlineUsers.length} Active</div>
                <div className="text-[10px] text-slate-400 font-medium">Collaborators</div>
              </div>
            </div>
          </div>

          {/* Active Collaborators Preview */}
          {onlineUsers.length > 0 && (
            <div className="flex items-center justify-between px-1 pt-1">
              <span className="text-[11px] text-slate-500 font-medium">Currently in room:</span>
              <div className="flex -space-x-1.5 overflow-hidden">
                {onlineUsers.slice(0, 4).map((u, i) => (
                  <div
                    key={i}
                    title={u.name}
                    style={{ backgroundColor: u.color || '#6366f1' }}
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white shadow-xs overflow-hidden"
                  >
                    {u.avatar ? (
                      <img src={u.avatar} alt={u.name} className="h-full w-full object-cover" />
                    ) : (
                      (u.name || 'U')[0].toUpperCase()
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {isConfirmingDelete ? (
          <div className="pt-2 border-t border-slate-100 animate-in fade-in space-y-2.5">
            <div className="rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-800 font-medium flex items-center gap-2 shadow-xs">
              <i className="bi bi-exclamation-octagon-fill text-rose-600 text-base flex-shrink-0"></i>
              <span>Are you sure you want to permanently delete this whiteboard? This cannot be undone.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200/80 py-2.5 text-xs font-bold text-slate-700 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onDeleteBoard}
                className="w-1/2 rounded-xl bg-rose-600 hover:bg-rose-700 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition flex items-center justify-center gap-1.5"
              >
                <i className="bi bi-trash3-fill"></i>
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Optional PNG Download Checkbox */}
            <label className="flex items-center gap-2.5 px-1 py-1 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={downloadPngCopy}
                onChange={(e) => setDownloadPngCopy(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
              />
              <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-800 transition">
                Download PNG copy to computer
              </span>
            </label>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
              <button
                onClick={onClose}
                className="w-full sm:w-1/2 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200/80 py-2.5 text-xs font-bold text-slate-700 transition"
              >
                Keep Drawing
              </button>
              <button
                onClick={() => onConfirmExit(downloadPngCopy)}
                className="w-full sm:w-1/2 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-600 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-500/25 hover:opacity-95 transition flex items-center justify-center gap-1.5"
              >
                <i className="bi bi-check2-circle text-sm"></i>
                <span>Save & Exit</span>
              </button>
            </div>

            {/* Permanent Delete Whiteboard Option */}
            <div className="pt-1.5">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
                className="w-full rounded-xl border border-rose-200/80 bg-rose-50/70 hover:bg-rose-100 text-rose-600 py-2 text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <i className="bi bi-trash3 text-xs"></i>
                <span>Delete Whiteboard</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ExitSessionModal;
