const mongoose = require('mongoose');

const VenueSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    default: null
  },
  businessName: {
    type: String,
    required: false,
    default: 'NA'
  },
  serviceType: {
    type: String,
    required: true,
    default: 'marriage_hall'
  },
  specialties: {
    type: [String],
    default: []
  },
  location: {
    type: String,
    required: false,
    default: 'NA'
  },
  contact: {
    type: String,
    required: false,
    default: 'NA'
  },
  rating: {
    type: Number,
    required: false,
    default: null
  },
  capacity: {
    type: Number,
    required: false,
    default: null
  },
  startingPrice: {
    type: Number,
    required: false,
    default: null
  },
  blockedDates: {
    type: [Date],
    default: []
  },
  verificationStatus: {
    type: String,
    required: true,
    default: 'pending'
  },
  // Hold fully arbitrary/generic dynamic JSON structures
  extractedData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Venue', VenueSchema);
