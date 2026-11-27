import React, { useRef, useEffect } from 'react';

const Minimap = ({
  elements = [],
  pan = { x: 0, y: 0 },
  zoom = 1,
  viewportWidth = 1000,
  viewportHeight = 700,
  onPanTo,
}) => {
  const canvasRef = useRef(null);
  const mapWidth = 180;
  const mapHeight = 120;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, mapWidth, mapHeight);

    // Compute bounding box of all elements on canvas
    let minX = -1000, minY = -1000, maxX = 2000, maxY = 1500;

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

    const padding = 400;
    const worldW = (maxX - minX) + padding * 2;
    const worldH = (maxY - minY) + padding * 2;

    const scale = Math.min(mapWidth / worldW, mapHeight / worldH);

    // Coordinate conversion from world space to minimap space
    const toMapX = (wx) => (wx - minX + padding) * scale;
    const toMapY = (wy) => (wy - minY + padding) * scale;

    // Draw elements thumbnail on minimap
    elements.forEach((elem) => {
      ctx.fillStyle = elem.strokeColor || '#94a3b8';
      if (elem.type === 'stickyNote') {
        ctx.fillStyle = elem.fillColor || '#fef08a';
      }

      if (elem.type === 'pencil' && elem.points && elem.points.length > 0) {
        ctx.beginPath();
        ctx.strokeStyle = elem.strokeColor || '#94a3b8';
        ctx.lineWidth = 1;
        elem.points.forEach(([px, py], i) => {
          const mx = toMapX(px);
          const my = toMapY(py);
          if (i === 0) ctx.moveTo(mx, my);
          else ctx.lineTo(mx, my);
        });
        ctx.stroke();
      } else {
        const mx = toMapX(elem.x || 0);
        const my = toMapY(elem.y || 0);
        const mw = Math.max(2, Math.abs(elem.width || 20) * scale);
        const mh = Math.max(2, Math.abs(elem.height || 20) * scale);
        ctx.fillRect(mx, my, mw, mh);
      }
    });

    // Draw visible Viewport camera frame
    const visibleWorldLeft = -pan.x / zoom;
    const visibleWorldTop = -pan.y / zoom;
    const visibleWorldWidth = viewportWidth / zoom;
    const visibleWorldHeight = viewportHeight / zoom;

    const vMapX = toMapX(visibleWorldLeft);
    const vMapY = toMapY(visibleWorldTop);
    const vMapW = visibleWorldWidth * scale;
    const vMapH = visibleWorldHeight * scale;

    // Viewport rectangle highlight
    ctx.strokeStyle = '#4f46e5';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(vMapX, vMapY, vMapW, vMapH);

    ctx.fillStyle = 'rgba(79, 70, 229, 0.15)';
    ctx.fillRect(vMapX, vMapY, vMapW, vMapH);
  }, [elements, pan, zoom, viewportWidth, viewportHeight]);

  const handleMinimapClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || !onPanTo) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Pan canvas center to clicked point on minimap
    const fracX = clickX / mapWidth;
    const fracY = clickY / mapHeight;

    // Rough center world offset
    const targetWorldX = fracX * 3000 - 1000;
    const targetWorldY = fracY * 2000 - 700;

    onPanTo({
      x: viewportWidth / 2 - targetWorldX * zoom,
      y: viewportHeight / 2 - targetWorldY * zoom,
    });
  };

  return (
    <div className="hidden md:flex fixed bottom-20 right-6 z-30 flex-col items-end gap-1.5 animate-in fade-in">
      <div className="flex items-center gap-1.5 rounded-2xl pro-glass-dock p-2 shadow-floating overflow-hidden">
        <canvas
          ref={canvasRef}
          width={mapWidth}
          height={mapHeight}
          onClick={handleMinimapClick}
          className="cursor-pointer rounded-xl bg-slate-50/80 border border-slate-200/60"
          title="Minimap Navigator — Click to pan"
        />
      </div>
      <span className="text-[10px] font-bold text-slate-400 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200/80 shadow-xs">
        Navigator ({elements.length} items)
      </span>
    </div>
  );
};

export default Minimap;
