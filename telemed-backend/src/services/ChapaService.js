const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

class ChapaService {
  constructor() {
    this.apiUrl = process.env.CHAPA_API_URL || 'https://api.chapa.co/v1';
    this.apiKey = process.env.CHAPA_API_KEY;
    this.webhookUrl = process.env.CHAPA_WEBHOOK_URL;
  }

  // Initialize payment
  async initializePayment(paymentData) {
    try {
      const {
        amount,
        currency = 'ETB',
        email,
        firstName,
        lastName,
        phone,
        paymentFor,
        referenceId,
        callbackUrl,
        returnUrl
      } = paymentData;

      // Generate transaction reference
      const txRef = `tx-${uuidv4()}`;

      const payload = {
        amount,
        currency,
        email,
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
        tx_ref: txRef,
        callback_url: callbackUrl,
        return_url: returnUrl,
        customization: {
          title: `Telemed ${paymentFor === 'instant_call' ? 'Instant Call' : 'Appointment'} Payment`,
          description: `Payment for ${paymentFor === 'instant_call' ? 'instant call' : 'appointment'}`
        },
        meta: {
          payment_for: paymentFor,
          reference_id: referenceId
        }
      };

      const response = await axios.post(`${this.apiUrl}/transaction/initialize`, payload, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        success: response.data.status === 'success',
        data: {
          checkoutUrl: response.data.data.checkout_url,
          txRef: txRef
        }
      };
    } catch (error) {
      throw new Error(`Chapa payment initialization failed: ${error.response?.data?.message || error.message}`);
    }
  }

  // Verify payment
  async verifyPayment(txRef) {
    try {
      const response = await axios.get(`${this.apiUrl}/transaction/verify/${txRef}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      return {
        success: response.data.status === 'success',
        data: response.data.data
      };
    } catch (error) {
      throw new Error(`Chapa payment verification failed: ${error.response?.data?.message || error.message}`);
    }
  }

  // Handle webhook
  async handleWebhook(payload) {
    try {
      // In a production environment, you should verify the webhook signature
      // For now, we'll just process the payload
      
      const { event, data } = payload;
      
      // Process different events
      switch (event) {
        case 'payment.completed':
          // Handle successful payment
          console.log('Payment completed:', data);
          // Update payment status in database
          break;
          
        case 'payment.failed':
          // Handle failed payment
          console.log('Payment failed:', data);
          // Update payment status in database
          break;
          
        default:
          console.log('Unknown event:', event);
      }
      
      return { success: true };
    } catch (error) {
      throw new Error(`Webhook handling failed: ${error.message}`);
    }
  }
}

module.exports = new ChapaService();