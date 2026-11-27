// Pure canvas renderer for real-time collaborative whiteboard elements

// Global image cache for 60fps canvas performance
const imageCache = new Map();

export const drawElement = (ctx, elem, isSelected = false) => {
  ctx.save();
  ctx.strokeStyle = elem.strokeColor || '#1e293b';
  ctx.fillStyle = elem.fillColor || 'transparent';
  ctx.lineWidth = elem.strokeWidth || 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (elem.type) {
    case 'image': {
      const { x, y, width, height, src } = elem;
      if (src) {
        let img = imageCache.get(src);
        if (!img) {
          img = new Image();
          img.src = src;
          imageCache.set(src, img);
        }

        if (img.complete && img.naturalWidth !== 0) {
          ctx.drawImage(img, x, y, width, height);
        } else {
          // Draw subtle rounded placeholder while loading
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          ctx.fillRect(x, y, width, height);
          ctx.strokeRect(x, y, width, height);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '12px Inter, sans-serif';
          ctx.fillText('Loading image...', x + 10, y + 20);
        }
      }
      break;
    }

    case 'pencil': {
      if (elem.points && elem.points.length > 0) {
        ctx.beginPath();
        ctx.moveTo(elem.points[0][0], elem.points[0][1]);
        for (let i = 1; i < elem.points.length; i++) {
          const xc = (elem.points[i - 1][0] + elem.points[i][0]) / 2;
          const yc = (elem.points[i - 1][1] + elem.points[i][1]) / 2;
          ctx.quadraticCurveTo(elem.points[i - 1][0], elem.points[i - 1][1], xc, yc);
        }
        ctx.stroke();
      }
      break;
    }

    case 'rectangle': {
      ctx.beginPath();
      ctx.rect(elem.x, elem.y, elem.width, elem.height);
      if (elem.fillColor && elem.fillColor !== 'transparent') {
        ctx.fill();
      }
      ctx.stroke();
      break;
    }

    case 'circle': {
      ctx.beginPath();
      const radiusX = Math.abs(elem.width) / 2;
      const radiusY = Math.abs(elem.height) / 2;
      const centerX = elem.x + elem.width / 2;
      const centerY = elem.y + elem.height / 2;
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
      if (elem.fillColor && elem.fillColor !== 'transparent') {
        ctx.fill();
      }
      ctx.stroke();
      break;
    }

    case 'arrow': {
      const fromX = elem.x;
      const fromY = elem.y;
      const toX = elem.x + elem.width;
      const toY = elem.y + elem.height;
      const headlen = Math.max(12, (elem.strokeWidth || 3) * 3);
      const angle = Math.atan2(toY - fromY, toX - fromX);

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      // Draw arrowhead
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(
        toX - headlen * Math.cos(angle - Math.PI / 6),
        toY - headlen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        toX - headlen * Math.cos(angle + Math.PI / 6),
        toY - headlen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fillStyle = elem.strokeColor;
      ctx.fill();
      break;
    }

    case 'stickyNote': {
      const { x, y, width, height, text } = elem;
      const fold = 18;

      // Drop shadow for sticky note
      ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 4;

      // Note background shape with folded bottom right corner
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y);
      ctx.lineTo(x + width, y + height - fold);
      ctx.lineTo(x + width - fold, y + height);
      ctx.lineTo(x, y + height);
      ctx.closePath();
      ctx.fillStyle = elem.fillColor || '#fef08a'; // yellow default
      ctx.fill();

      // Reset shadow for folded ear
      ctx.shadowColor = 'transparent';

      // Corner fold triangle
      ctx.beginPath();
      ctx.moveTo(x + width - fold, y + height);
      ctx.lineTo(x + width - fold, y + height - fold);
      ctx.lineTo(x + width, y + height - fold);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fill();

      // Border outline
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Note text rendering
      if (text) {
        ctx.fillStyle = elem.strokeColor || '#1e293b';
        ctx.font = `${elem.fontSize || 16}px 'Caveat', cursive, sans-serif`;
        ctx.textBaseline = 'top';
        wrapText(ctx, text, x + 12, y + 14, width - 24, (elem.fontSize || 16) * 1.3);
      }
      break;
    }

    case 'text': {
      ctx.font = `${elem.fontSize || 18}px ${elem.fontFamily || 'Inter, sans-serif'}`;
      ctx.fillStyle = elem.strokeColor || '#1e293b';
      ctx.textBaseline = 'top';
      ctx.fillText(elem.text || '', elem.x, elem.y);
      break;
    }

    default:
      break;
  }

  // Draw selection bounding outline and anchor handles if element is selected
  if (isSelected) {
    const bounds = getElementBounds(elem);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(bounds.minX - 6, bounds.minY - 6, bounds.maxX - bounds.minX + 12, bounds.maxY - bounds.minY + 12);
    ctx.setLineDash([]);

    // Draw 4 corner control handles
    const handleSize = 7;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#4338ca';
    ctx.lineWidth = 2;

    const corners = [
      [bounds.minX - 6, bounds.minY - 6],
      [bounds.maxX + 6, bounds.minY - 6],
      [bounds.minX - 6, bounds.maxY + 6],
      [bounds.maxX + 6, bounds.maxY + 6],
    ];

    corners.forEach(([cx, cy]) => {
      ctx.fillRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
      ctx.strokeRect(cx - handleSize / 2, cy - handleSize / 2, handleSize, handleSize);
    });
  }

  ctx.restore();
};

