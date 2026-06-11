const express = require('express');
const router  = express.Router();
const { getProfile, updateMe, rateUser } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/:username',    protect, getProfile);
router.patch('/me',         protect, updateMe);
router.post('/:id/rate',   protect, rateUser);

module.exports = router;
