require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Import Routes
const authRoutes = require('./routes/auth');
const extractionRoutes = require('./routes/extraction'); // Old image-based extraction
const venueRoutes = require('./routes/venueRoutes');     // New AI-powered URL-based extraction

// Register Routes
app.use('/api/auth', authRoutes);
app.use('/api/extraction', extractionRoutes);
app.use('/api/venues', venueRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.stack);
  res.status(500).json({ 
    message: 'Server error', 
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = app;