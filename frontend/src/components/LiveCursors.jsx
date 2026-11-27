import React from 'react';

const LiveCursors = ({ cursors = {}, pan = { x: 0, y: 0 }, zoom = 1 }) => {
  return (
    <>
      {Object.entries(cursors).map(([socketId, cursor]) => {
        if (!cursor || cursor.x === undefined || cursor.y === undefined) return null;

        const { x, y, user } = cursor;
        const color = user?.color || '#3b82f6';
        const name = user?.name || 'Collaborator';

        // Transform world coordinates to screen coordinates
        const screenX = x * zoom + pan.x;
        const screenY = y * zoom + pan.y;

        return (
          <div
            key={socketId}
            className="collaborator-cursor"
            style={{
              transform: `translate3d(${screenX}px, ${screenY}px, 0)`,
            }}
          >
            {/* SVG Mouse Pointer Arrow */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}
            >
              <path
                d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
                fill={color}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>

            {/* User label pill */}
            <span
              className="cursor-tag"
              style={{ backgroundColor: color }}
            >
              {name}
            </span>
          </div>
        );
      })}
    </>
  );
};

export default LiveCursors;
