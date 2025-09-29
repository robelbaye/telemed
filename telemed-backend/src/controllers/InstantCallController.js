const InstantCall = require('../models/InstantCall');
const ChapaService = require('../services/ChapaService');
const User = require('../models/User');

class InstantCallController {
  // Request an instant call
  static async requestCall(req, res) {
    try {
      const { doctorId, specialization } = req.body;
      const patientId = req.user.id;

      // Validate that specialization is provided
      if (!specialization) {
        return res.status(400).json({
          success: false,
          message: 'Specialization is required'
        });
      }

      // Check if patient has completed KYC
      const patient = await User.findById(patientId);
      if (patient.status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Please complete KYC verification before requesting instant calls'
        });
      }

      // If no doctor specified, find an available doctor
      let selectedDoctorId = doctorId;
      if (!selectedDoctorId) {
        const availableDoctors = await InstantCall.findAvailableDoctors(specialization);
        if (availableDoctors.length === 0) {
          return res.status(404).json({
            success: false,
            message: 'No available doctors found'
          });
        }
        // Select the first available doctor
        selectedDoctorId = availableDoctors[0].id;
      }

      // Get doctor details
      const doctor = await User.findById(selectedDoctorId);
      if (!doctor || doctor.role !== 'doctor') {
        return res.status(404).json({
          success: false,
          message: 'Doctor not found'
        });
      }

      // Get doctor profile to get consultation fee
      const doctorProfileQuery = `
        SELECT consultation_fee FROM doctor_profiles WHERE user_id = $1
      `;
      const db = require('../config/db');
      const doctorProfileResult = await db.query(doctorProfileQuery, [selectedDoctorId]);
      const consultationFee = doctorProfileResult.rows[0]?.consultation_fee || 100;

      // Initialize Chapa payment
      const paymentData = {
        amount: consultationFee,
        currency: 'ETB',
        email: patient.email,
        firstName: patient.first_name,
        lastName: patient.last_name,
        phone: patient.phone,
        paymentFor: 'instant_call',
        referenceId: null, // Will be set after creating the instant call
        callbackUrl: `${process.env.FRONTEND_URL}/instant-call/callback`,
        returnUrl: `${process.env.FRONTEND_URL}/instant-call/result`
      };

      const paymentResult = await ChapaService.initializePayment(paymentData);

      if (!paymentResult.success) {
        return res.status(400).json({
          success: false,
          message: 'Failed to initialize payment'
        });
      }

      // Create instant call record
      const instantCallData = {
        patientId,
        doctorId: selectedDoctorId,
        paymentId: null // Will be updated after payment confirmation
      };

      const instantCall = await InstantCall.create(instantCallData);

      res.json({
        success: true,
        data: {
          instantCall,
          paymentUrl: paymentResult.data.checkoutUrl
        }
      });
    } catch (error) {
      console.error('Error requesting instant call:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Accept an instant call
  static async acceptCall(req, res) {
    try {
      const { instantCallId } = req.body;
      const doctorId = req.user.id;

      // Find the instant call
      const instantCall = await InstantCall.findById(instantCallId);
      if (!instantCall) {
        return res.status(404).json({
          success: false,
          message: 'Instant call not found'
        });
      }

      // Check if the call is for this doctor
      if (instantCall.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Check if call is still pending
      if (instantCall.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Call is no longer pending'
        });
      }

      // Accept the call
      const updatedCall = await InstantCall.accept(instantCallId, doctorId);

      // Generate room ID for WebRTC
      const roomId = `room-${instantCallId}`;

      res.json({
        success: true,
        data: {
          instantCall: updatedCall,
          roomId
        }
      });
    } catch (error) {
      console.error('Error accepting instant call:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Reject an instant call
  static async rejectCall(req, res) {
    try {
      const { instantCallId } = req.body;
      const doctorId = req.user.id;

      // Find the instant call
      const instantCall = await InstantCall.findById(instantCallId);
      if (!instantCall) {
        return res.status(404).json({
          success: false,
          message: 'Instant call not found'
        });
      }

      // Check if the call is for this doctor
      if (instantCall.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Check if call is still pending
      if (instantCall.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Call is no longer pending'
        });
      }

      // Reject the call
      const updatedCall = await InstantCall.reject(instantCallId, doctorId);

      res.json({
        success: true,
        data: {
          instantCall: updatedCall
        }
      });
    } catch (error) {
      console.error('Error rejecting instant call:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Complete an instant call
  static async completeCall(req, res) {
    try {
      const { instantCallId, callRating, callFeedback } = req.body;
      const doctorId = req.user.id;

      // Find the instant call
      const instantCall = await InstantCall.findById(instantCallId);
      if (!instantCall) {
        return res.status(404).json({
          success: false,
          message: 'Instant call not found'
        });
      }

      // Check if the call is for this doctor
      if (instantCall.doctor_id !== doctorId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }

      // Check if call is active
      if (instantCall.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Call is not active'
        });
      }

      // Complete the call
      const updatedCall = await InstantCall.complete(instantCallId, doctorId, callRating, callFeedback);

      res.json({
        success: true,
        data: {
          instantCall: updatedCall
        }
      });
    } catch (error) {
      console.error('Error completing instant call:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get available doctors for instant calls
  static async getAvailableDoctors(req, res) {
    try {
      const { specialization } = req.query;
      
      // Validate that specialization is provided
      if (!specialization) {
        return res.status(400).json({
          success: false,
          message: 'Specialization is required'
        });
      }
      
      const doctors = await InstantCall.findAvailableDoctors(specialization);

      res.json({
        success: true,
        data: {
          doctors
        }
      });
    } catch (error) {
      console.error('Error fetching available doctors:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = InstantCallController;