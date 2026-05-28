const OpenAI = require('openai');

const DEEPSEEK_API_KEY = process.env.Deepseek_API_KEY || process.env.DEEPSEEK_API_KEY;

// Initialize client pointing to DeepSeek's OpenAI-compatible endpoint
const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com/v1',
  apiKey: DEEPSEEK_API_KEY
});

/**
 * Clean OpenAI response text by removing potential markdown backticks.
 * @param {string} text 
 * @returns {string}
 */
const sanitizeJsonResponse = (text) => {
  if (!text) return '{}';
  let cleaned = text.trim();
  
  // Strip Markdown backticks if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  
  return cleaned.trim();
};

/**
 * Extract structured auditorium details from raw text using OpenAI
 * @param {string} scrapedText 
 * @returns {Promise<Object>}
 */
const extract = async (scrapedText) => {
  console.log('[AI-EXTRACTOR] Initiating DeepSeek parsing...');
  
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DEEPSEEK_API_KEY is not defined in the environment variables.');
  }

  // Construct prompt exactly as requested
  const prompt = `You are a data extraction engine.

Extract auditorium/marriage hall details from website content.

Rules:
- Return ONLY valid JSON.
- No markdown.
- No explanations.
- Missing values = "NA"
- serviceType = "marriage_hall"
- specialties must be array
- capacity integer or "NA"
- rating float or "NA"
- startingPrice number or "NA"
- blockedDates array
- verificationStatus default "pending"

JSON format:
{
  "businessName": "",
  "serviceType": "marriage_hall",
  "specialties": [],
  "location": "",
  "contact": "",
  "rating": 0,
  "capacity": 0,
  "startingPrice": 0,
  "blockedDates": [],
  "verificationStatus": "pending"
}

Website content:
${scrapedText}`;

  try {
    const response = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' }, // Enforce JSON response format
      temperature: 0.1 // Low temperature for deterministic output
    });

    const content = response.choices[0].message.content;
    console.log('[AI-EXTRACTOR] Received response from OpenAI.');

    const sanitized = sanitizeJsonResponse(content);
    const parsedData = JSON.parse(sanitized);
    
    return parsedData;
  } catch (error) {
    console.error(`[AI-EXTRACTOR] Extraction failed: ${error.message}`);
    throw new Error(`AI extraction failed: ${error.message}`);
  }
};

module.exports = {
  extract
};