// Word wrap helper for canvas
const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
  const lines = text.split('\n');
  let currentY = y;

  for (let l = 0; l < lines.length; l++) {
    const words = lines[l].split(' ');
    let line = '';

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
};

// Get precise bounding coordinates for any element type
export const getElementBounds = (elem) => {
  if (elem.type === 'pencil') {
    if (!elem.points || elem.points.length === 0) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    elem.points.forEach(([px, py]) => {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    });

    return { minX, minY, maxX, maxY };
  }

  if (elem.type === 'arrow' || elem.type === 'rectangle' || elem.type === 'circle' || elem.type === 'stickyNote' || elem.type === 'image') {
    const minX = Math.min(elem.x, elem.x + elem.width);
    const maxX = Math.max(elem.x, elem.x + elem.width);
    const minY = Math.min(elem.y, elem.y + elem.height);
    const maxY = Math.max(elem.y, elem.y + elem.height);
    return { minX, minY, maxX, maxY };
  }

  if (elem.type === 'text') {
    const approxWidth = (elem.text ? elem.text.length : 1) * ((elem.fontSize || 18) * 0.6);
    const approxHeight = (elem.fontSize || 18) * 1.3;
    return {
      minX: elem.x,
      minY: elem.y,
      maxX: elem.x + approxWidth,
      maxY: elem.y + approxHeight,
    };
  }

  return { minX: elem.x, minY: elem.y, maxX: elem.x + (elem.width || 0), maxY: elem.y + (elem.height || 0) };
};

// Distance from point (px, py) to line segment (x1, y1) -> (x2, y2)
const distToSegment = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
};

// Hit test to see if click or eraser intersects element
export const isPointInElement = (x, y, elem) => {
  const bounds = getElementBounds(elem);
  const padding = 16;

  // Broad phase bounding box check
  if (
    x < bounds.minX - padding ||
    x > bounds.maxX + padding ||
    y < bounds.minY - padding ||
    y > bounds.maxY + padding
  ) {
    return false;
  }

  if (elem.type === 'pencil') {
    if (!elem.points || elem.points.length === 0) return false;
    if (elem.points.length === 1) {
      return Math.hypot(elem.points[0][0] - x, elem.points[0][1] - y) <= (elem.strokeWidth || 3) + 14;
    }

    // Check distance to any line segment in the pencil path
    const tolerance = Math.max(14, (elem.strokeWidth || 3) + 10);
    for (let i = 1; i < elem.points.length; i++) {
      const p1 = elem.points[i - 1];
      const p2 = elem.points[i];
      if (distToSegment(x, y, p1[0], p1[1], p2[0], p2[1]) <= tolerance) {
        return true;
      }
    }
    return false;
  }

  return true;
};
