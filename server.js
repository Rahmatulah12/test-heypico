require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// LLM service
const llmService = {
  async processQuery(query) {
    try {
      const response = await axios.post(process.env.LLM_API_URL, {
        model: "llama3.2",
        prompt: `Extract location and search type from: "${query}". Return JSON with "location" and "type" fields only.`
      });
      
      // Parse LLM response to extract structured data
      const llmText = response.data.response;
      try {
        return JSON.parse(llmText);
      } catch {
        // Fallback parsing
        return {
          location: query.match(/near\s+([^,]+)/i)?.[1] || "current location",
          type: query.match(/(restaurant|coffee|sushi|food|shop)/i)?.[0] || "place"
        };
      }
    } catch (error) {
      console.error('LLM Error:', error.message);
      // Fallback processing
      return {
        location: query.match(/near\s+([^,]+)/i)?.[1] || "current location",
        type: query.match(/(restaurant|coffee|sushi|food|shop)/i)?.[0] || "place"
      };
    }
  }
};

// Google Maps service
const mapsService = {
  async searchPlaces(query, location) {
    const url = 'https://maps.googleapis.com/maps/api/place/textsearch/json';
    const params = {
      query: `${query} near ${location}`,
      key: process.env.GOOGLE_MAPS_API_KEY
    };
    
    const response = await axios.get(url, { params });
    return response.data.results.slice(0, 5).map(place => ({
      name: place.name,
      address: place.formatted_address,
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng,
      maps_link: `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
      embed_url: `https://www.google.com/maps/embed/v1/place?key=${process.env.GOOGLE_MAPS_API_KEY}&q=place_id:${place.place_id}`
    }));
  },

  async getDirections(origin, destination) {
    const url = 'https://maps.googleapis.com/maps/api/directions/json';
    const params = {
      origin,
      destination,
      key: process.env.GOOGLE_MAPS_API_KEY
    };
    
    const response = await axios.get(url, { params });
    const route = response.data.routes[0];
    
    return {
      distance: route.legs[0].distance.text,
      duration: route.legs[0].duration.text,
      directions_link: `https://www.google.com/maps/dir/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}`,
      embed_url: `https://www.google.com/maps/embed/v1/directions?key=${process.env.GOOGLE_MAPS_API_KEY}&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`
    };
  }
};

// Routes
app.post('/search', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Process query with LLM
    const processed = await llmService.processQuery(query);
    
    // Search places
    const places = await mapsService.searchPlaces(processed.type, processed.location);
    
    res.json({ places });
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

app.post('/directions', async (req, res) => {
  try {
    const { origin, destination } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ error: 'Origin and destination are required' });
    }

    const directions = await mapsService.getDirections(origin, destination);
    res.json(directions);
  } catch (error) {
    console.error('Directions error:', error.message);
    res.status(500).json({ error: 'Directions failed' });
  }
});

// Proxy untuk Ollama
app.use('/ollama', (req, res) => {
  const ollamaUrl = 'http://localhost:11434' + req.url;
  req.pipe(axios.post(ollamaUrl, req.body).then(response => {
    res.json(response.data);
  }).catch(error => {
    res.status(500).json({ error: error.message });
  }));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});