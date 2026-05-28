Build an AI-powered auditorium extraction system using Node.js, Express, MongoDB, Mongoose, and OpenAI API.

Requirements:
1. User submits an auditorium/marriage hall website URL.
2. Scrape the website content.
3. Send extracted content to OpenAI to generate structured JSON.
4. Validate JSON schema.
5. Save the result into MongoDB.
6. Return saved data in API response.

Tech Stack:
- Node.js
- Express.js
- MongoDB + Mongoose
- OpenAI API
- Axios
- Cheerio (for static sites)
- Playwright (for JS-rendered websites)
- dotenv

Folder structure:

project/
│── server.js
│── config/
│   └── db.js
│── models/
│   └── Venue.js
│── controllers/
│   └── venueController.js
│── routes/
│   └── venueRoutes.js
│── services/
│   ├── scrapeService.js
│   └── aiExtractionService.js
│── utils/
│   └── validator.js
│── .env

MongoDB Schema:

{
  userId: ObjectId,
  businessName: String,
  serviceType: String,
  specialties: [String],
  location: String,
  contact: String,
  rating: Number,
  capacity: Number,
  startingPrice: Number,
  blockedDates: [Date],
  verificationStatus: String
}

API endpoint:
POST /api/venues/extract

Request body:
{
  "url": "https://example-auditorium.com"
}

Implementation details:

1. Scraping logic:
- First use axios + cheerio.
- If website content is empty or JS-rendered, fallback to Playwright.
- Extract meaningful text from title, headings, paragraphs, pricing sections, contact section, amenities, booking details.

2. OpenAI extraction:
Use GPT to convert scraped text into strict JSON.

Prompt for extraction:

You are a data extraction engine.

Extract auditorium/marriage hall details from website content.

Rules:
- Return ONLY valid JSON.
- No markdown.
- No explanations.
- Missing values = null
- serviceType = "marriage_hall"
- specialties must be array
- capacity integer
- rating float
- startingPrice number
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
{{SCRAPED_TEXT}}

3. Validation:
Use Zod or Joi validation.
Reject invalid schema.

4. Database:
Save validated data using Mongoose.

5. Error handling:
- Invalid URL
- Website scraping failed
- AI parsing failed
- Invalid JSON
- MongoDB save failed

6. Generate complete production-ready code with:
- All files
- Imports
- Controllers
- Routes
- Services
- Mongoose model
- Environment variables
- Example API request
- Error handling
- Clean architecture

Output complete runnable code.