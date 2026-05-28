const mongoose = require('mongoose');

const AuditoriumSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
  },
  acousticProperties: {
    type: Object,
  },
  extractedFeatures: {
    type: Object,
  },
  sourceImage: {
    type: String,
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Auditorium', AuditoriumSchema);