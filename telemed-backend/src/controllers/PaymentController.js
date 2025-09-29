const ChapaService = require('../services/ChapaService');
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

class PaymentController {
  // Initialize Chapa payment
  static async initializePayment(req, res) {
    try {
      const { amount, currency, paymentFor, referenceId } = req.body;
      const userId = req.user.id;

      // Get user details
      const userQuery = 'SELECT email, first_name, last_name, phone FROM users WHERE id = $1';
      const userResult = await db.query(userQuery, [userId]);
      const user = userResult.rows[0];

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const paymentData = {
        amount,
        currency: currency || 'ETB',
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        paymentFor,
        referenceId,
        callbackUrl: `${process.env.FRONTEND_URL}/payment/callback`,
        returnUrl: `${process.env.FRONTEND_URL}/payment/result`
      };

      const result = await ChapaService.initializePayment(paymentData);

      if (result.success) {
        // Save payment record
        const paymentQuery = `
          INSERT INTO payments (
            id, user_id, amount, currency, payment_method, transaction_id, 
            status, payment_for, reference_id, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
          RETURNING *
        `;

        const paymentValues = [
          uuidv4(),
          userId,
          amount,
          currency || 'ETB',
          'chapa',
          result.data.txRef,
          'pending',
          paymentFor,
          referenceId
        ];

        await db.query(paymentQuery, paymentValues);

        res.json({
          success: true,
          data: {
            checkoutUrl: result.data.checkoutUrl,
            transactionId: result.data.txRef
          }
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to initialize payment'
        });
      }
    } catch (error) {
      console.error('Error initializing payment:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Verify payment status
  static async verifyPayment(req, res) {
    try {
      const { transactionId } = req.body;

      const result = await ChapaService.verifyPayment(transactionId);

      if (result.success) {
        // Update payment status in database
        const paymentQuery = `
          UPDATE payments 
          SET status = 'completed', updated_at = NOW()
          WHERE transaction_id = $1
          RETURNING *
        `;

        const paymentResult = await db.query(paymentQuery, [transactionId]);

        res.json({
          success: true,
          data: {
            payment: paymentResult.rows[0],
            chapaData: result.data
          }
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Payment verification failed'
        });
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Handle Chapa webhook
  static async handleWebhook(req, res) {
    try {
      const payload = req.body;
      
      // In a production environment, you should verify the webhook signature
      // For now, we'll just process the payload
      
      const { event, data } = payload;
      
      if (data && data.tx_ref) {
        // Update payment status based on event
        let status = 'pending';
        
        switch (event) {
          case 'payment.completed':
            status = 'completed';
            break;
          case 'payment.failed':
            status = 'failed';
            break;
          case 'payment.cancelled':
            status = 'cancelled';
            break;
        }
        
        // Update payment status in database
        const paymentQuery = `
          UPDATE payments 
          SET status = $1, updated_at = NOW()
          WHERE transaction_id = $2
          RETURNING *
        `;
        
        await db.query(paymentQuery, [status, data.tx_ref]);
        
        // If payment is completed, you might want to trigger other actions
        if (status === 'completed') {
          // For example, update appointment or instant call status
          // This would depend on the payment_for field
        }
      }
      
      res.json({ 
        success: true, 
        message: 'Webhook received' 
      });
    } catch (error) {
      console.error('Error handling webhook:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get user payments
  static async getUserPayments(req, res) {
    try {
      const userId = req.user.id;
      const { limit = 10, page = 1 } = req.query;
      const offset = (page - 1) * limit;

      const paymentsQuery = `
        SELECT * FROM payments 
        WHERE user_id = $1 
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;

      const paymentsResult = await db.query(paymentsQuery, [userId, limit, offset]);

      // Get total count for pagination
      const countQuery = 'SELECT COUNT(*) as total FROM payments WHERE user_id = $1';
      const countResult = await db.query(countQuery, [userId]);
      const total = parseInt(countResult.rows[0].total);

      res.json({
        success: true,
        data: {
          payments: paymentsResult.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error fetching user payments:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = PaymentController;