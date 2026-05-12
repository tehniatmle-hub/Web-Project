const express = require('express');
const router = express.Router();
const { createUser, getAllUsers } = require('../controllers/userController');
const { authenticateToken } = require('../middleware/authMiddleware');

// POST /users — Create a new user (public)
router.post('/', createUser);

// GET /users — Get all users (protected)
router.get('/', authenticateToken, getAllUsers);

module.exports = router;
