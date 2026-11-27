import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import * as whiteboardService from '../services/whiteboardService';
import { useCanvas } from '../hooks/useCanvas';
import WhiteboardToolbar from '../components/WhiteboardToolbar';
import OnlineUsersList from '../components/OnlineUsersList';
import LiveCursors from '../components/LiveCursors';
import ShareModal from '../components/ShareModal';
import Minimap from '../components/Minimap';
import ExitSessionModal from '../components/ExitSessionModal';
import ConfirmModal from '../components/ConfirmModal';
import ChatDrawer from '../components/ChatDrawer';
import FlyingReactions from '../components/FlyingReactions';
import AIAssistantModal from '../components/AIAssistantModal';
import { drawElement } from '../utils/canvasRenderer';

const WhiteboardPage = () => {
  const params = useParams();
  const rawRoomId = params.roomId || params['*'] || '';
  // Safely extract the clean room code even if full URL or multiple slashes were passed
  const roomId = rawRoomId.includes('/board/')
    ? rawRoomId.split('/board/').pop().split('?')[0].split('#')[0]
    : rawRoomId.split('/').pop().split('?')[0].split('#')[0];

  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [remoteCursors, setRemoteCursors] = useState({});
  const [showShareModal, setShowShareModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Access Control State: Admin Approval Workflow
  const [isOwner, setIsOwner] = useState(false);
  const [hasEditAccess, setHasEditAccess] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [accessRequested, setAccessRequested] = useState(false);
  const [accessCelebration, setAccessCelebration] = useState(false);

  // Active Drawing Tool State
  const [activeTool, setActiveTool] = useState('pencil');
  const [color, setColor] = useState('#0f172a');
  const [fillColor, setFillColor] = useState('transparent');
  const [brushSize, setBrushSize] = useState(3);
  const [fontSize, setFontSize] = useState(18);

  const containerRef = useRef(null);

  // Canvas hook for drawing state, infinite pan & zoom engine
  const {
    canvasRef,
    elements,
    setElements,
    selectedElement,
    setSelectedElement,
    deleteElement,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    undo,
    redo,
    canUndo,
    canRedo,
    clearCanvas,
    exportAsPNG,
    exportAsSVG,
    exportAsPDF,
    getCanvasDataURL,
    addImageElement,
    addBatchElements,
    redraw,
    pan,
    setPan,
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    setZoomLevel,
    isSpacePressed,
    isPanning,
  } = useCanvas({
    roomId,
    user,
    socket,
    tool: activeTool,
    color,
    fillColor,
    brushSize,
    fontSize,
    hasEditAccess,
  });

  // 1. Fetch Board Metadata and Initial Elements from Database
  useEffect(() => {
    let isMounted = true;

    const loadWhiteboardData = async () => {
      try {
        setLoading(true);
        const [boardRes, elemRes] = await Promise.all([
          whiteboardService.getBoardByRoomId(roomId),
          whiteboardService.getBoardElements(roomId),
        ]);

        if (isMounted) {
          setBoard(boardRes.data);
          const userIsOwner =
            boardRes.data.isOwner ||
            boardRes.data.owner?._id === user?._id ||
            boardRes.data.owner === user?._id ||
            user?.role === 'Admin';
          setIsOwner(userIsOwner);
          setHasEditAccess(userIsOwner || Boolean(boardRes.data.canEdit));

          if (elemRes.data) {
            setElements(elemRes.data);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Failed to load whiteboard workspace'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (roomId) {
      loadWhiteboardData();
    }

    return () => {
      isMounted = false;
    };
  }, [roomId, setElements]);

  // 2. Set Canvas Resolution to Match Viewport
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (canvas && container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        redraw();
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [canvasRef, redraw]);

  // 3. Socket.IO Real-Time Room Listeners
  useEffect(() => {
    if (!socket || !roomId || !user) return;

    socket.emit('join-room', {
      roomId,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
    });

    socket.on('room-users-update', (users) => {
      setOnlineUsers(users || []);
    });

    socket.on('access-status', ({ hasEditAccess: granted, isOwner: ownerStatus }) => {
      setIsOwner(ownerStatus);
      setHasEditAccess(granted);
    });

    socket.on('access-status-update', ({ hasEditAccess: granted }) => {
      setHasEditAccess(granted);
      if (granted) {
        setAccessCelebration(true);
        setTimeout(() => setAccessCelebration(false), 5000);
      }
    });

    socket.on('access-request-received', ({ user: reqUser }) => {
      if (reqUser && reqUser._id !== user?._id) {
        setPendingRequests((prev) => {
          if (prev.some((u) => u._id === reqUser._id)) return prev;
          return [...prev, reqUser];
        });
      }
    });

    socket.on('access-granted-toast', ({ targetUserId, targetName }) => {
      setPendingRequests((prev) => prev.filter((u) => u._id !== targetUserId));
    });

    socket.on('cursor-update', ({ socketId, user: senderUser, x, y }) => {
      setRemoteCursors((prev) => ({
        ...prev,
        [socketId]: { x, y, user: senderUser },
      }));
    });

    socket.on('element-created', (newElem) => {
      setElements((prev) => {
        if (prev.some((el) => el.elementId === newElem.elementId)) return prev;
        return [...prev, newElem];
      });
    });

    socket.on('element-updated', (updatedElem) => {
      if (!updatedElem) return;
      setElements((prev) =>
        prev.map((el) => (el.elementId === updatedElem.elementId ? updatedElem : el))
      );
    });

    socket.on('element-deleted', (elementId) => {
      setElements((prev) => prev.filter((el) => el.elementId !== elementId));
    });

    socket.on('canvas-cleared', () => {
      setElements([]);
    });

    socket.on('draw-stream-update', ({ element: streamElem }) => {
      if (!streamElem || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      ctx.save();
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);
      drawElement(ctx, streamElem, false);
      ctx.restore();
    });

    socket.on('user-left', ({ socketId }) => {
      setRemoteCursors((prev) => {
        const copy = { ...prev };
        delete copy[socketId];
        return copy;
      });
    });

    return () => {
      socket.off('room-users-update');
      socket.off('access-status');
      socket.off('access-status-update');
      socket.off('access-request-received');
      socket.off('access-granted-toast');
      socket.off('cursor-update');
      socket.off('element-created');
      socket.off('element-updated');
      socket.off('element-deleted');
      socket.off('canvas-cleared');
      socket.off('draw-stream-update');
      socket.off('user-left');
    };
  }, [socket, roomId, user, setElements, canvasRef, pan, zoom]);

  // Keyboard shortcut listener (V, H, P, E, R, C, A, T, S, Ctrl+Z, Ctrl+Y, +, -)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        resetZoom();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElement) {
          e.preventDefault();
          deleteElement(selectedElement.elementId);
        }
      } else {
        switch (e.key.toLowerCase()) {
          case 'v':
            setActiveTool('select');
            break;
          case 'h':
            setActiveTool('hand');
            break;
          case 'p':
            setActiveTool('pencil');
            break;
          case 'e':
            setActiveTool('eraser');
            break;
          case 'r':
            setActiveTool('rectangle');
            break;
          case 'c':
            setActiveTool('circle');
            break;
          case 'a':
            setActiveTool('arrow');
            break;
          case 't':
            setActiveTool('text');
            break;
          case 's':
            setActiveTool('stickyNote');
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, zoomIn, zoomOut, resetZoom]);

  // Global Clipboard Paste Listener (Ctrl+V Image Paste onto Canvas)
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const src = event.target?.result;
              if (src) {
                const img = new Image();
                img.onload = () => {
                  const maxDim = 360;
                  let w = img.naturalWidth || 280;
                  let h = img.naturalHeight || 200;
                  if (w > maxDim || h > maxDim) {
                    const ratio = w / h;
                    if (w > h) {
                      w = maxDim;
                      h = Math.round(maxDim / ratio);
                    } else {
                      h = maxDim;
                      w = Math.round(maxDim * ratio);
                    }
                  }
                  addImageElement({ src, width: w, height: h });
                };
                img.src = src;
              }
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [addImageElement]);

  const handleExport = () => {
    const dataUrl = exportAsPNG(`${board?.title || 'whiteboard'}.png`, true);
    if (board?._id && dataUrl) {
      whiteboardService.saveBoardSnapshot(board._id, dataUrl).catch(() => {});
    }
  };

  const handleExitSession = () => {
    setShowExitModal(true);
  };

  const confirmExitSession = (downloadPng = false) => {
    const dataUrl = getCanvasDataURL();
    if (board?._id && dataUrl) {
      whiteboardService.saveBoardSnapshot(board._id, dataUrl).catch(() => {});
    }
    if (downloadPng) {
      exportAsPNG(`${board?.title || 'whiteboard'}.png`, true);
    }
    navigate('/dashboard');
  };

  const handleDeleteBoard = async () => {
    if (!board?._id) return;
    try {
      await whiteboardService.deleteBoard(board._id);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete whiteboard');
    }
  };

  // Admin access control callbacks
  const handleGrantAccess = (targetUser) => {
    if (!socket || !roomId || !targetUser) return;
    socket.emit('grant-edit-access', {
      roomId,
      targetUserId: targetUser._id,
      targetSocketId: targetUser.socketId,
    });
    setPendingRequests((prev) => prev.filter((u) => u._id !== targetUser._id));
  };

  const handleRevokeAccess = (targetUser) => {
    if (!socket || !roomId || !targetUser) return;
    socket.emit('revoke-edit-access', {
      roomId,
      targetUserId: targetUser._id,
      targetSocketId: targetUser.socketId,
    });
  };

  const handleRequestAccess = () => {
    if (!socket || !roomId) return;
    socket.emit('request-edit-access', { roomId });
    setAccessRequested(true);
    setTimeout(() => setAccessRequested(false), 8000);
  };

  // Determine pointer cursor style
  const getCursorStyle = () => {
    if (isPanning) return 'cursor-grabbing';
    if (isSpacePressed || activeTool === 'hand') return 'cursor-grab';
    if (activeTool === 'select') return 'cursor-default';
    if (activeTool === 'eraser') return 'cursor-pointer';
    return 'cursor-crosshair';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 mb-3"></div>
        <h5 className="font-bold text-slate-800 text-sm">Initializing Real-Time Workspace...</h5>
        <p className="text-slate-400 text-xs mt-1">Connecting to room: {roomId}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] px-4">
        <div className="max-w-md w-full rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
            <i className="bi bi-shield-x text-2xl"></i>
          </div>
          <h3 className="font-bold text-slate-900 text-base">Unable to open Whiteboard</h3>
          <p className="mt-1 text-xs text-slate-500 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden select-none flex flex-col">
      {/* Top Studio Header (Unified Full-Width Header) */}
      <header className="h-14 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-2.5 sm:px-4 flex items-center justify-between z-40 flex-shrink-0">
        {/* Left: Exit to Dashboard + Board Title & Token */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExitSession}
            title="Save & Return to Dashboard"
            className="flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-3 py-1.5 text-xs font-bold transition shadow-xs"
          >
            <i className="bi bi-arrow-left"></i>
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate max-w-[100px] xs:max-w-[160px] sm:max-w-[240px]">
              {board?.title || 'Untitled Whiteboard'}
            </span>
            <span
              onClick={() => {
                navigator.clipboard.writeText(roomId);
                alert('Room ID copied to clipboard!');
              }}
              title="Click to copy Room Token"
              className="hidden sm:inline-flex cursor-pointer rounded-md bg-brand-50 border border-brand-200/60 px-2 py-0.5 font-mono text-[10px] font-bold text-brand-700 hover:bg-brand-100 transition"
            >
              {roomId}
            </span>
          </div>
        </div>

        {/* Right: Theme Toggle + Flying Reactions + Online Users Stack + User Avatar */}
        <div className="flex items-center gap-2.5">
          {/* Canvas Dark/Light Mode Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? "Switch to Light Canvas" : "Switch to Dark Canvas"}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/90 bg-white hover:bg-slate-100 text-slate-700 transition shadow-2xs"
          >
            <i className={`bi ${isDarkMode ? 'bi-sun-fill text-amber-500' : 'bi-moon-stars-fill text-indigo-600'}`}></i>
          </button>

          {/* Flying Reactions Dock */}
          <FlyingReactions socket={socket} roomId={roomId} currentUser={user} />

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          <OnlineUsersList
            onlineUsers={onlineUsers}
            currentUser={user}
            isOwner={isOwner}
            onGrantAccess={handleGrantAccess}
            onRevokeAccess={handleRevokeAccess}
          />

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
            <img
              src={
                user?.avatar ||
                `https://api.dicebear.com/7.x/identicon/svg?seed=${user?.name}`
              }
              alt={user?.name}
              title={`${user?.name} (${user?.role})`}
              className="h-8 w-8 rounded-full object-cover ring-2 ring-brand-500/20"
            />
          </div>
        </div>
      </header>

      {/* Top Floating Whiteboard Toolbar (Centered with ZERO overlaps) */}
      <WhiteboardToolbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        color={color}
        setColor={setColor}
        fillColor={fillColor}
        setFillColor={setFillColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        clearCanvas={clearCanvas}
        onClearClick={() => setShowClearConfirm(true)}
        exportAsPNG={handleExport}
        exportAsSVG={exportAsSVG}
        exportAsPDF={exportAsPDF}
        onInviteClick={() => setShowShareModal(true)}
        onExitClick={handleExitSession}
        onAIClick={() => setAiModalOpen(true)}
        onImageUpload={addImageElement}
        onToggleChat={() => setChatOpen(!chatOpen)}
        chatOpen={chatOpen}
        selectedElement={selectedElement}
        deleteElement={deleteElement}
        hasEditAccess={hasEditAccess}
        onRequestAccess={handleRequestAccess}
      />

      {/* 1. Collaborator View-Only Floating Banner (When waiting for Admin Approval) */}
      {!hasEditAccess && !isOwner && (
        <div className="fixed top-[118px] sm:top-[124px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 rounded-2xl bg-amber-500/95 text-white px-3.5 sm:px-4 py-2 shadow-floating backdrop-blur-md animate-in slide-in-from-top-3 max-w-[95vw]">
          <i className="bi bi-shield-lock-fill text-base sm:text-lg"></i>
          <div className="text-left text-xs">
            <span className="font-extrabold">View-Only Mode:</span>{' '}
            <span className="hidden sm:inline">Waiting for Board Admin to grant edit access.</span>
            <span className="sm:hidden">Admin ची परवानगी आवश्यक आहे.</span>
          </div>
          <button
            onClick={handleRequestAccess}
            disabled={accessRequested}
            className={`ml-1.5 px-3 py-1 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1 shrink-0 ${
              accessRequested
                ? 'bg-amber-100 text-amber-900 opacity-90 cursor-default'
                : 'bg-white text-slate-900 hover:bg-amber-50 active:scale-95'
            }`}
          >
            <i className={`bi ${accessRequested ? 'bi-check2' : 'bi-bell-fill text-amber-500'}`}></i>
            <span>{accessRequested ? 'Requested 🔔' : 'Request Access'}</span>
          </button>
        </div>
      )}

      {/* 2. Admin Pending Collaborator Approval Banner (Real-time toast notification) */}
      {isOwner && pendingRequests.length > 0 && (
        <div className="fixed top-[118px] sm:top-[124px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 rounded-2xl bg-slate-900/95 text-white px-4 py-2 shadow-floating backdrop-blur-md border border-slate-700/80 animate-in slide-in-from-top-3 max-w-[95vw]">
          <div className="flex items-center gap-2 text-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>
              <strong className="text-emerald-400">{pendingRequests[0].name}</strong> joined in View-Only mode.
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleGrantAccess(pendingRequests[0])}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm active:scale-95 flex items-center gap-1"
            >
              <i className="bi bi-check-circle-fill"></i>
              <span>Allow Edit</span>
            </button>
            <button
              onClick={() =>
                setPendingRequests((prev) => prev.filter((r) => r._id !== pendingRequests[0]._id))
              }
              className="px-2 py-1 text-xs text-slate-400 hover:text-white transition"
              title="Dismiss"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 3. Collaborator Celebration Toast when Admin grants edit permission */}
      {accessCelebration && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2.5 shadow-2xl animate-in zoom-in-95 duration-300">
          <i className="bi bi-patch-check-fill text-xl text-white"></i>
          <div className="text-xs">
            <p className="font-extrabold text-sm">🎉 Edit Access Granted!</p>
            <p className="opacity-95 text-[11px]">Admin granted you edit permission. You can now draw and collaborate!</p>
          </div>
          <button
            onClick={() => setAccessCelebration(false)}
            className="ml-2 text-white/80 hover:text-white text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Bottom-Left Zoom & Infinite Canvas HUD (Miro / FigJam style) */}
      <div className="hidden sm:flex fixed bottom-6 left-6 z-30 items-center gap-1 rounded-2xl pro-glass-dock p-1 shadow-floating">
        <button
          onClick={() => zoomOut()}
          title="Zoom Out (-)"
          className="flex h-7 w-7 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition text-sm font-bold"
        >
          <i className="bi bi-dash-lg"></i>
        </button>

        {/* Zoom Percentage Pill */}
        <button
          onClick={() => resetZoom()}
          title="Click to Reset Zoom to 100%"
          className="px-2 py-0.5 text-xs font-bold font-mono text-slate-800 hover:bg-slate-100 rounded-lg transition"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          onClick={() => zoomIn()}
          title="Zoom In (+)"
          className="flex h-7 w-7 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition text-sm font-bold"
        >
          <i className="bi bi-plus-lg"></i>
        </button>

        <div className="h-4 w-px bg-slate-200 mx-0.5" />

        {/* Reset View Button */}
        <button
          onClick={() => resetZoom()}
          title="Reset View (Pan to Origin)"
          className="flex h-7 w-7 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition text-xs"
        >
          <i className="bi bi-aspect-ratio"></i>
        </button>

        {/* Toggle Minimap Button */}
        <button
          onClick={() => setShowMinimap(!showMinimap)}
          title={showMinimap ? "Hide Minimap" : "Show Minimap"}
          className={`flex h-7 w-7 items-center justify-center rounded-xl transition text-xs ${
            showMinimap ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-400 hover:bg-slate-100'
          }`}
        >
          <i className="bi bi-map"></i>
        </button>
      </div>

      {/* Floating Minimap Navigator (Bottom Right) */}
      {showMinimap && (
        <Minimap
          elements={elements}
          pan={pan}
          zoom={zoom}
          viewportWidth={containerRef.current?.clientWidth || 1000}
          viewportHeight={containerRef.current?.clientHeight || 700}
          onPanTo={(newPan) => setPan(newPan)}
        />
      )}

      {/* Main Interactive Canvas Area with Dynamic Pan & Zoom Dot Grid */}
      <div
        ref={containerRef}
        className={`flex-grow w-full relative touch-none overflow-hidden ${
          isDarkMode ? 'canvas-dot-grid-dark bg-[#121316]' : 'canvas-dot-grid'
        } ${getCursorStyle()}`}
        style={{
          backgroundColor: isDarkMode ? '#121316' : (board?.backgroundColor || '#fafbfc'),
          backgroundPosition: `${pan.x}px ${pan.y}px`,
          backgroundSize: `${Math.max(8, 24 * zoom)}px ${Math.max(8, 24 * zoom)}px`,
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block w-full h-full"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />

        {/* Live Collaborator Cursors Overlay (scaled & translated to exact world coordinates) */}
        <LiveCursors cursors={remoteCursors} pan={pan} zoom={zoom} />
      </div>

      {/* In-Board Live Chat Drawer */}
      <ChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        socket={socket}
        roomId={roomId}
        currentUser={user}
      />

      {/* AI Canvas Assistant Modal */}
      <AIAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onGenerate={(newElements) => addBatchElements(newElements)}
        currentViewportCenter={{
          x: containerRef.current ? Math.round((containerRef.current.clientWidth / 2 - pan.x) / zoom) : 300,
          y: containerRef.current ? Math.round((containerRef.current.clientHeight / 2 - pan.y) / zoom) : 200,
        }}
      />

      {/* Share / Invite Modal */}
      <ShareModal
        show={showShareModal}
        onClose={() => setShowShareModal(false)}
        roomId={roomId}
        boardTitle={board?.title}
      />

      {/* Pro-Level End / Exit Session Modal */}
      <ExitSessionModal
        show={showExitModal}
        onClose={() => setShowExitModal(false)}
        onConfirmExit={confirmExitSession}
        onDeleteBoard={handleDeleteBoard}
        boardTitle={board?.title}
        roomId={roomId}
        elementsCount={elements.length}
        onlineUsers={onlineUsers}
      />

      {/* Pro-Level Clear Canvas Confirm Modal */}
      <ConfirmModal
        show={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={() => {
          clearCanvas();
          setShowClearConfirm(false);
        }}
        title="Wipe Entire Whiteboard?"
        itemName={board?.title}
        message="This will immediately clear all drawn elements, shapes, text, and sticky notes for all active collaborators in real-time."
        confirmText="Clear Canvas"
        type="danger"
      />
    </div>
  );
};

export default WhiteboardPage;
