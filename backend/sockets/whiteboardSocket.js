const Whiteboard = require('../models/Whiteboard');
const BoardElement = require('../models/BoardElement');
const BoardMember = require('../models/BoardMember');

// Predefined palette for collaborator cursor tags
const CURSOR_COLORS = [
  '#ef4444', // red
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
];

// Map of roomId -> Map of socketId -> user details
const activeRooms = new Map();
// Map of roomId -> Set of userIds who have edit access
const roomEditPermissions = new Map();

const initializeWhiteboardSocket = (io) => {
  io.on('connection', (socket) => {
    let currentRoom = null;
    let currentUser = null;

    // 1. Join Whiteboard Room
    socket.on('join-room', async ({ roomId, user }) => {
      currentRoom = roomId;

      // Determine owner / edit permission status
      let isOwner = false;
      let hasEditAccess = false;

      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          isOwner =
            (user?._id && board.owner && board.owner.toString() === user._id.toString()) ||
            user?.role === 'Admin';

          if (!roomEditPermissions.has(roomId)) {
            roomEditPermissions.set(roomId, new Set());
          }
          const approvedSet = roomEditPermissions.get(roomId);

          if (isOwner) {
            approvedSet.add(user?._id?.toString());
            hasEditAccess = true;
          } else {
            // Check in-memory approved set or DB BoardMember
            if (user?._id && approvedSet.has(user._id.toString())) {
              hasEditAccess = true;
            } else if (user?._id) {
              const member = await BoardMember.findOne({
                boardId: board._id,
                userId: user._id,
              });
              if (member && member.canEdit) {
                approvedSet.add(user._id.toString());
                hasEditAccess = true;
              }
            }
          }
        }
      } catch (err) {
        console.error('[Socket Join Room Auth Error]:', err.message);
      }

      currentUser = {
        socketId: socket.id,
        _id: user?._id || socket.id,
        name: user?.name || 'Anonymous Guest',
        email: user?.email || '',
        avatar: user?.avatar || '',
        role: isOwner ? 'Board Owner' : (user?.role || 'Collaborator'),
        isOwner,
        hasEditAccess,
        color:
          CURSOR_COLORS[
            Math.abs(
              (user?.name || socket.id)
                .split('')
                .reduce((acc, char) => acc + char.charCodeAt(0), 0)
            ) % CURSOR_COLORS.length
          ],
      };

      socket.join(`room_${roomId}`);

      if (!activeRooms.has(roomId)) {
        activeRooms.set(roomId, new Map());
      }
      const roomMap = activeRooms.get(roomId);
      roomMap.set(socket.id, currentUser);

      // Send online users list to everyone in this room
      const onlineUsersList = Array.from(roomMap.values());
      io.to(`room_${roomId}`).emit('room-users-update', onlineUsersList);

      // Notify this specific user of their initial permission status
      socket.emit('access-status', { hasEditAccess, isOwner });

      // If collaborator does not have edit access, inform the owner
      if (!hasEditAccess && !isOwner) {
        socket.to(`room_${roomId}`).emit('access-request-received', {
          user: currentUser,
          timestamp: new Date().toISOString(),
        });
      }

      // Notify others that a user joined
      socket.to(`room_${roomId}`).emit('user-joined', {
        user: currentUser,
        timestamp: new Date().toISOString(),
      });
    });

    // 1.1 In-Room Live Chat Broadcast
    socket.on('chat-message', ({ roomId, message }) => {
      if (!roomId || !message) return;
      const payload = {
        id: message.id || `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user: currentUser,
        text: message.text,
        timestamp: new Date().toISOString(),
      };
      io.to(`room_${roomId}`).emit('chat-message-received', payload);
    });

    // 1.2 Flying Emoji Reactions Broadcast
    socket.on('flying-reaction', ({ roomId, emoji, x, y, id }) => {
      if (!roomId || !emoji) return;
      socket.to(`room_${roomId}`).emit('flying-reaction-received', {
        id: id || `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        user: currentUser,
        emoji,
        x: typeof x === 'number' ? x : Math.floor(Math.random() * 24) + 38,
        y: typeof y === 'number' ? y : Math.floor(Math.random() * 15) + 40,
      });
    });

    // Helper to verify if user has active edit permission
    const hasPermissionToEdit = () => {
      if (!currentUser) return false;
      if (currentUser.isOwner || currentUser.role === 'Admin' || currentUser.hasEditAccess) return true;
      if (currentRoom && roomEditPermissions.get(currentRoom)?.has(currentUser._id?.toString())) {
        currentUser.hasEditAccess = true;
        return true;
      }
      return false;
    };

    // 1.3 Collaborator Requests Edit Access from Admin
    socket.on('request-edit-access', ({ roomId }) => {
      if (!roomId || !currentUser) return;
      socket.to(`room_${roomId}`).emit('access-request-received', {
        user: currentUser,
        timestamp: new Date().toISOString(),
      });
    });

    // 1.4 Admin Grants Edit Access to Collaborator
    socket.on('grant-edit-access', async ({ roomId, targetUserId, targetSocketId }) => {
      if (!roomId || !targetUserId || !currentUser) return;
      // Verification: Only owner or admin can approve edit access
      if (!currentUser.isOwner && currentUser.role !== 'Admin') return;

      if (!roomEditPermissions.has(roomId)) {
        roomEditPermissions.set(roomId, new Set());
      }
      roomEditPermissions.get(roomId).add(targetUserId.toString());

      // Persist in DB BoardMember
      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardMember.findOneAndUpdate(
            { boardId: board._id, userId: targetUserId },
            { canEdit: true },
            { upsert: true }
          );
        }
      } catch (err) {
        console.error('[Socket Grant Edit DB Error]:', err.message);
      }

      // Update in active room map and notify target user
      const roomMap = activeRooms.get(roomId);
      let grantedUserName = 'Collaborator';
      if (roomMap) {
        for (const [sId, u] of roomMap.entries()) {
          if (u._id?.toString() === targetUserId.toString()) {
            u.hasEditAccess = true;
            grantedUserName = u.name;
            io.to(sId).emit('access-status-update', { hasEditAccess: true });
          }
        }
        // Broadcast updated room users list to all
        io.to(`room_${roomId}`).emit('room-users-update', Array.from(roomMap.values()));
        // Toast notification to the room
        io.to(`room_${roomId}`).emit('access-granted-toast', {
          targetUserId,
          targetName: grantedUserName,
          grantedBy: currentUser.name,
        });
      }
    });

    // 1.5 Admin Revokes Edit Access
    socket.on('revoke-edit-access', async ({ roomId, targetUserId }) => {
      if (!roomId || !targetUserId || !currentUser) return;
      if (!currentUser.isOwner && currentUser.role !== 'Admin') return;

      if (roomEditPermissions.has(roomId)) {
        roomEditPermissions.get(roomId).delete(targetUserId.toString());
      }

      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardMember.findOneAndUpdate(
            { boardId: board._id, userId: targetUserId },
            { canEdit: false }
          );
        }
      } catch (err) {
        console.error('[Socket Revoke Edit DB Error]:', err.message);
      }

      const roomMap = activeRooms.get(roomId);
      if (roomMap) {
        for (const [sId, u] of roomMap.entries()) {
          if (u._id?.toString() === targetUserId.toString()) {
            u.hasEditAccess = false;
            io.to(sId).emit('access-status-update', { hasEditAccess: false });
          }
        }
        io.to(`room_${roomId}`).emit('room-users-update', Array.from(roomMap.values()));
      }
    });

    // 2. Real-time Cursor Tracking
    socket.on('cursor-move', ({ roomId, x, y }) => {
      if (!roomId || !currentUser) return;
      socket.to(`room_${roomId}`).emit('cursor-update', {
        socketId: socket.id,
        user: currentUser,
        x,
        y,
      });
    });

    // 3. Live freehand drawing in-progress stream (for low latency smooth line rendering)
    socket.on('draw-stream', ({ roomId, element }) => {
      if (!roomId || !hasPermissionToEdit()) return;
      socket.to(`room_${roomId}`).emit('draw-stream-update', {
        element,
        senderId: socket.id,
      });
    });

    // 4. Element Creation (Pencil stroke complete, Shape, Text, Sticky Note)
    socket.on('element-create', async ({ roomId, element }) => {
      if (!roomId || !element || !hasPermissionToEdit()) {
        if (!hasPermissionToEdit()) {
          socket.emit('access-denied', { message: 'Admin approval required to edit canvas.' });
        }
        return;
      }

      // Broadcast immediately to all other participants
      socket.to(`room_${roomId}`).emit('element-created', element);

      // Asynchronously persist to MongoDB
      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardElement.findOneAndUpdate(
            { boardId: board._id, elementId: element.elementId },
            {
              ...element,
              boardId: board._id,
              isDeleted: false,
              createdBy: currentUser?._id,
            },
            { upsert: true, new: true }
          );
        }
      } catch (err) {
        console.error('[Socket DB Error on element-create]:', err.message);
      }
    });

    // 5. Element Update (Movement, Resize, Text change, Color change)
    socket.on('element-update', async ({ roomId, element }) => {
      if (!roomId || !element || !hasPermissionToEdit()) return;

      socket.to(`room_${roomId}`).emit('element-updated', element);

      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardElement.findOneAndUpdate(
            { boardId: board._id, elementId: element.elementId },
            {
              ...element,
              boardId: board._id,
              updatedBy: currentUser?._id,
            },
            { new: true }
          );
        }
      } catch (err) {
        console.error('[Socket DB Error on element-update]:', err.message);
      }
    });

    // 6. Element Deletion (Eraser or Backspace/Delete key)
    socket.on('element-delete', async ({ roomId, elementId }) => {
      if (!roomId || !elementId || !hasPermissionToEdit()) return;

      socket.to(`room_${roomId}`).emit('element-deleted', elementId);

      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardElement.findOneAndUpdate(
            { boardId: board._id, elementId },
            { isDeleted: true }
          );
        }
      } catch (err) {
        console.error('[Socket DB Error on element-delete]:', err.message);
      }
    });

    // 7. Clear Whiteboard Canvas
    socket.on('canvas-clear', async ({ roomId }) => {
      if (!roomId || !hasPermissionToEdit()) return;

      socket.to(`room_${roomId}`).emit('canvas-cleared');

      try {
        const board = await Whiteboard.findOne({ roomId });
        if (board) {
          await BoardElement.updateMany(
            { boardId: board._id },
            { $set: { isDeleted: true } }
          );
        }
      } catch (err) {
        console.error('[Socket DB Error on canvas-clear]:', err.message);
      }
    });

    // 8. Handle Disconnection
    socket.on('disconnect', () => {
      if (currentRoom && activeRooms.has(currentRoom)) {
        const roomMap = activeRooms.get(currentRoom);
        roomMap.delete(socket.id);

        const updatedUsers = Array.from(roomMap.values());
        io.to(`room_${currentRoom}`).emit('room-users-update', updatedUsers);

        if (currentUser) {
          socket.to(`room_${currentRoom}`).emit('user-left', {
            socketId: socket.id,
            user: currentUser,
          });
        }

        if (roomMap.size === 0) {
          activeRooms.delete(currentRoom);
        }
      }
    });
  });
};

module.exports = initializeWhiteboardSocket;
