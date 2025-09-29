const express = require('express');
const ChatController = require('../controllers/ChatController');
const { authenticate } = require('../middleware/AuthMiddleware');

const router = express.Router();

// Protected routes
router.post('/messages', authenticate, ChatController.sendMessage);
router.get('/messages', authenticate, ChatController.getChatHistory);
router.get('/unread-count', authenticate, ChatController.getUnreadMessagesCount);
router.get('/conversations', authenticate, ChatController.getRecentConversations);

module.exports = router;