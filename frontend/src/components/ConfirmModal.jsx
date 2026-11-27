import React from 'react';

const ConfirmModal = ({
  show,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  type = 'danger', // 'danger' | 'warning' | 'info'
  itemName = '',
}) => {
  if (!show) return null;

  const isDanger = type === 'danger';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200/90 bg-white/95 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
        {/* Header with Icon */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl mb-3 shadow-md ${
              isDanger
                ? 'bg-rose-50 text-rose-600 border border-rose-200 shadow-rose-500/10'
                : 'bg-amber-50 text-amber-600 border border-amber-200 shadow-amber-500/10'
            }`}
          >
            <i
              className={`bi ${
                isDanger ? 'bi-trash3-fill text-xl' : 'bi-exclamation-triangle-fill text-xl'
              }`}
            ></i>
          </div>

          <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
            {title}
          </h3>

          {itemName && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 border border-slate-200 max-w-[260px] truncate">
              <i className="bi bi-easel2 text-slate-500"></i>
              <span className="truncate">{itemName}</span>
            </div>
          )}

          <p className="mt-2 text-xs text-slate-500 max-w-[280px]">
            {message}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center gap-2.5">
          <button
            onClick={onClose}
            className="w-1/2 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200/80 py-2.5 text-xs font-bold text-slate-700 transition"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`w-1/2 rounded-xl py-2.5 text-xs font-bold text-white shadow-md transition flex items-center justify-center gap-1.5 ${
              isDanger
                ? 'bg-gradient-to-r from-rose-600 to-rose-500 shadow-rose-500/25 hover:from-rose-500 hover:to-rose-600'
                : 'bg-gradient-to-r from-amber-600 to-amber-500 shadow-amber-500/25 hover:from-amber-500 hover:to-amber-600'
            }`}
          >
            <i className={`bi ${isDanger ? 'bi-trash3' : 'bi-check2'}`}></i>
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
