const mongoose = require('mongoose');

const boardElementSchema = new mongoose.Schema(
  {
    boardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Whiteboard',
      required: true,
      index: true,
    },
    elementId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['pencil', 'rectangle', 'circle', 'arrow', 'text', 'stickyNote', 'image'],
      required: true,
    },
    src: {
      type: String, // Base64 dataURL or image URL
      default: '',
    },
    points: {
      type: [[Number]], // Array of [x, y] coordinates for freehand pencil
      default: [],
    },
    x: {
      type: Number,
      default: 0,
    },
    y: {
      type: Number,
      default: 0,
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    strokeColor: {
      type: String,
      default: '#1e293b',
    },
    fillColor: {
      type: String,
      default: 'transparent',
    },
    strokeWidth: {
      type: Number,
      default: 3,
    },
    text: {
      type: String,
      default: '',
    },
    fontSize: {
      type: Number,
      default: 16,
    },
    fontFamily: {
      type: String,
      default: 'Arial, sans-serif',
    },
    zIndex: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for querying active elements of a board rapidly
boardElementSchema.index({ boardId: 1, isDeleted: 1 });
boardElementSchema.index({ boardId: 1, elementId: 1 }, { unique: true });

module.exports = mongoose.model('BoardElement', boardElementSchema);
