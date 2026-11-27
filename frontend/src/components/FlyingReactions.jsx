import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const REACTION_EMOJIS = ['❤️', '👍', '🔥', '🎉', '🚀', '💡', '👏', '✨'];

const FlyingReactions = ({ socket, roomId, currentUser }) => {
  const [activeReactions, setActiveReactions] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!socket) return;

    const handleReactionReceived = (reaction) => {
      setActiveReactions((prev) => {
        if (prev.some((r) => r.id === reaction.id)) return prev;
        return [...prev, reaction];
      });

      // Stay shown on screen for 3 seconds
      setTimeout(() => {
        setActiveReactions((prev) => prev.filter((r) => r.id !== reaction.id));
      }, 3000);
    };

    socket.on('flying-reaction-received', handleReactionReceived);

    return () => {
      socket.off('flying-reaction-received', handleReactionReceived);
    };
  }, [socket]);

  const sendReaction = (emoji) => {
    const reactionId = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    // Center area of the active board viewport: x between 44% and 56%, y between 45% and 58%
    const randomX = Math.floor(Math.random() * 12) + 44;
    const randomY = Math.floor(Math.random() * 13) + 45;

    const reactionPayload = {
      id: reactionId,
      user: currentUser || { name: 'You' },
      emoji,
      x: randomX,
      y: randomY,
    };

    // Instant local optimistic display right on the board for 3 seconds
    setActiveReactions((prev) => [...prev, reactionPayload]);
    setTimeout(() => {
      setActiveReactions((prev) => prev.filter((r) => r.id !== reactionId));
    }, 3000);

    // Broadcast to teammates in room
    if (socket && roomId) {
      socket.emit('flying-reaction', {
        roomId,
        emoji,
        x: randomX,
        y: randomY,
        id: reactionId,
      });
    }

    setPickerOpen(false);
  };

  return (
    <>
      {/* Pro-Level On-Board Reactions Celebration Viewport (Rendered in document.body via Portal) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
            {activeReactions.map((r) => (
              <div
                key={r.id}
                style={{
                  left: `${r.x}%`,
                  top: `${r.y}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center animate-board-reaction pointer-events-none select-none"
              >
                {/* Sleek Compact Floating Reaction Pill Badge */}
                <div className="relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-xl shadow-brand-900/15 backdrop-blur-xl ring-2 ring-brand-500/15">
                  {/* Subtle Sparkle */}
                  <span className="absolute -top-1.5 -right-1 text-xs animate-ping select-none">✨</span>

                  {/* Compact Vibrant Emoji */}
                  <span className="text-2xl sm:text-3xl select-none drop-shadow-xs">
                    {r.emoji}
                  </span>

                  {/* Collaborator Name Tag */}
                  <div className="flex items-center gap-1.5 pl-1.5 pr-0.5 border-l border-slate-200/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-slate-800 whitespace-nowrap">
                      {r.user?.name ? r.user.name.split(' ')[0] : 'Someone'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>,
          document.body
        )}

      {/* Emoji Trigger Dock in Top Header */}
      <div className="relative">
        {pickerOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setPickerOpen(false)}
            />
            {/* Dedicated Floating Reactions Dock - Positioned cleanly BELOW the toolbar with ZERO overlap */}
            <div className="fixed top-[112px] sm:top-[116px] left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-8 lg:right-12 z-50 flex items-center gap-1 sm:gap-1.5 p-2 rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-brand-900/15 backdrop-blur-2xl ring-1 ring-slate-100 animate-in fade-in slide-in-from-top-2 max-w-[95vw] overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1.5 pr-2 hidden sm:inline select-none border-r border-slate-200/80 mr-0.5">
                React
              </span>
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => sendReaction(emoji)}
                  className="h-9 w-9 sm:h-10 sm:w-10 text-xl sm:text-2xl hover:scale-125 active:scale-95 transition-transform flex items-center justify-center rounded-xl hover:bg-slate-100/90 cursor-pointer flex-shrink-0"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </>
        )}

        <button
          type="button"
          onClick={() => setPickerOpen(!pickerOpen)}
          title="React with Emojis"
          className={`h-8 px-2.5 sm:px-3 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${pickerOpen
            ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-500/20'
            : 'border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700'
            }`}
        >
          <span className="text-sm">🎉</span>
          <span className="hidden sm:inline">React</span>
        </button>
      </div>
    </>
  );
};

export default FlyingReactions;
