const express = require('express');
const authRoutes = require('./authRoutes');

const router = express.Router();

// API routes
router.use('/auth', authRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is healthy',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;