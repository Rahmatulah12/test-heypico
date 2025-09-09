# LLM Maps API

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Add your Google Maps API key to `.env`

4. Start the server:
```bash
npm run dev
```

## API Endpoints

### POST /search
Search for places using natural language queries.

**Request:**
```json
{
  "query": "Find coffee shops near Jakarta"
}
```

**Response:**
```json
{
  "places": [
    {
      "name": "Starbucks Coffee",
      "address": "Jl. Sudirman, Jakarta",
      "lat": -6.2088,
      "lng": 106.8456,
      "maps_link": "https://www.google.com/maps/place/?q=place_id:...",
      "embed_url": "https://www.google.com/maps/embed/v1/place?key=...&q=place_id:..."
    }
  ]
}
```

### POST /directions
Get directions between two locations.

**Request:**
```json
{
  "origin": "Jakarta",
  "destination": "Bandung"
}
```

**Response:**
```json
{
  "distance": "150 km",
  "duration": "3 hours 30 mins",
  "directions_link": "https://www.google.com/maps/dir/Jakarta/Bandung",
  "embed_url": "https://www.google.com/maps/embed/v1/directions?key=...&origin=Jakarta&destination=Bandung"
}
```