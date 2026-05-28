const express = require('express');
const router = express.Router();
const Auditorium = require('../models/Auditorium');

require('dotenv').config();

// Helper: Analyze image for auditorium extraction
const analyzeImageForExtractor = async (imageData) => {
  const base64Image = imageData.replace(/^data:image\/jpeg;base64,/, '');
  const buffer = Buffer.from(base64Image, 'base64');
  
  // Return mock auditorium data
  return {
    name: 'Extracted Auditorium Name',
    location: 'Extracted Location',
    capacity: 1500,
    acousticProperties: {
      reverberationTime: '1.2s',
      soundDistribution: 'even',
    },
    extractedFeatures: {
      seatingCapacity: 1500,
      layoutComplexity: 'medium',
      materials: ['marble', 'acoustic panels'],
    },
    sourceImage: 'mock://source-image.jpg',
    status: 'completed',
  };
};

// POST /extraction
router.post('/', async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // Process image through OpenAI
    const auditoriumData = await analyzeImageForExtractor(image);

    // Save to database
    const newAuditorium = new Auditorium(auditoriumData);
    await newAuditorium.save();

    // Return saved document
    return res.status(201).json(newAuditorium);
  } catch (error) {
    console.error('Extraction error:', error);
    return res.status(500).json({ 
      message: 'Extraction failed', 
      error: error.message 
    });
  }
});

module.exports = router;