import React, { useRef, useState } from 'react';

const WhiteboardToolbar = ({
  activeTool,
  setActiveTool,
  color,
  setColor,
  fillColor,
  setFillColor,
  brushSize,
  setBrushSize,
  undo,
  redo,
  canUndo,
  canRedo,
  clearCanvas,
  onClearClick,
  exportAsPNG,
  exportAsSVG,
  exportAsPDF,
  onInviteClick,
  onExitClick,
  onAIClick,
  onImageUpload,
  selectedElement,
  deleteElement,
  onToggleChat,
  chatOpen,
  hasEditAccess = true,
  onRequestAccess,
}) => {
  const fileInputRef = useRef(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  // Curated Designer Color Palette
  const PALETTE = [
    '#0f172a', // Obsidian
    '#4338ca', // Deep Indigo
    '#2563eb', // Electric Blue
    '#0d9488', // Teal
    '#059669', // Emerald
    '#d97706', // Amber
    '#ea580c', // Coral
    '#e11d48', // Crimson Rose
    '#7c3aed', // Radiant Violet
  ];

  // Soft Pastel Sticky Note Palettes
  const STICKY_COLORS = [
    '#fef08a', // Canary Yellow
    '#fce7f3', // Blush Rose
    '#d1fae5', // Mint Breeze
    '#e0f2fe', // Soft Azure
    '#ffedd5', // Peach Sunrise
    '#ede9fe', // Lavender Mist
  ];

  const tools = [
    { id: 'select', label: 'Select Tool (V)', icon: 'bi-cursor-fill' },
    { id: 'hand', label: 'Hand Tool / Pan (H or Spacebar)', icon: 'bi-hand-index-thumb' },
    { id: 'pencil', label: 'Pencil Tool (P)', icon: 'bi-pencil-fill' },
    { id: 'eraser', label: 'Eraser Tool (E)', icon: 'bi-eraser-fill' },
    { id: 'divider-1' },
    { id: 'rectangle', label: 'Rectangle (R)', icon: 'bi-square' },
    { id: 'circle', label: 'Circle (C)', icon: 'bi-circle' },
    { id: 'arrow', label: 'Arrow (A)', icon: 'bi-arrow-up-right' },
    { id: 'text', label: 'Text Box (T)', icon: 'bi-type' },
    { id: 'stickyNote', label: 'Sticky Note (S)', icon: 'bi-sticky-fill text-amber-500' },
  ];

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (file && onImageUpload) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result;
        if (src) {
          const img = new Image();
          img.onload = () => {
            // Keep aspect ratio up to max 360px
            const maxDimension = 360;
            let width = img.naturalWidth || 280;
            let height = img.naturalHeight || 200;
            if (width > maxDimension || height > maxDimension) {
              const ratio = width / height;
              if (width > height) {
                width = maxDimension;
                height = Math.round(maxDimension / ratio);
              } else {
                height = maxDimension;
                width = Math.round(maxDimension * ratio);
              }
            }
            onImageUpload({ src, width, height });
          };
          img.src = src;
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  return (
    <>
      {/* Hidden file input for Image Upload */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleImageFile}
        className="hidden"
      />

      {/* Top Floating Pro Dock */}
      <div className="fixed top-[60px] sm:top-[68px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 sm:gap-1.5 rounded-2xl pro-glass-dock px-2 sm:px-3 py-1.5 sm:py-2 max-w-[96vw] overflow-x-auto shadow-floating no-scrollbar touch-pan-x">
        {!hasEditAccess && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 text-xs font-bold mr-1 flex-shrink-0 animate-pulse">
            <i className="bi bi-lock-fill text-amber-600"></i>
            <span className="hidden xs:inline">View-Only</span>
          </div>
        )}

        {tools.map((item, idx) => {
          if (item.id.startsWith('divider')) {
            return (
              <div
                key={idx}
                className="h-6 w-px bg-slate-200/80 mx-1 flex-shrink-0"
              />
            );
          }

          const isActive = activeTool === item.id;
          const isDrawingTool = item.id !== 'hand';
          const isDisabled = !hasEditAccess && isDrawingTool;

          return (
            <button
              key={item.id}
              onClick={() => {
                if (isDisabled) {
                  onRequestAccess && onRequestAccess();
                  return;
                }
                setActiveTool(item.id);
              }}
              disabled={isDisabled}
              title={isDisabled ? '🔒 Admin approval required to edit' : item.label}
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition-all duration-150 flex-shrink-0 ${
                isDisabled
                  ? 'text-slate-300 opacity-40 cursor-not-allowed hover:bg-transparent'
                  : isActive
                  ? 'bg-gradient-to-tr from-brand-600 to-indigo-600 text-white shadow-md shadow-brand-500/30 scale-105'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <i className={`bi ${item.icon}`}></i>
            </button>
          );
        })}

        {/* Image Upload Button */}
        <button
          onClick={() => {
            if (!hasEditAccess) {
              onRequestAccess && onRequestAccess();
              return;
            }
            fileInputRef.current?.click();
          }}
          disabled={!hasEditAccess}
          title={!hasEditAccess ? '🔒 Admin approval required' : 'Upload / Insert Image (PNG/JPG)'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition flex-shrink-0 ${
            !hasEditAccess
              ? 'text-slate-300 opacity-40 cursor-not-allowed'
              : 'text-slate-600 hover:bg-slate-100/80 hover:text-brand-600'
          }`}
        >
          <i className="bi bi-image"></i>
        </button>

        {/* AI Canvas Assistant Button */}
        <button
          onClick={() => {
            if (!hasEditAccess) {
              onRequestAccess && onRequestAccess();
              return;
            }
            onAIClick && onAIClick();
          }}
          disabled={!hasEditAccess}
          title={!hasEditAccess ? '🔒 Admin approval required' : 'AI Canvas Assistant (Mindmaps & Sticky Notes)'}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition flex-shrink-0 ${
            !hasEditAccess
              ? 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-brand-600 text-white shadow-md shadow-purple-500/25 hover:shadow-lg'
          }`}
        >
          <i className="bi bi-stars"></i>
          <span className="hidden sm:inline">AI Studio</span>
        </button>

        <div className="h-6 w-px bg-slate-200/80 mx-1 flex-shrink-0" />

        {/* Undo Button */}
        <button
          onClick={undo}
          disabled={!hasEditAccess || !canUndo}
          title={!hasEditAccess ? '🔒 View-Only' : 'Undo (Ctrl+Z)'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition ${
            hasEditAccess && canUndo
              ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              : 'text-slate-300 cursor-not-allowed'
          }`}
        >
          <i className="bi bi-arrow-counterclockwise"></i>
        </button>

        {/* Redo Button */}
        <button
          onClick={redo}
          disabled={!hasEditAccess || !canRedo}
          title={!hasEditAccess ? '🔒 View-Only' : 'Redo (Ctrl+Y)'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition ${
            hasEditAccess && canRedo
              ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              : 'text-slate-300 cursor-not-allowed'
          }`}
        >
          <i className="bi bi-arrow-clockwise"></i>
        </button>

        {/* Delete Selected Element */}
        {hasEditAccess && selectedElement && (
          <button
            onClick={() => deleteElement(selectedElement.elementId)}
            title="Delete Selected Item (Delete key)"
            className="flex h-9 px-2.5 items-center gap-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition animate-in fade-in"
          >
            <i className="bi bi-trash3-fill"></i>
            <span>Delete</span>
          </button>
        )}

        {/* Clear All Canvas */}
        <button
          onClick={() => {
            if (!hasEditAccess) {
              onRequestAccess && onRequestAccess();
              return;
            }
            onClearClick ? onClearClick() : clearCanvas();
          }}
          disabled={!hasEditAccess}
          title={!hasEditAccess ? '🔒 Admin approval required' : 'Clear Entire Whiteboard'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition ${
            !hasEditAccess
              ? 'text-slate-300 opacity-40 cursor-not-allowed'
              : 'text-rose-500 hover:bg-rose-50 hover:text-rose-600'
          }`}
        >
          <i className="bi bi-trash3"></i>
        </button>

        <div className="h-6 w-px bg-slate-200/80 mx-1 flex-shrink-0" />

        {/* Multi-Format Export Dropdown */}
        <div className="relative">
          <button
            onClick={() => setExportMenuOpen(!exportMenuOpen)}
            title="Export Board (PNG, SVG, PDF)"
            className="flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition border border-emerald-200/80"
          >
            <i className="bi bi-download"></i>
            <span className="hidden sm:inline">Export</span>
            <i className="bi bi-chevron-down text-[10px]"></i>
          </button>

          {exportMenuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setExportMenuOpen(false)} />
              <div className="absolute right-0 top-11 z-40 w-48 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2">
                <button
                  onClick={() => {
                    exportAsPNG();
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition text-left"
                >
                  <i className="bi bi-file-earmark-image text-emerald-600 text-sm"></i>
                  <span>Export as PNG</span>
                </button>
                <button
                  onClick={() => {
                    exportAsSVG && exportAsSVG();
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition text-left"
                >
                  <i className="bi bi-file-earmark-code text-indigo-600 text-sm"></i>
                  <span>Export as SVG</span>
                </button>
                <button
                  onClick={() => {
                    exportAsPDF && exportAsPDF();
                    setExportMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition text-left"
                >
                  <i className="bi bi-file-earmark-pdf text-rose-600 text-sm"></i>
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Share Button with Gradient Glow */}
        <button
          onClick={onInviteClick}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-accent-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-brand-500/20 hover:shadow-glow transition ml-1 flex-shrink-0"
        >
          <i className="bi bi-person-plus-fill"></i>
          <span className="hidden sm:inline">Share</span>
        </button>

        {/* Live Chat Drawer Toggle */}
        <button
          onClick={onToggleChat}
          title="Toggle In-Board Live Chat"
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ml-0.5 flex-shrink-0 border ${
            chatOpen
              ? 'bg-brand-50 text-brand-700 border-brand-300 ring-2 ring-brand-500/20'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80'
          }`}
        >
          <i className="bi bi-chat-text-fill text-indigo-600"></i>
          <span className="hidden sm:inline">Chat</span>
        </button>

        {/* End / Exit Session Button */}
        <button
          onClick={onExitClick}
          title="Save & End Session (Return to Dashboard)"
          className="flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 px-3 py-1.5 text-xs font-bold transition ml-1 flex-shrink-0 border border-slate-200/80"
        >
          <i className="bi bi-box-arrow-right text-rose-500"></i>
          <span className="hidden sm:inline">End Session</span>
        </button>
      </div>

      {/* Bottom Floating Designer Properties Dock */}
      {hasEditAccess && (
        <div className="fixed bottom-2.5 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 sm:gap-3 rounded-2xl pro-glass-dock px-2.5 sm:px-4 py-1.5 sm:py-2.5 max-w-[96vw] overflow-x-auto shadow-floating no-scrollbar touch-pan-x">
          {/* Stroke Color Palette */}
          <div className="flex items-center gap-1.5">
            {PALETTE.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                title={c}
                style={{ backgroundColor: c }}
                className={`h-5 w-5 rounded-full transition-transform duration-150 ring-offset-2 ${
                  color === c ? 'scale-125 ring-2 ring-brand-600' : 'hover:scale-110'
                }`}
              />
            ))}
            {/* Custom Hex Color */}
            <label className="relative cursor-pointer flex items-center justify-center h-5 w-5 rounded-full border border-slate-300 overflow-hidden hover:scale-110 transition ml-0.5">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="absolute -top-4 -left-4 w-12 h-12 cursor-pointer opacity-0"
                title="Custom Hex Color"
              />
              <span
                className="h-full w-full"
                style={{ backgroundColor: color }}
              />
            </label>
          </div>

          {/* Fill Palette (When drawing Shapes or Sticky Notes) */}
          {['rectangle', 'circle', 'stickyNote'].includes(activeTool) && (
            <>
              <div className="h-5 w-px bg-slate-200" />
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Fill:
                </span>
                {STICKY_COLORS.map((fc) => (
                  <button
                    key={fc}
                    onClick={() => setFillColor(fc)}
                    title={`Fill: ${fc}`}
                    style={{ backgroundColor: fc }}
                    className={`h-5 w-5 rounded-md border border-slate-300/80 transition-transform ${
                      fillColor === fc ? 'scale-125 ring-2 ring-brand-600' : 'hover:scale-110'
                    }`}
                  />
                ))}
                <button
                  onClick={() => setFillColor('transparent')}
                  title="Transparent Fill"
                  className={`px-2 py-0.5 text-[10px] font-bold rounded-md border border-slate-300 transition ${
                    fillColor === 'transparent'
                      ? 'bg-brand-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  None
                </button>
              </div>
            </>
          )}

          <div className="h-5 w-px bg-slate-200" />

          {/* Stroke Width Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Stroke:
            </span>
            {[2, 4, 8, 14].map((size) => (
              <button
                key={size}
                onClick={() => setBrushSize(size)}
                className={`h-6 w-6 rounded-lg text-[11px] font-bold transition flex items-center justify-center ${
                  brushSize === size
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default WhiteboardToolbar;
