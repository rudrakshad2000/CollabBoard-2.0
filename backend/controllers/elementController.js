const BoardElement = require('../models/BoardElement');
const Whiteboard = require('../models/Whiteboard');

// @desc    Get all active elements of a whiteboard
// @route   GET /api/whiteboards/:roomId/elements
// @access  Private
const getBoardElements = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const whiteboard = await Whiteboard.findOne({ roomId });

    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found',
      });
    }

    const elements = await BoardElement.find({
      boardId: whiteboard._id,
      isDeleted: false,
    }).sort({ zIndex: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: elements.length,
      data: elements,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Batch sync or save elements (REST fallback & persistence)
// @route   POST /api/whiteboards/:roomId/elements/batch
// @access  Private
const batchSyncElements = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { elements } = req.body; // array of elements

    const whiteboard = await Whiteboard.findOne({ roomId });
    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found',
      });
    }

    if (!Array.isArray(elements)) {
      return res.status(400).json({
        success: false,
        message: 'Elements must be an array',
      });
    }

    const bulkOps = elements.map((elem) => ({
      updateOne: {
        filter: { boardId: whiteboard._id, elementId: elem.elementId },
        update: {
          $set: {
            ...elem,
            boardId: whiteboard._id,
            updatedBy: req.user._id,
          },
          $setOnInsert: {
            createdBy: req.user._id,
          },
        },
        upsert: true,
      },
    }));

    if (bulkOps.length > 0) {
      await BoardElement.bulkWrite(bulkOps);
    }

    res.status(200).json({
      success: true,
      message: `${elements.length} elements synchronized successfully`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire canvas elements
// @route   DELETE /api/whiteboards/:roomId/elements
// @access  Private
const clearBoardElements = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const whiteboard = await Whiteboard.findOne({ roomId });

    if (!whiteboard) {
      return res.status(404).json({
        success: false,
        message: 'Whiteboard not found',
      });
    }

    // Mark as deleted or remove
    await BoardElement.updateMany(
      { boardId: whiteboard._id },
      { $set: { isDeleted: true } }
    );

    res.status(200).json({
      success: true,
      message: 'Board cleared successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBoardElements,
  batchSyncElements,
  clearBoardElements,
};
