const express = require('express');
const { getMe, getUsers, login, register } = require('../controllers/authController');
const adminOnly = require('../middleware/adminMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/users', protect, adminOnly, getUsers);

module.exports = router;
