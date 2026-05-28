const { z } = require('zod');

// Schema for venue details validation
const venueValidationSchema = z.object({
  businessName: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'null') return 'NA';
    return String(val);
  }, z.string().default('NA')),
  serviceType: z.literal('marriage_hall').default('marriage_hall'),
  specialties: z.array(z.string()).default([]),
  location: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'null') return 'NA';
    return String(val);
  }, z.string().default('NA')),
  contact: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'null') return 'NA';
    return String(val);
  }, z.string().default('NA')),
  
  rating: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'NA' || val === 'null') return null;
    const num = parseFloat(val);
    return isNaN(num) ? null : num;
  }, z.number().nullable().default(null)),
  
  capacity: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'NA' || val === 'null') return null;
    const num = parseInt(val, 10);
    return isNaN(num) ? null : num;
  }, z.number().int().nullable().default(null)),
  
  startingPrice: z.preprocess((val) => {
    if (val === null || val === undefined || val === '' || val === 'NA' || val === 'null') return null;
    const num = parseFloat(val);
    return isNaN(num) ? null : num;
  }, z.number().nullable().default(null)),
  
  blockedDates: z.preprocess((val) => {
    if (val === null || val === undefined || val === 'NA' || val === 'null') return [];
    return val;
  }, z.array(
    z.preprocess((val) => {
      if (!val || val === 'NA') return null;
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d;
    }, z.date())
  ).default([])),
  
  verificationStatus: z.string().default('pending')
});

/**
 * Validate extracted venue JSON against Zod schema.
 * Throws validation error if invalid.
 * @param {Object} data 
 * @returns {Object} Validated & sanitized data
 */
const validateVenue = (data) => {
  try {
    return venueValidationSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('[VALIDATOR] Schema validation failed:', error.errors);
      throw new Error(`Validation failed: ${error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')}`);
    }
    throw error;
  }
};

module.exports = {
  validateVenue
};
