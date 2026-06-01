# 🌤️ Weather API — DecodeLabs Backend Project 4
 
A Node.js REST API that integrates with a third-party weather service (Open-Meteo) to fetch real-time weather data and serve it to users in a clean, reformatted response. Built during the **Industrial Training Program (Batch: 2026)** powered by **DecodeLabs**.
 
---
 
## 📖 Table of Contents
 
- [Tech Stack](#-tech-stack)
- [Core Features](#-core-features)
- [How It Works](#-how-it-works)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Notes](#-notes)
---
 
## 🛠️ Tech Stack
 
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework & routing |
| Axios | Async HTTP requests to external API |
| Open-Meteo API | Free third-party weather data provider |
| dotenv | Environment variable management |
 
---
 
## 🎯 Core Features
 
- **City-based Weather Lookup** — Accepts any city name and returns its current weather data.
- **Two-Step Geocoding** — First converts the city name to coordinates via Open-Meteo's Geocoding API, then fetches weather data using those coordinates.
- **Clean Response Formatting** — Raw API data is reformatted into a structured, readable JSON response before being sent to the user.
- **No API Key Required** — Open-Meteo is fully free and open — no registration, no key management.
- **Async Error Handling** — All external calls are wrapped in try/catch with meaningful error messages.
---
 
## 🧠 How It Works
 
1. **City → Coordinates** — The controller calls Open-Meteo's Geocoding API with the city name from `req.params`. It extracts the latitude, longitude, name, and country from the first result.
2. **Coordinates → Weather** — The coordinates are passed to Open-Meteo's Forecast API, requesting current temperature, humidity, wind speed, and weather code.
3. **Reformat & Serve** — The raw response is cleaned up and returned to the user as a structured JSON object with human-readable units (°C, %, km/h).
---
 
## 📁 Project Structure
 
```
decodelabs-backend-project1/
├── src/
│   ├── config/
│   │   └── db.js                  # MongoDB connection handler
│   ├── controllers/
│   │   └── weather.controller.js  # Geocoding + weather fetch logic
│   ├── middleware/
│   │   └── auth.js                # JWT protection middleware
│   ├── models/
│   │   └── User.js                # Mongoose User schema
│   ├── routes/
│   │   └── weather.routes.js      # Weather route definitions
│   └── index.js                   # Express app entry point
├── .env                           # Environment variables (not committed)
├── .gitignore                     # Ignores node_modules, .env, etc.
├── package.json                   # Project metadata & dependencies
├── package-lock.json              # Locked dependency versions
└── README.md                      # Project documentation
```
 
---
 
## ⚙️ Installation & Setup
 
### 1. Clone the repository
```bash
git clone https://github.com/your-username/task-4-weather-api.git
cd task-4-weather-api
```
 
### 2. Install dependencies
```bash
npm install
```
 
### 3. Set up environment variables
 
Create a `.env` file in the root directory (see [Environment Variables](#-environment-variables) below).
 
### 4. Start the server
```bash
npm run dev
```
 
The server will start at `http://localhost:3000`.
 
---
 
## 🔐 Environment Variables
 
Create a `.env` file in the project root with the following:
 
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```
 
> ⚠️ No weather API key is needed — Open-Meteo is completely free and keyless.
 
> ⚠️ Never commit your `.env` file to Git. It is already included in `.gitignore`.
 
---
 
## 📡 API Endpoints
 
### 🌍 Weather Routes
 
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/weather/:city` | Get current weather for a city | No |
 
#### Get Weather — Example Request
```
GET http://localhost:3000/api/weather/cairo
```
 
#### Get Weather — Example Response
```json
{
    "success": true,
    "data": {
        "city": "Cairo",
        "country": "Egypt",
        "temperature": "34.9°C",
        "humidity": "22%",
        "windSpeed": "8.4 km/h",
        "fetchedAt": "2026-06-01T14:30"
    }
}
```
 
#### City Not Found — Error Response
```json
{
    "success": false,
    "message": "City \"invalidcity\" not found"
}
```
 
#### External API Failure — Error Response
```json
{
    "success": false,
    "message": "Failed to fetch weather data",
    "error": "Network Error"
}
```
 
---
 
## 📝 Notes
 
- The endpoint is **public** — no authentication required to fetch weather data.
- Weather data is fetched **live on every request** — no caching. Response times depend on Open-Meteo's server latency.
- The `fetchedAt` field reflects the timestamp returned by Open-Meteo, not the server's local time.
- City name matching is handled by Open-Meteo's Geocoding API — common names, alternate spellings, and most international cities are supported.
---
 
*Powered by DecodeLabs Engineering Standards. Batch 2026 🚀*