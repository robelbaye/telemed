const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class ChatService {
  // Send a message
  static async sendMessage(senderId, receiverId, message, appointmentId = null, instantCallId = null) {
    const query = `
      INSERT INTO chat_messages (
        id, sender_id, receiver_id, message, appointment_id, instant_call_id, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING *
    `;

    const values = [
      uuidv4(),
      senderId,
      receiverId,
      message,
      appointmentId,
      instantCallId
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get chat history between two users
  static async getChatHistory(userId, participantId, limit = 50, offset = 0) {
    const query = `
      SELECT cm.*, 
             u1.first_name as sender_first_name, 
             u1.last_name as sender_last_name,
             u2.first_name as receiver_first_name,
             u2.last_name as receiver_last_name
      FROM chat_messages cm
      JOIN users u1 ON cm.sender_id = u1.id
      JOIN users u2 ON cm.receiver_id = u2.id
      WHERE ((cm.sender_id = $1 AND cm.receiver_id = $2) OR 
             (cm.sender_id = $2 AND cm.receiver_id = $1))
      ORDER BY cm.created_at DESC
      LIMIT $3 OFFSET $4
    `;

    const result = await db.query(query, [userId, participantId, limit, offset]);
    return result.rows.reverse(); // Return in chronological order
  }

  // Get unread messages count
  static async getUnreadMessagesCount(userId) {
    const query = `
      SELECT COUNT(*) as unread_count
      FROM chat_messages
      WHERE receiver_id = $1 AND is_read = false
    `;

    const result = await db.query(query, [userId]);
    return parseInt(result.rows[0].unread_count);
  }

  // Mark messages as read
  static async markMessagesAsRead(userId, participantId) {
    const query = `
      UPDATE chat_messages
      SET is_read = true
      WHERE receiver_id = $1 AND sender_id = $2 AND is_read = false
    `;

    await db.query(query, [userId, participantId]);
  }

  // Get recent conversations
  static async getRecentConversations(userId, limit = 10) {
    const query = `
      SELECT DISTINCT ON (sender_id, receiver_id) 
             cm.*, 
             u1.first_name as sender_first_name, 
             u1.last_name as sender_last_name,
             u2.first_name as receiver_first_name,
             u2.last_name as receiver_last_name
      FROM chat_messages cm
      JOIN users u1 ON cm.sender_id = u1.id
      JOIN users u2 ON cm.receiver_id = u2.id
      WHERE cm.sender_id = $1 OR cm.receiver_id = $1
      ORDER BY sender_id, receiver_id, cm.created_at DESC
      LIMIT $2
    `;

    const result = await db.query(query, [userId, limit]);
    return result.rows;
  }
}

module.exports = ChatService;