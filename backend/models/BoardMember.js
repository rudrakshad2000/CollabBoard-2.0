const mongoose = require('mongoose');

const boardMemberSchema = new mongoose.Schema(
  {
    boardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Whiteboard',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['Board Owner', 'Collaborator', 'Admin'],
      default: 'Collaborator',
    },
    canEdit: {
      type: Boolean,
      default: false,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique membership per board and user
boardMemberSchema.index({ boardId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('BoardMember', boardMemberSchema);
