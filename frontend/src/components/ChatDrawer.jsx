import React, { useState, useEffect, useRef } from 'react';

const ChatDrawer = ({ isOpen, onClose, socket, roomId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const handleMessageReceived = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on('chat-message-received', handleMessageReceived);

    return () => {
      socket.off('chat-message-received', handleMessageReceived);
    };
  }, [socket]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || !socket || !roomId) return;

    socket.emit('chat-message', {
      roomId,
      message: { text },
    });

    setInputText('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-3 sm:bottom-4 right-3 sm:right-4 z-40 w-[calc(100vw-24px)] sm:w-88 max-w-[360px] h-[400px] sm:h-[440px] max-h-[80vh] rounded-3xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-brand-900/15 backdrop-blur-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 ring-1 ring-slate-100">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse ring-2 ring-emerald-500/20" />
          <span className="text-xs font-black text-slate-900 tracking-tight">Board Live Chat</span>
          <span className="text-[10px] font-bold text-slate-400 bg-white border border-slate-200 px-1.5 py-0.2 rounded-md">
            {messages.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="h-6 w-6 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 flex items-center justify-center transition"
        >
          <i className="bi bi-x-lg text-xs"></i>
        </button>
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="h-10 w-10 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center text-lg mb-2 shadow-2xs">
              <i className="bi bi-chat-dots-fill"></i>
            </div>
            <p className="text-xs font-bold text-slate-700">No messages yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Say hi to everyone collaborating on this board!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.user?._id === currentUser?._id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-200 ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  {!isMe && (
                    <img
                      src={
                        msg.user?.avatar ||
                        `https://api.dicebear.com/7.x/identicon/svg?seed=${msg.user?.name}`
                      }
                      alt={msg.user?.name}
                      className="h-3.5 w-3.5 rounded-full object-cover"
                    />
                  )}
                  <span className="text-[10px] font-bold text-slate-500">
                    {isMe ? 'You' : msg.user?.name}
                  </span>
                  <span className="text-[9px] text-slate-400">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs font-medium leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-tr-xs'
                      : 'bg-slate-100 text-slate-800 rounded-tl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSendMessage} className="p-2.5 border-t border-slate-100 bg-white">
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Type a message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-3 pr-10 text-xs font-medium text-slate-900 placeholder-slate-400 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="absolute right-1.5 h-7 w-7 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white flex items-center justify-center transition shadow-xs"
          >
            <i className="bi bi-arrow-up-short text-base font-bold"></i>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatDrawer;
