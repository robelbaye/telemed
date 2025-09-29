const express = require('express');
const AuthController = require('../controllers/AuthController');
const { authenticate } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Public routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Protected routes
router.get('/profile', authenticate, AuthController.getCurrentUser);

module.exports = router;