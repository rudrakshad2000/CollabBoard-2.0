const express = require('express');
const {
  getBoardElements,
  batchSyncElements,
  clearBoardElements,
} = require('../controllers/elementController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router({ mergeParams: true });

router.use(protect);

router.route('/')
  .get(getBoardElements)
  .delete(clearBoardElements);

router.route('/batch')
  .post(batchSyncElements);

module.exports = router;
