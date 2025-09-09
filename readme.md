# Code Test: Local LLM with Google Maps Integration

## 🎯 Goal
Build a backend API (Python or JavaScript) that integrates with a locally running LLM.  
The LLM should be able to respond to natural language queries (e.g., "Where to eat sushi near me?") and return:
- An **embedded Google Maps view** (iframe URL).
- A **clickable Google Maps link** to view directions or location details.

---

## 🔑 Requirements
1. **Local LLM Setup**
   - Run a local Large Language Model (e.g., LLaMA, Mistral, or others).
   - You may use [Open WebUI](https://github.com/open-webui/open-webui) as the interface for prompting the LLM.
   - The LLM should process natural user prompts into structured queries for Google Maps API.

2. **Backend API**
   - Use **Python (FastAPI/Flask)** or **JavaScript (Node.js/Express)**.
   - Provide endpoints that:
     - Accept a user query (e.g., "Find coffee shops near Jakarta").
     - Pass it to the LLM for processing.
     - Fetch relevant data from **Google Maps API** (Places API, Directions API, etc.).
     - Return JSON response containing:
       - Place details (name, address, coordinates).
       - Google Maps link.
       - Embed map iframe URL.

3. **Google Maps API**
   - Register a new Google Cloud account (to use free credits).
   - Enable required Google Maps Platform APIs:
     - **Places API**
     - **Directions API**
     - **Geocoding API**
   - Store API Key securely (environment variables, not hardcoded).
   - Apply **usage limits** and basic **rate limiting**.

4. **Best Practices**
   - Secure API keys (e.g., `.env` file, secret manager).
   - Implement error handling (invalid queries, exceeded quota, API errors).
   - Write clean and modular code.
   - Document assumptions if any (e.g., default location when no coordinates are provided).

5. **Optional**
   - Use Open WebUI as frontend for user interaction.
   - Show both **text responses** from LLM and **map visualization**.

---

## 📌 Prompting Instruction (for Code Assistant)

When writing code, follow this guideline strictly:

- Language: **Python (FastAPI)** or **Node.js (Express)**.
- Create endpoints:
  - `/search` → accepts a query string, returns Google Maps place results.
  - `/directions` → accepts origin & destination, returns direction info + embed link.
- Always hide Google Maps API key using environment variables.
- Ensure returned JSON includes:
  ```json
  {
    "places": [
      {
        "name": "string",
        "address": "string",
        "lat": "float",
        "lng": "float",
        "maps_link": "string",
        "embed_url": "string"
      }
    ]
  }
