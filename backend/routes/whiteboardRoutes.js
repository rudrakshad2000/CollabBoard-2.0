const express = require('express');
const {
  createWhiteboard,
  getMyWhiteboards,
  getWhiteboardByRoomId,
  updateWhiteboard,
  deleteWhiteboard,
  saveWhiteboardSnapshot,
} = require('../controllers/whiteboardController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(createWhiteboard)
  .get(getMyWhiteboards);

router.route('/room/:roomId')
  .get(getWhiteboardByRoomId);

router.route('/:id')
  .put(updateWhiteboard)
  .delete(deleteWhiteboard);

router.route('/:id/snapshot')
  .post(saveWhiteboardSnapshot);

module.exports = router;
