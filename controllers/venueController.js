const scrapeService = require('../services/scrapeService');
const aiExtractionService = require('../services/aiExtractionService');
const validator = require('../utils/validator');
const Venue = require('../models/Venue');

/**
 * Validate if a URL has correct scheme and format.
 * @param {string} string 
 * @returns {boolean}
 */
const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
};

/**
 * Controller to handle venue web scraping, AI extraction, validation, and database storage.
 * POST /api/venues/extract
 */
const extractVenue = async (req, res) => {
  const { url, userId } = req.body;

  console.log(`[CONTROLLER] Received extraction request for URL: ${url}`);

  // 1. Validate Input URL
  if (!url) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'The website URL is required.'
    });
  }

  if (!isValidUrl(url)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'The provided URL is invalid. Please supply a valid HTTP or HTTPS link.'
    });
  }

  try {
    // 2. Scrape website content
    let scrapedText = '';
    try {
      scrapedText = await scrapeService.scrape(url);
    } catch (scrapeError) {
      console.error(`[CONTROLLER] Scraping failed for ${url}:`, scrapeError.message);
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'Failed to scrape the website content.',
        details: scrapeError.message
      });
    }

    // 3. OpenAI Data Extraction
    let extractedJson = {};
    try {
      extractedJson = await aiExtractionService.extract(scrapedText);
    } catch (aiError) {
      console.error('[CONTROLLER] OpenAI extraction failed:', aiError.message);
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'AI failed to parse the scraped website text.',
        details: aiError.message
      });
    }

    // 4. Schema Validation
    let validatedData = {};
    try {
      validatedData = validator.validateVenue(extractedJson);
    } catch (validationError) {
      console.error('[CONTROLLER] Validation failed:', validationError.message);
      return res.status(422).json({
        error: 'Unprocessable Entity',
        message: 'The AI extracted data violates the required schema constraints.',
        details: validationError.message
      });
    }

    // 5. Save to MongoDB Database
    try {
      // If userId is passed in request body, attach it to the venue document
      if (userId) {
        validatedData.userId = userId;
      }
      
      const newVenue = new Venue(validatedData);
      const savedVenue = await newVenue.save();
      
      console.log(`[CONTROLLER] Successfully saved venue: ${savedVenue.businessName || 'Unnamed Venue'} (${savedVenue._id})`);
      
      // 6. Return response
      return res.status(201).json({
        success: true,
        message: 'Auditorium details extracted and saved successfully.',
        data: savedVenue
      });

    } catch (dbError) {
      console.error('[CONTROLLER] MongoDB save failed:', dbError.message);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to save the validated venue data into the database.',
        details: dbError.message
      });
    }

  } catch (globalError) {
    console.error('[CONTROLLER] Unexpected error during execution:', globalError);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An unexpected server error occurred during extraction.',
      details: globalError.message
    });
  }
};

module.exports = {
  extractVenue
};
