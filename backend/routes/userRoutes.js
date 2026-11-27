const express = require('express');
const {
  updateProfile,
  getUsers,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/profile').put(updateProfile);
router.route('/').get(getUsers);

module.exports = router;
