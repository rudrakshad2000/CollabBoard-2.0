import React, { useState } from 'react';

const ShareModal = ({ show, onClose, roomId, boardTitle }) => {
  const [copied, setCopied] = useState(false);

  if (!show) return null;

  const shareableUrl = `${window.location.origin}/board/${roomId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto no-scrollbar">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
              <i className="bi bi-people-fill text-lg"></i>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Invite Collaborators
              </h3>
              <p className="text-xs text-slate-500">
                Live multi-user synchronization
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="py-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Whiteboard Title
            </label>
            <div className="mt-1 text-sm font-bold text-slate-800">
              {boardTitle || 'Untitled Whiteboard'}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Unique Room Identifier
            </label>
            <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-brand-700">
              <span>{roomId}</span>
              <span className="text-[10px] text-slate-400 font-sans">Active</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Shareable Direct Link
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareableUrl}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition ${
                  copied
                    ? 'bg-emerald-600'
                    : 'bg-brand-600 hover:bg-brand-500 shadow-md shadow-brand-500/20'
                }`}
              >
                <i className={`bi ${copied ? 'bi-check2' : 'bi-clipboard'}`}></i>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-3 text-xs text-brand-800 flex items-start gap-2.5">
            <i className="bi bi-info-circle-fill text-brand-600 text-sm mt-0.5"></i>
            <span>
              Anyone with this shareable link can join your room and draw simultaneously in real-time without needing a separate invite.
            </span>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-100 px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
