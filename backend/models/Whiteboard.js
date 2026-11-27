const mongoose = require('mongoose');

const whiteboardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a whiteboard title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      default: 'Untitled Whiteboard',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    backgroundColor: {
      type: String,
      default: '#ffffff',
    },
    snapshot: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Whiteboard', whiteboardSchema);
