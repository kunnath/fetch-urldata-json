# AI Auditorium Extraction System

An AI-powered system that extracts auditorium characteristics from images using computer vision and natural language processing.

## Tech Stack

- **Backend**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **AI**: OpenAI API for natural language processing
- **Image Processing**: Base64 encoded image analysis
- **Environment**: Dotenv for configuration

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/auditoriumdb
   OPENAI_API_KEY=your_openai_api_key
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. The API will be available at `http://localhost:5000/api/`

## API Endpoints

- `POST /api/auth/login` - Authenticate user
- `POST /api/extraction` - Extract auditorium features from images

## Example Request

```bash
curl -X POST http://localhost:5000/api/extraction \
  -H "Content-Type: application/json" \
  -d '{
    "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD..."
  }'
```

## Response

```json
{
  "name": "Extracted Auditorium Name",
  "location": "Extracted Location",
  "capacity": 1500,
  "acousticProperties": {
    "reverberationTime": "1.2s",
    "soundDistribution": "even"
  },
  "extractedFeatures": {
    "seatingCapacity": 1500,
    "layoutComplexity": "medium",
    "materials": ["marble", "acoustic panels"]
  },
  "status": "completed"
}
```# fetch-urldata-json
