import { useRef, useState, useEffect, useCallback } from 'react';
import { drawElement, isPointInElement } from '../utils/canvasRenderer';

export const useCanvas = ({
  roomId,
  user,
  socket,
  initialElements = [],
  tool = 'pencil',
  color = '#1e293b',
  fillColor = 'transparent',
  brushSize = 3,
  fontSize = 18,
  hasEditAccess = true,
}) => {
  const canvasRef = useRef(null);
  const [elements, setElements] = useState(initialElements);
  const [history, setHistory] = useState([initialElements]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Pan & Zoom Engine for Infinite Canvas
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const [selectedElement, setSelectedElement] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentElement, setCurrentElement] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Render all elements to canvas using world-to-screen coordinate transformation
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Translate and Scale to render World Coordinates on screen
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Draw all confirmed elements
    elements.forEach((elem) => {
      const isSelected = selectedElement && selectedElement.elementId === elem.elementId;
      drawElement(ctx, elem, isSelected);
    });

    // Draw current in-progress element
    if (currentElement) {
      drawElement(ctx, currentElement, false);
    }

    ctx.restore();
  }, [elements, currentElement, selectedElement, pan, zoom]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  // Push new state to history for Undo/Redo
  const pushToHistory = (newElements) => {
    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(newElements);
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);
  };

  const undo = () => {
    if (!hasEditAccess) return;
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevElements = history[prevIndex];
      setHistoryIndex(prevIndex);
      setElements(prevElements);
      setSelectedElement(null);
      socket?.emit('element-update', { roomId, element: null });
    }
  };

  const redo = () => {
    if (!hasEditAccess) return;
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextElements = history[nextIndex];
      setHistoryIndex(nextIndex);
      setElements(nextElements);
      setSelectedElement(null);
    }
  };

  // Convert screen coordinates to world coordinates
  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0, screenX: 0, screenY: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX ?? (e.touches && e.touches[0].clientX) ?? 0;
    const clientY = e.clientY ?? (e.touches && e.touches[0].clientY) ?? 0;
    const screenX = clientX - rect.left;
    const screenY = clientY - rect.top;

    // Transform screen position to world position: (screen - pan) / zoom
    const worldX = (screenX - pan.x) / zoom;
    const worldY = (screenY - pan.y) / zoom;

    return { x: worldX, y: worldY, screenX, screenY };
  };

  // Zoom In, Zoom Out, Reset Functions
  const zoomIn = (factor = 1.2) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const centerScreenX = canvas.width / 2;
    const centerScreenY = canvas.height / 2;
    const newZoom = Math.min(zoom * factor, 5.0);

    const centerWorldX = (centerScreenX - pan.x) / zoom;
    const centerWorldY = (centerScreenY - pan.y) / zoom;

    setPan({
      x: centerScreenX - centerWorldX * newZoom,
      y: centerScreenY - centerWorldY * newZoom,
    });
    setZoom(newZoom);
  };

  const zoomOut = (factor = 1.2) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const centerScreenX = canvas.width / 2;
    const centerScreenY = canvas.height / 2;
    const newZoom = Math.max(zoom / factor, 0.1);

    const centerWorldX = (centerScreenX - pan.x) / zoom;
    const centerWorldY = (centerScreenY - pan.y) / zoom;

    setPan({
      x: centerScreenX - centerWorldX * newZoom,
      y: centerScreenY - centerWorldY * newZoom,
    });
    setZoom(newZoom);
  };

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const setZoomLevel = (targetZoom) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const centerScreenX = canvas.width / 2;
    const centerScreenY = canvas.height / 2;
    const newZoom = Math.min(Math.max(targetZoom, 0.1), 5.0);

    const centerWorldX = (centerScreenX - pan.x) / zoom;
    const centerWorldY = (centerScreenY - pan.y) / zoom;

    setPan({
      x: centerScreenX - centerWorldX * newZoom,
      y: centerScreenY - centerWorldY * newZoom,
    });
    setZoom(newZoom);
  };

  // Mouse Wheel Zoom centered on cursor position (Miro & Figma standard)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const screenX = e.clientX - rect.left;
      const screenY = e.clientY - rect.top;

      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        // Trackpad pinch or ctrl+wheel zoom
        const zoomDelta = e.deltaY < 0 ? 1.08 : 0.92;
        const newZoom = Math.min(Math.max(zoom * zoomDelta, 0.1), 5.0);

        const worldX = (screenX - pan.x) / zoom;
        const worldY = (screenY - pan.y) / zoom;

        setZoom(newZoom);
        setPan({
          x: screenX - worldX * newZoom,
          y: screenY - worldY * newZoom,
        });
      } else {
        // Two-finger trackpad scroll or normal wheel: pans canvas
        setPan((prev) => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }));
      }
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [pan, zoom]);

  // Spacebar Hand Tool Navigation Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setIsSpacePressed(true);
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Pointer Down
  const handlePointerDown = (e) => {
    // If collaborator doesn't have edit access, only allow canvas panning
    if (!hasEditAccess) {
      if (e.button === 1 || isSpacePressed || tool === 'hand' || e.button === 0) {
        setIsPanning(true);
        setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
      return;
    }

    // Middle mouse button (button 1) or Spacebar held or Hand Tool active initiates Pan
    if (e.button === 1 || isSpacePressed || tool === 'hand') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    const { x, y } = getCanvasCoordinates(e);

    // Tool: SELECT
    if (tool === 'select') {
      const clickedElem = [...elements].reverse().find((el) => isPointInElement(x, y, el));
      if (clickedElem) {
        setSelectedElement(clickedElem);
        setDragOffset({ x: x - clickedElem.x, y: y - clickedElem.y });
        setIsDrawing(true);
      } else {
        setSelectedElement(null);
      }
      return;
    }

    // Tool: ERASER
    if (tool === 'eraser') {
      const hitElem = [...elements].reverse().find((el) => isPointInElement(x, y, el));
      if (hitElem) {
        deleteElement(hitElem.elementId);
      }
      setIsDrawing(true);
      return;
    }

    // Tool: TEXT
    if (tool === 'text') {
      const text = prompt('Enter your text:');
      if (text) {
        const newElem = {
          elementId: `text_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          type: 'text',
          x,
          y,
          text,
          fontSize,
          strokeColor: color,
        };
        const updated = [...elements, newElem];
        setElements(updated);
        pushToHistory(updated);
        socket?.emit('element-create', { roomId, element: newElem });
      }
      return;
    }

    // Tool: STICKY NOTE
    if (tool === 'stickyNote') {
      const noteText = prompt('Sticky Note text:') || 'New Idea';
      const stickyColors = ['#fef08a', '#fce7f3', '#d1fae5', '#e0f2fe', '#ffedd5', '#ede9fe'];
      const chosenFill = fillColor !== 'transparent' ? fillColor : stickyColors[Math.floor(Math.random() * stickyColors.length)];

      const newSticky = {
        elementId: `sticky_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type: 'stickyNote',
        x,
        y,
        width: 180,
        height: 180,
        text: noteText,
        fillColor: chosenFill,
        strokeColor: '#0f172a',
        fontSize: 18,
      };
      const updated = [...elements, newSticky];
      setElements(updated);
      pushToHistory(updated);
      socket?.emit('element-create', { roomId, element: newSticky });
      return;
    }

    // Drawing Shapes or Pencil
    setIsDrawing(true);
    const elementId = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const newElement = {
      elementId,
      type: tool,
      x,
      y,
      width: 0,
      height: 0,
      points: tool === 'pencil' ? [[x, y]] : [],
      strokeColor: color,
      fillColor: ['rectangle', 'circle'].includes(tool) ? fillColor : 'transparent',
      strokeWidth: brushSize,
      fontSize,
    };

    setCurrentElement(newElement);
  };

  // Pointer Move
  const handlePointerMove = (e) => {
    // If currently panning, translate canvas view
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    const { x, y } = getCanvasCoordinates(e);

    // Live cursor broadcast to room (in world coordinates so peers see exact position)
    socket?.emit('cursor-move', { roomId, x, y });

    if (!isDrawing) return;

    // Moving selected element
    if (tool === 'select' && selectedElement) {
      const newX = x - dragOffset.x;
      const newY = y - dragOffset.y;
      const dx = newX - selectedElement.x;
      const dy = newY - selectedElement.y;

      let updatedElem = { ...selectedElement, x: newX, y: newY };
      if (selectedElement.type === 'pencil' && selectedElement.points) {
        updatedElem.points = selectedElement.points.map(([px, py]) => [px + dx, py + dy]);
      }

      setSelectedElement(updatedElem);
      setElements((prev) =>
        prev.map((el) => (el.elementId === selectedElement.elementId ? updatedElem : el))
      );
      socket?.emit('element-update', { roomId, element: updatedElem });
      return;
    }

    // Drag Eraser
    if (tool === 'eraser') {
      const hitElem = [...elements].reverse().find((el) => isPointInElement(x, y, el));
      if (hitElem) {
        deleteElement(hitElem.elementId);
      }
      return;
    }

    // Pencil drawing
    if (tool === 'pencil' && currentElement) {
      const updatedPoints = [...currentElement.points, [x, y]];
      const updatedElem = { ...currentElement, points: updatedPoints };
      setCurrentElement(updatedElem);
      socket?.emit('draw-stream', { roomId, element: updatedElem });
      return;
    }

    // Shape drawing (rectangle, circle, arrow)
    if (currentElement) {
      const width = x - currentElement.x;
      const height = y - currentElement.y;
      const updatedElem = { ...currentElement, width, height };
      setCurrentElement(updatedElem);
    }
  };

  // Pointer Up
  const handlePointerUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (!isDrawing) return;
    setIsDrawing(false);

    if (tool === 'select') {
      if (selectedElement) {
        pushToHistory(elements);
      }
      return;
    }

    if (currentElement) {
      if (
        (currentElement.type !== 'pencil' &&
          Math.abs(currentElement.width) < 4 &&
          Math.abs(currentElement.height) < 4) ||
        (currentElement.type === 'pencil' && currentElement.points.length < 2)
      ) {
        setCurrentElement(null);
        return;
      }

      const updated = [...elements, currentElement];
      setElements(updated);
      pushToHistory(updated);

      socket?.emit('element-create', { roomId, element: currentElement });
      setCurrentElement(null);
    }
  };

  const deleteElement = (elementId) => {
    if (!hasEditAccess) return;
    const updated = elements.filter((el) => el.elementId !== elementId);
    setElements(updated);
    pushToHistory(updated);
    if (selectedElement?.elementId === elementId) {
      setSelectedElement(null);
    }
    socket?.emit('element-delete', { roomId, elementId });
  };

  const clearCanvas = () => {
    if (!hasEditAccess) return;
    setElements([]);
    setSelectedElement(null);
    pushToHistory([]);
    socket?.emit('canvas-clear', { roomId });
  };

  const getCanvasDataURL = () => {
    const canvas = canvasRef.current;
    if (!canvas || elements.length === 0) return null;

    // Calculate content bounding box to export all drawn elements in full resolution
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    elements.forEach((elem) => {
      if (elem.type === 'pencil' && elem.points) {
        elem.points.forEach(([px, py]) => {
          if (px < minX) minX = px;
          if (py < minY) minY = py;
          if (px > maxX) maxX = px;
          if (py > maxY) maxY = py;
        });
      } else {
        const ex = elem.x || 0;
        const ey = elem.y || 0;
        const ew = elem.width || 180;
        const eh = elem.height || 180;
        minX = Math.min(minX, ex, ex + ew);
        minY = Math.min(minY, ey, ey + eh);
        maxX = Math.max(maxX, ex, ex + ew);
        maxY = Math.max(maxY, ey, ey + eh);
      }
    });

    const padding = 60;
    const exportWidth = Math.max(800, maxX - minX + padding * 2);
    const exportHeight = Math.max(600, maxY - minY + padding * 2);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = exportWidth;
    exportCanvas.height = exportHeight;
    const expCtx = exportCanvas.getContext('2d');

    // Clean white background
    expCtx.fillStyle = '#ffffff';
    expCtx.fillRect(0, 0, exportWidth, exportHeight);

    // Offset elements to fit export canvas
    expCtx.save();
    expCtx.translate(-minX + padding, -minY + padding);
    elements.forEach((elem) => {
      drawElement(expCtx, elem, false);
    });
    expCtx.restore();

    return exportCanvas.toDataURL('image/png');
  };

  const exportAsPNG = (filename = 'whiteboard.png', shouldDownload = true) => {
    const dataUrl = getCanvasDataURL();
    if (!dataUrl) return null;

    if (shouldDownload) {
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    }
    return dataUrl;
  };

  const exportAsSVG = (filename = 'whiteboard.svg') => {
    if (elements.length === 0) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    elements.forEach((elem) => {
      if (elem.type === 'pencil' && elem.points) {
        elem.points.forEach(([px, py]) => {
          if (px < minX) minX = px;
          if (py < minY) minY = py;
          if (px > maxX) maxX = px;
          if (py > maxY) maxY = py;
        });
      } else {
        const ex = elem.x || 0;
        const ey = elem.y || 0;
        const ew = elem.width || 180;
        const eh = elem.height || 180;
        minX = Math.min(minX, ex, ex + ew);
        minY = Math.min(minY, ey, ey + eh);
        maxX = Math.max(maxX, ex, ex + ew);
        maxY = Math.max(maxY, ey, ey + eh);
      }
    });

    const padding = 50;
    const width = Math.max(800, maxX - minX + padding * 2);
    const height = Math.max(600, maxY - minY + padding * 2);
    const offsetX = -minX + padding;
    const offsetY = -minY + padding;

    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n`;
    svgContent += `  <rect width="100%" height="100%" fill="#ffffff" />\n`;
    svgContent += `  <g transform="translate(${offsetX}, ${offsetY})">\n`;

    elements.forEach((elem) => {
      const stroke = elem.strokeColor || '#1e293b';
      const fill = elem.fillColor && elem.fillColor !== 'transparent' ? elem.fillColor : 'none';
      const sw = elem.strokeWidth || 3;

      if (elem.type === 'pencil' && elem.points?.length > 1) {
        const d = elem.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
        svgContent += `    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />\n`;
      } else if (elem.type === 'rectangle') {
        svgContent += `    <rect x="${elem.x}" y="${elem.y}" width="${elem.width}" height="${elem.height}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" rx="4" />\n`;
      } else if (elem.type === 'circle') {
        const rx = Math.abs(elem.width) / 2;
        const ry = Math.abs(elem.height) / 2;
        const cx = elem.x + elem.width / 2;
        const cy = elem.y + elem.height / 2;
        svgContent += `    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />\n`;
      } else if (elem.type === 'arrow') {
        const toX = elem.x + elem.width;
        const toY = elem.y + elem.height;
        svgContent += `    <line x1="${elem.x}" y1="${elem.y}" x2="${toX}" y2="${toY}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />\n`;
      } else if (elem.type === 'stickyNote') {
        svgContent += `    <g>\n`;
        svgContent += `      <rect x="${elem.x}" y="${elem.y}" width="${elem.width}" height="${elem.height}" fill="${elem.fillColor || '#fef08a'}" rx="6" filter="drop-shadow(2px 3px 4px rgba(0,0,0,0.15))" />\n`;
        if (elem.text) {
          svgContent += `      <text x="${elem.x + 12}" y="${elem.y + 24}" font-family="sans-serif" font-size="${elem.fontSize || 16}" fill="${stroke}">${elem.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>\n`;
        }
        svgContent += `    </g>\n`;
      } else if (elem.type === 'text') {
        svgContent += `    <text x="${elem.x}" y="${elem.y + (elem.fontSize || 18)}" font-family="sans-serif" font-size="${elem.fontSize || 18}" fill="${stroke}">${(elem.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>\n`;
      } else if (elem.type === 'image' && elem.src) {
        svgContent += `    <image href="${elem.src}" x="${elem.x}" y="${elem.y}" width="${elem.width}" height="${elem.height}" />\n`;
      }
    });

    svgContent += `  </g>\n</svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportAsPDF = (filename = 'whiteboard-presentation.pdf') => {
    const pngUrl = getCanvasDataURL();
    if (!pngUrl) return;

    // Open a dedicated clean print window formatted for PDF export
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${filename}</title>
            <style>
              body { margin: 0; padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Inter, sans-serif; background: #fff; }
              img { max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
              .header { font-size: 14px; color: #64748b; margin-bottom: 12px; font-weight: bold; }
              @media print { body { padding: 0; } img { box-shadow: none; } }
            </style>
          </head>
          <body>
            <div class="header">CollabBoard Export • ${new Date().toLocaleDateString()}</div>
            <img src="${pngUrl}" alt="Whiteboard" onload="window.print();" />
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const addImageElement = useCallback(({ src, width = 280, height = 200, x, y }) => {
    if (!hasEditAccess) return;
    const canvas = canvasRef.current;
    const viewCenterX = canvas ? (canvas.width / 2 - pan.x) / zoom : 200;
    const viewCenterY = canvas ? (canvas.height / 2 - pan.y) / zoom : 200;

    const imgElement = {
      elementId: `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      type: 'image',
      src,
      x: typeof x === 'number' ? x : Math.round(viewCenterX - width / 2),
      y: typeof y === 'number' ? y : Math.round(viewCenterY - height / 2),
      width,
      height,
      strokeColor: '#6366f1',
      fillColor: 'transparent',
      strokeWidth: 2,
    };

    setElements((prev) => {
      const updated = [...prev, imgElement];
      pushToHistory(updated);
      return updated;
    });
    setSelectedElement(imgElement);
    socket?.emit('element-create', { roomId, element: imgElement });
  }, [canvasRef, pan, zoom, pushToHistory, roomId, socket]);

  const addBatchElements = useCallback((newElems) => {
    if (!hasEditAccess || !newElems || newElems.length === 0) return;
    setElements((prev) => {
      const updated = [...prev, ...newElems];
      pushToHistory(updated);
      return updated;
    });
    newElems.forEach((el) => {
      socket?.emit('element-create', { roomId, element: el });
    });
  }, [pushToHistory, roomId, socket]);

  return {
    canvasRef,
    elements,
    setElements,
    selectedElement,
    setSelectedElement,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    undo,
    redo,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    deleteElement,
    clearCanvas,
    exportAsPNG,
    getCanvasDataURL,
    exportAsSVG,
    exportAsPDF,
    addImageElement,
    addBatchElements,
    redraw,
    // Infinite Canvas Pan & Zoom API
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
  };
};
