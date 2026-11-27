const crypto = require('crypto');
const Whiteboard = require('../models/Whiteboard');
const BoardMember = require('../models/BoardMember');
const BoardElement = require('../models/BoardElement');

// Helper to generate readable high-entropy unique room IDs
const generateRoomId = () => {
  return `${crypto.randomBytes(4).toString('hex')}-${crypto.randomBytes(4).toString('hex')}`;
};

// @desc    Create a new whiteboard
// @route   POST /api/whiteboards
// @access  Private
const createWhiteboard = async (req, res, next) => {
  try {
    const { title, description, backgroundColor, isPublic } = req.body;

    const roomId = generateRoomId();

    const whiteboard = await Whiteboard.create({
      title: title || 'Untitled Board',
      description: description || '',
      backgroundColor: backgroundColor || '#ffffff',
      isPublic: isPublic !== undefined ? isPublic : true,
      roomId,
      owner: req.user._id,
    });

    // Automatically add creator as Board Owner with edit permissions
    await BoardMember.create({
      boardId: whiteboard._id,
      userId: req.user._id,
      role: 'Board Owner',
      canEdit: true,
    });

    res.status(201).json({
      success: true,
      data: whiteboard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all whiteboards accessible to current user
// @route   GET /api/whiteboards
// @access  Private
const getMyWhiteboards = async (req, res, next) => {
  try {
    // Whiteboards where user is owner or member
    const memberships = await BoardMember.find({ userId: req.user._id }).select('boardId role');
    const boardIds = memberships.map((m) => m.boardId);

    const whiteboards = await Whiteboard.find({
      $or: [{ owner: req.user._id }, { _id: { $in: boardIds } }],
    })
      .populate('owner', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: whiteboards.length,
      data: whiteboards,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get whiteboard details by roomId or ID
// @route   GET /api/whiteboards/room/:roomId
// @access  Private
const getWhiteboardByRoomId = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const whiteboard = await Whiteboard.findOne({ roomId }).populate(
      'owner',
      'name email avatar'
    );

    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found with this room identifier',
      });
    }

    // Check if user is already a member; if not, add as collaborator
    let member = await BoardMember.findOne({
      boardId: whiteboard._id,
      userId: req.user._id,
    });

    const isOwner =
      whiteboard.owner._id.toString() === req.user._id.toString() ||
      req.user.role === 'Admin';

    if (!member) {
      member = await BoardMember.create({
        boardId: whiteboard._id,
        userId: req.user._id,
        role: isOwner ? 'Board Owner' : 'Collaborator',
        canEdit: isOwner,
      });
    }

    const members = await BoardMember.find({ boardId: whiteboard._id }).populate(
      'userId',
      'name email avatar role'
    );

    res.status(200).json({
      success: true,
      data: {
        ...whiteboard.toObject(),
        currentUserRole: member.role,
        canEdit: isOwner ? true : Boolean(member.canEdit),
        isOwner,
        members,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update whiteboard metadata (title, background, etc.)
// @route   PUT /api/whiteboards/:id
// @access  Private
const updateWhiteboard = async (req, res, next) => {
  try {
    let whiteboard = await Whiteboard.findById(req.params.id);

    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found',
      });
    }

    // Check permission: Owner or Admin
    if (
      whiteboard.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this whiteboard details',
      });
    }

    whiteboard = await Whiteboard.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: whiteboard,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete whiteboard
// @route   DELETE /api/whiteboards/:id
// @access  Private
const deleteWhiteboard = async (req, res, next) => {
  try {
    const whiteboard = await Whiteboard.findById(req.params.id);

    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found',
      });
    }

    if (
      whiteboard.owner.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this whiteboard',
      });
    }

    // Cascade delete elements and members
    await BoardElement.deleteMany({ boardId: whiteboard._id });
    await BoardMember.deleteMany({ boardId: whiteboard._id });
    await whiteboard.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Whiteboard and all associated elements deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Save snapshot thumbnail
// @route   POST /api/whiteboards/:id/snapshot
// @access  Private
const saveWhiteboardSnapshot = async (req, res, next) => {
  try {
    const { snapshot } = req.body;
    const whiteboard = await Whiteboard.findByIdAndUpdate(
      req.params.id,
      { snapshot },
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: whiteboard,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createWhiteboard,
  getMyWhiteboards,
  getWhiteboardByRoomId,
  updateWhiteboard,
  deleteWhiteboard,
  saveWhiteboardSnapshot,
};
