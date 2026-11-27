import React, { useState, useRef, useEffect } from 'react';

const OnlineUsersList = ({
  onlineUsers = [],
  currentUser,
  isOwner = false,
  onGrantAccess,
  onRevokeAccess,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const pendingCount = onlineUsers.filter(
    (u) => !u.hasEditAccess && !u.isOwner && u._id !== currentUser?._id
  ).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        title="Click to view Collaborators & Permissions"
        className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 hover:bg-slate-50 px-2.5 sm:px-3 py-1 shadow-sm backdrop-blur-md transition cursor-pointer"
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 pr-1">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[11px] text-slate-600 font-bold">
            {onlineUsers.length} <span className="hidden sm:inline">Online</span>
          </span>
        </div>

        {/* Pending Badge indicator for Admin */}
        {isOwner && pendingCount > 0 && (
          <span className="animate-pulse rounded-full bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.2">
            {pendingCount}
          </span>
        )}

        {/* Collaborator Avatars Stack */}
        <div className="flex -space-x-2 overflow-hidden py-0.5">
          {onlineUsers.slice(0, 4).map((u, idx) => (
            <div
              key={u.socketId || idx}
              title={`${u.name} (${u.isOwner ? 'Admin' : u.hasEditAccess ? 'Can Edit' : 'View-Only'})`}
              style={{
                backgroundColor: u.color || '#6366f1',
              }}
              className="relative inline-flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full text-[10px] sm:text-[11px] font-bold text-white ring-2 ring-white shadow-sm overflow-hidden"
            >
              {u.avatar ? (
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                (u.name || 'U').charAt(0).toUpperCase()
              )}
            </div>
          ))}

          {onlineUsers.length > 4 && (
            <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-white ring-2 ring-white">
              +{onlineUsers.length - 4}
            </div>
          )}
        </div>

        <i className="bi bi-chevron-down text-[10px] text-slate-400 ml-0.5"></i>
      </button>

      {/* Collaborators & Access Permissions Dropdown Popover */}
      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 sm:w-80 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5">
              <i className="bi bi-people-fill text-brand-600 text-xs"></i>
              <h4 className="text-xs font-bold text-slate-900">
                Collaborators ({onlineUsers.length})
              </h4>
            </div>
            {isOwner && (
              <span className="text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">
                Admin Control
              </span>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
            {onlineUsers.map((u) => {
              const isSelf = u._id === currentUser?._id;
              const hasEdit = u.hasEditAccess || u.isOwner;

              return (
                <div
                  key={u.socketId || u._id}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50/80 hover:bg-slate-100/70 transition"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      style={{ backgroundColor: u.color || '#6366f1' }}
                      className="relative h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden"
                    >
                      {u.avatar ? (
                        <img src={u.avatar} alt={u.name} className="h-full w-full object-cover" />
                      ) : (
                        (u.name || 'U').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {u.name} {isSelf && <span className="text-slate-400 font-normal">(You)</span>}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {u.isOwner ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold text-amber-700 bg-amber-100/80 px-1.5 py-0.2 rounded">
                            👑 Admin / Creator
                          </span>
                        ) : hasEdit ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.2 rounded">
                            ✏️ Can Edit
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-200/60 px-1.5 py-0.2 rounded">
                            🔒 View-Only
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Admin permission toggles for other users */}
                  {isOwner && !u.isOwner && !isSelf && (
                    <div className="shrink-0">
                      {!u.hasEditAccess ? (
                        <button
                          onClick={() => {
                            onGrantAccess && onGrantAccess(u);
                          }}
                          title="Grant edit access to this collaborator"
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition active:scale-95"
                        >
                          <i className="bi bi-check-lg"></i>
                          <span>Allow Edit</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            onRevokeAccess && onRevokeAccess(u);
                          }}
                          title="Revoke edit access (switch back to View-Only)"
                          className="px-2 py-1 text-[10px] font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center">
            {isOwner
              ? 'Only approved collaborators can draw or edit elements.'
              : 'Admin must approve collaborators before they can edit.'}
          </div>
        </div>
      )}
    </div>
  );
};

export default OnlineUsersList;
