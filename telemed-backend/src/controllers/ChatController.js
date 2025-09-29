const ChatService = require('../services/ChatService');

class ChatController {
  // Send a message
  static async sendMessage(req, res) {
    try {
      const { receiverId, message, appointmentId, instantCallId } = req.body;
      const senderId = req.user.id;

      // Validate required fields
      if (!receiverId || !message) {
        return res.status(400).json({
          success: false,
          message: 'Receiver ID and message are required'
        });
      }

      const chatMessage = await ChatService.sendMessage(
        senderId, 
        receiverId, 
        message, 
        appointmentId, 
        instantCallId
      );

      res.status(201).json({
        success: true,
        data: chatMessage
      });

      // In a real application, you would emit a Socket.io event to notify the receiver
      // io.to(receiverId).emit('new-message', chatMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get chat history
  static async getChatHistory(req, res) {
    try {
      const { participantId, limit = 50, page = 1 } = req.query;
      const userId = req.user.id;
      const offset = (page - 1) * limit;

      // Validate required fields
      if (!participantId) {
        return res.status(400).json({
          success: false,
          message: 'Participant ID is required'
        });
      }

      const messages = await ChatService.getChatHistory(
        userId, 
        participantId, 
        parseInt(limit), 
        parseInt(offset)
      );

      // Mark messages as read
      await ChatService.markMessagesAsRead(userId, participantId);

      res.json({
        success: true,
        data: {
          messages
        }
      });
    } catch (error) {
      console.error('Error fetching chat history:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get unread messages count
  static async getUnreadMessagesCount(req, res) {
    try {
      const userId = req.user.id;
      const count = await ChatService.getUnreadMessagesCount(userId);

      res.json({
        success: true,
        data: {
          unreadCount: count
        }
      });
    } catch (error) {
      console.error('Error fetching unread messages count:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get recent conversations
  static async getRecentConversations(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10 } = req.query;

      const conversations = await ChatService.getRecentConversations(
        userId, 
        parseInt(limit)
      );

      res.json({
        success: true,
        data: {
          conversations
        }
      });
    } catch (error) {
      console.error('Error fetching recent conversations:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = ChatController;