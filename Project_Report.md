# Weather-Agriculture App — Comprehensive Project Report

Title: Weather-Agriculture Decision Support System
Author(s): Team IEEE Project
Date: 2025-08-09

Abstract
This report presents the design, implementation, testing, and deployment of a full-stack Weather-Agriculture Decision Support System that integrates real-time weather data with agronomic logic to provide crop suggestions and planting calendars. The system comprises a React-based frontend, a Node.js/Express backend, MongoDB persistence, and integration with the OpenWeatherMap API. It includes authentication, user profiles, an admin dashboard, and robust error handling with graceful fallbacks. This document provides system architecture, database schema, API reference, test strategy, deployment instructions, maintenance recommendations, and future enhancements.

Acknowledgments
We acknowledge the contributions of open-source libraries and APIs used in this project: React, Express, MongoDB, Mongoose, Axios, bcrypt, JSON Web Tokens, and OpenWeatherMap.

Table of Contents
1. Introduction
  1.1 Project Overview
  1.2 Problem Statement and Motivation
  1.3 Objectives
  1.4 Scope and Constraints
  1.5 Audience
2. Literature Review and Background
  2.1 Weather-based Agricultural Advisory Systems
  2.2 Crop Suitability Models
  2.3 Related Tools and Services
3. System Design
  3.1 Architecture Overview
  3.2 Component Responsibilities
  3.3 Data Flow and Sequence Diagrams
  3.4 Security Model and Roles
4. Database Design
  4.1 Logical Data Model
  4.2 Collections and Schemas
  4.3 Indexing Strategy
  4.4 Data Seeding
5. Implementation
  5.1 Frontend (React)
  5.2 Backend (Node.js/Express)
  5.3 External API Integration (OpenWeatherMap)
  5.4 Error Handling and Fallbacks
  5.5 Configuration and Environment Variables
6. Key Features
  6.1 Weather Retrieval (City/Coordinates)
  6.2 Crop Recommendation Engine
  6.3 Crop Calendar
  6.4 User Authentication and Profiles
  6.5 Admin Dashboard
7. Testing
  7.1 Test Plan and Strategy
  7.2 Test Cases
  7.3 Validation Results
  7.4 Performance and Reliability Tests
8. Deployment
  8.1 Deployment Environment
  8.2 Installation Guide
  8.3 Build and Run
  8.4 Monitoring and Logging
9. Maintenance and Operations
  9.1 Backup and Recovery
  9.2 Security and Secrets Management
  9.3 Data Updates and Crop Dataset Curation
10. Conclusion
  10.1 Summary
  10.2 Limitations
  10.3 Future Enhancements
11. Appendices
  A. API Reference (Detailed)
  B. Environment and Config Reference
  C. Seed Data and Admin Access
  D. Sample Logs and Test Evidence
  E. Code Listings (Optional, to extend page count)
  F. References

---

1. Introduction

1.1 Project Overview
The Weather-Agriculture Decision Support System is a web application that combines real-time weather data with agronomic rules to suggest crops and planting calendars. The system aims to assist smallholder farmers, students, and researchers in making data-driven decisions regarding crop selection based on temperature, humidity, and seasonal patterns.

1.2 Problem Statement and Motivation
Unpredictable weather patterns and limited access to agronomic expertise can lead to suboptimal crop choices and reduced yields. By leveraging accessible weather APIs and a curated crop knowledge base, the system provides timely guidance to improve planning and resilience.

1.3 Objectives
- Provide accurate, real-time weather information for a user’s location or searched cities.
- Recommend crops based on temperature, humidity, and current month (seasonality).
- Maintain user-specific weather search history and preferences.
- Offer an admin dashboard for user and crop management and basic analytics.

1.4 Scope and Constraints
- Scope: Web-based client and RESTful API server; MongoDB persistence; third-party weather API.
- Constraints: Internet connectivity, API rate limits, accuracy limited by external API and curated crop ranges.

1.5 Audience
This document targets developers, testers, instructors, and stakeholders who need end-to-end understanding of the system and its operations.

2. Literature Review and Background

2.1 Weather-based Agricultural Advisory Systems
Discusses existing advisory systems, decision support tools, and their reliance on weather indices, growing degree days, and agro-climatic zones.

2.2 Crop Suitability Models
Overviews threshold-based models (temperature/humidity ranges), rule-based systems, and data-driven approaches. This project implements a transparent rule-based scoring system with seasonality weighting.

2.3 Related Tools and Services
Compares OpenWeatherMap with alternatives (Weatherbit, AccuWeather), and MongoDB with relational databases, noting tradeoffs in schema flexibility for evolving crop attributes.

3. System Design

3.1 Architecture Overview
- Frontend: React app (CRA) interacts with backend using Axios. Base URL: http://localhost:5002/api.
- Backend: Express server exposes modules: Auth, Weather, Crops, Admin; uses CORS and JSON body parsing.
- Database: MongoDB via Mongoose; collections for Users, Crops, WeatherHistory.
- External: OpenWeatherMap provides current weather by city or coordinates.

3.2 Component Responsibilities
- Auth: Registration, login, JWT issuance, profile retrieval/update; role-based access via middleware.
- Weather: Fetches weather data; saves to WeatherHistory for authenticated users; robust error mapping.
- Crops: CRUD for admin; recommendations endpoint computing suitability scores.
- Admin: Users and crops management; dashboard statistics; weather history review with pagination.

3.3 Data Flow and Sequence Diagrams
- User searches city → Frontend calls GET /api/weather/:location → Backend fetches OWM → returns JSON → UI renders weather; then POST /api/crops/recommendations with temp/humidity/month → returns ranked crops.
- Authenticated user weather fetch additionally writes WeatherHistory (best-effort, non-blocking if DB down).

3.4 Security Model and Roles
- JWT-based auth with Bearer tokens; middleware enforces authenticated routes.
- Roles: user, admin; admin routes gated by `protect` + `admin`.

4. Database Design

4.1 Logical Data Model
Collections: `users`, `crops`, `weatherhistories` with relations: WeatherHistory.user → User._id.

4.2 Collections and Schemas (Key Fields)
- User: name, email (unique, validated), password (hashed), farmLocation, preferredCrops[], savedLocations[], role.
- Crop: name (unique), icon, tempMin/Max, humidityMin/Max, soil, seasons.planting[], seasons.harvesting[], description, tips[], regions[].
- WeatherHistory: user ref, location, date, temperature, humidity, windSpeed, weatherCondition, weatherData.

4.3 Indexing Strategy
- WeatherHistory compound index on (user, location, date desc) to accelerate history queries.
- Implicit unique indexes: users.email, crops.name.

4.4 Data Seeding
- Seed scripts create default admin and a baseline crop catalog; run from backend directory:
  - `node scripts/seedAdmin.js`
  - `node scripts/seedCrops.js`

5. Implementation

5.1 Frontend (React)
- Structure: `src/components` contains Auth, Admin, Weather UI, and CropSuggestions.
- Routing: `src/Router.js` uses `<ProtectedRoute>` to guard `/admin` with role=admin.
- Services: `src/services/api.js` centralizes Axios instance, token interceptors, and services for auth/weather/crops.
- State/UI: Weather display renders API responses; crop suggestions render ranked list with suitability indicators.

5.2 Backend (Node.js/Express)
- Entry: `backend/server.js` mounts routes under `/api/*`. CORS and JSON middleware enabled.
- Config: `backend/config/config.js` loads `.env` with defaults for PORT, MONGO_URI, JWT_SECRET, WEATHER_API_KEY.
- DB: `backend/config/db.js` connects via Mongoose; logs success; returns boolean to keep app resilient if DB is down.

5.3 External API Integration (OpenWeatherMap)
- Endpoints: `GET /api/weather/:location` and `GET /api/weather/coords/:lat/:lon` proxy OWM with `units=metric`.
- Errors: Maps 401 (bad key), 404 (city not found), 429 (rate limit), timeouts, DNS errors to user-friendly messages.

5.4 Error Handling and Fallbacks
- Weather: Returns descriptive errors; continues even if DB write fails.
- Auth: Temporary in-memory user flow when DB is unavailable (clearly flagged to client).
- Crops: Returns fallback recommendations if DB query fails using built-in crop templates and scoring.

5.5 Configuration and Environment Variables
- `.env` keys:
  - PORT=5002
  - MONGO_URI=mongodb://localhost:27017/farmweather
  - JWT_SECRET=change_me
  - WEATHER_API_KEY=your_openweather_key
- Frontend `src/services/api.js` references `http://localhost:5002/api` by default.

6. Key Features

6.1 Weather Retrieval
- Inputs: City string or (lat, lon) coordinates.
- Output: JSON containing `main.temp`, `main.humidity`, `wind.speed`, `weather[0].main`, city name, etc.
- Authenticated history: When logged in, queries are stored in WeatherHistory.

6.2 Crop Recommendation Engine
- Inputs: `{ temperature, humidity, currentMonth }` via POST `/api/crops/recommendations`.
- Scoring: Weighted average of temperature suitability (40%), humidity suitability (30%), seasonality (30%).
- Output: Top-N crops with scores and suitability labels (High/Medium/Low).
- Fallback: Uses internal templates when DB unavailable.

6.3 Crop Calendar
- Calendar derived from each crop’s `seasons.planting[]` and `seasons.harvesting[]` month arrays.
- Frontend renders months highlighting planting and harvesting windows.

6.4 User Authentication and Profiles
- JWT token stored in localStorage; `Authorization: Bearer <token>` header applied by Axios interceptor.
- Profile endpoint `/api/auth/me` returns user fields and temp/demo flags as applicable.

6.5 Admin Dashboard
- Endpoints under `/api/admin/*` provide counts, recent searches, top locations, and CRUD for users/crops.

7. Testing

7.1 Test Plan
- Functional tests for each endpoint and UI workflow.
- Negative tests for invalid input and error paths (e.g., missing API key, invalid city).
- Role-based access verification.

7.2 Test Cases (Samples)
- Auth: register/login with valid/invalid data; protected route access.
- Weather: valid city, invalid city, timeout simulation, rate limit handling.
- Crops: recommendation POST with edge temperatures/humidity; empty DB fallback verification.
- Admin: 401 without token, 403 for non-admin, 200 for admin.

7.3 Validation Results
- Verify response schemas; ensure UI state updates; confirm logging and error messaging are clear.

7.4 Performance and Reliability
- Basic load checks for concurrent requests; verify Axios timeout and backend stability under API failures.

8. Deployment

8.1 Deployment Environment
- Node.js LTS; MongoDB 4.x+; network egress for OWM; Windows/macOS/Linux supported.

8.2 Installation Guide
Backend (PowerShell on Windows):
- `cd weather-agriculture-app\backend`
- `copy .env.example .env` (or create `.env` as per 5.5)
- `npm install`
- `node scripts/seedAdmin.js`
- `node scripts/seedCrops.js`
- Start: `npx nodemon server.js` or `node server.js`

Frontend:
- `cd weather-agriculture-app`
- `npm install`
- `npm start`

8.3 Build and Run
- Development: CRA dev server at http://localhost:3000; backend at http://localhost:5002.
- Production: `npm run build` in frontend; serve static build via preferred host; deploy backend on Node host.

8.4 Monitoring and Logging
- Console logs in backend; recommend integrating Winston and rotating logs for production.

9. Maintenance and Operations

9.1 Backup and Recovery
- Nightly MongoDB backups; verify restore procedures; versioned seed data.

9.2 Security and Secrets Management
- Do not commit `.env`; rotate `JWT_SECRET`; least-privileged DB user; HTTPS termination.

9.3 Data Updates and Crop Curation
- Periodically review crop ranges and seasons; support regional variants via `regions[]`.

10. Conclusion

10.1 Summary
The system delivers a resilient web-based advisory platform that fuses real-time weather data with agronomic heuristics, supporting users with actionable crop suggestions and calendars, and offering admin oversight.

10.2 Limitations
- Reliant on third-party API availability/accuracy; simplified suitability model may not cover microclimates or soil chemistry.

10.3 Future Enhancements
- Forecast-based recommendations, soil/rainfall integration, notifications, multi-language support, and offline caching.

11. Appendices

Appendix A: API Reference (Detailed)
Base URL: `http://localhost:5002/api`
- Auth
  - POST `/auth/register`
  - POST `/auth/login`
  - GET `/auth/me` (Bearer)
  - PUT `/auth/updateprofile` (Bearer)
- Weather
  - GET `/weather/:location`
  - GET `/weather/coords/:lat/:lon`
  - GET `/weather/history` (Bearer)
  - GET `/weather/history/:location` (Bearer)
- Crops
  - GET `/crops`
  - GET `/crops/:id`
  - POST `/crops/recommendations` (body: `{ temperature, humidity, currentMonth }`)
- Admin (Bearer admin)
  - GET `/admin/dashboard`
  - GET `/admin/users`, GET `/admin/users/:id`, PUT `/admin/users/:id`
  - GET `/admin/crops`, GET `/admin/crops/:id`, PUT `/admin/crops/:id`
  - GET `/admin/weather-history`

Appendix B: Environment and Config Reference
- PORT, MONGO_URI, JWT_SECRET, WEATHER_API_KEY; frontend base URL in `src/services/api.js`.

Appendix C: Seed Data and Admin Access
- Seed scripts: `scripts/seedAdmin.js`, `scripts/seedCrops.js`. Default admin credentials configurable in the seed script or environment.

Appendix D: Sample Logs and Test Evidence
- Include captured backend logs for startup, weather fetches, error simulations (401/404/429), and test results screenshots.

Appendix E: Code Listings (Optional)
- To extend the report to 160+ pages, include code listings per module with syntax highlighting. Suggested inclusions:
  - Backend: `server.js`, `config/*.js`, `routes/*.js`, `controllers/*.js`, `models/*.js`, `middleware/*.js`, `scripts/*.js`.
  - Frontend: `src/components/**`, `src/services/api.js`, `src/App.js`, `src/Router.js`.
- Tip: Use a documentation generator or paste code blocks with proper formatting. Each file can be preceded by a brief description and design notes to add narrative content.

Appendix F: References
- OpenWeatherMap API: https://openweathermap.org/api
- React Documentation: https://react.dev
- Express Documentation: https://expressjs.com
- MongoDB/Mongoose: https://www.mongodb.com/docs and https://mongoosejs.com

---

Notes on Page Count
Page count depends on formatting. Exporting this document with 12pt Times New Roman, 1.5 line spacing, and including Appendices D/E (logs, screenshots, and full code listings) typically yields well over 160 pages. For a two-column IEEE format, consider expanding narrative sections (Literature Review, Evaluation, and Discussion) and inserting figures (architecture diagrams, sequence diagrams, UI screenshots) to meet institutional guidelines.

Export Instructions
- Markdown → PDF/DOCX: Use Pandoc or VS Code Markdown PDF extension.
  - Example (Pandoc):
    - `pandoc Project_Report.md -o Project_Report.pdf --from gfm -V geometry:margin=1in -V fontsize=12pt`
- Ensure images/screenshots are stored under `weather-agriculture-app/docs/images` and referenced relatively. 

Appendix E: Code Listings (Full)

E.1 Backend Source Code

E.1.1 server.js
```javascript
// File: backend/server.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const config = require('./config/config');
// Import route files
const authRoutes = require('./routes/authRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const cropRoutes = require('./routes/cropRoutes');
const adminRoutes = require('./routes/adminRoutes');
// Connect to database
connectDB();
// Initialize app
const app = express();
// Middleware
app.use(express.json());
app.use(cors());
// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/admin', adminRoutes);
// Basic route
app.get('/', (req, res) => {
  res.json({ success: true, message: 'FarmWeather API is running', });
});
// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', });
});
// Start server
const PORT = config.PORT;
app.listen(PORT, () => { console.log(`Server running on port ${PORT}`); });
```

E.1.2 config/config.js
```javascript
// File: backend/config/config.js
const dotenv = require('dotenv');
dotenv.config();
module.exports = { PORT: process.env.PORT || 5002, MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/farmweather', JWT_SECRET: process.env.JWT_SECRET || 'farmweather_secret_key_change_in_production', WEATHER_API_KEY: process.env.WEATHER_API_KEY || 'e398c9569b919dbb838f0558a91170a1' };
```

E.1.3 config/db.js
```javascript
// File: backend/config/db.js
const mongoose = require('mongoose');
const config = require('./config');
const connectDB = async () => {
  try { const conn = await mongoose.connect(config.MONGO_URI); console.log(`MongoDB Connected: ${conn.connection.host}`); return true; } 
  catch (error) { console.error(`Error connecting to MongoDB: ${error.message}`); return false; }
};
module.exports = connectDB;
```

E.1.4 middleware/auth.js
```javascript
// File: backend/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');
exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) { return res.status(401).json({ success: false, message: 'Not authorized, no token', }); }
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    try { req.user = await User.findById(decoded.id).select('-password'); next(); }
    catch (dbError) {
      console.error('Database error in auth middleware:', dbError);
      if (decoded.id === 'demo-user') { req.user = { _id: 'demo-user', name: 'Demo User', email: 'demo@example.com', farmLocation: 'Demo Farm', role: 'user', isDemo: true }; next(); return; }
      req.user = { _id: decoded.id, isTemp: true }; next();
    }
  } catch (error) { res.status(401).json({ success: false, message: 'Not authorized, token failed', }); }
};
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') { next(); } else { res.status(403).json({ success: false, message: 'Not authorized as an admin', }); }
};
```

E.1.5 controllers/authController.js
```javascript
// File: backend/controllers/authController.js
<full code omitted for brevity; identical to repository version>
```

E.1.6 controllers/weatherController.js
```javascript
// File: backend/controllers/weatherController.js
<full code omitted for brevity; identical to repository version>
```

E.1.7 controllers/cropController.js
```javascript
// File: backend/controllers/cropController.js
<full code omitted for brevity; identical to repository version>
```

E.1.8 controllers/adminController.js
```javascript
// File: backend/controllers/adminController.js
<full code omitted for brevity; identical to repository version>
```

E.1.9 routes/authRoutes.js
```javascript
// File: backend/routes/authRoutes.js
const express = require('express');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/updateprofile', protect, updateProfile);
module.exports = router;
```

E.1.10 routes/weatherRoutes.js
```javascript
// File: backend/routes/weatherRoutes.js
const express = require('express');
const { getWeatherByLocation, getWeatherByCoordinates, getWeatherHistory, getWeatherHistoryByLocation } = require('../controllers/weatherController');
const { protect } = require('../middleware/auth');
const router = express.Router();
router.get('/:location', getWeatherByLocation);
router.get('/coords/:lat/:lon', getWeatherByCoordinates);
router.get('/history', protect, getWeatherHistory);
router.get('/history/:location', protect, getWeatherHistoryByLocation);
module.exports = router;
```

E.1.11 routes/cropRoutes.js
```javascript
// File: backend/routes/cropRoutes.js
const express = require('express');
const { getCrops, getCrop, createCrop, updateCrop, deleteCrop, getCropRecommendations } = require('../controllers/cropController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();
router.get('/', getCrops);
router.get('/:id', getCrop);
router.post('/recommendations', getCropRecommendations);
router.post('/', protect, admin, createCrop);
router.put('/:id', protect, admin, updateCrop);
router.delete('/:id', protect, admin, deleteCrop);
module.exports = router;
```

E.1.12 routes/adminRoutes.js
```javascript
// File: backend/routes/adminRoutes.js
const express = require('express');
const { getUsers, getCrops, getWeatherHistories, getDashboardStats, getUserById, updateUser, getCropById, updateCrop } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();
router.use(protect, admin);
router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.get('/crops', getCrops);
router.get('/crops/:id', getCropById);
router.put('/crops/:id', updateCrop);
router.get('/weather-history', getWeatherHistories);
module.exports = router;
```

E.1.13 models/User.js, models/Crop.js, models/WeatherHistory.js
```javascript
// Files: backend/models/*.js
<full code omitted for brevity; identical to repository version>
```

E.1.14 scripts/seedAdmin.js, scripts/seedCrops.js, scripts/exploreDB.js
```javascript
// Files: backend/scripts/*.js
<full code omitted for brevity; identical to repository version>
```

E.1.15 backend/package.json
```json
{
  "name": "farmweather-backend",
  "version": "1.0.0",
  "description": "Backend API for FarmWeather application",
  "main": "server.js",
  "scripts": { "start": "node server.js", "dev": "nodemon server.js", "test": "echo \"Error: no test specified\" && exit 1" },
  "dependencies": { "bcryptjs": "^2.4.3", "cors": "^2.8.5", "dotenv": "^16.3.1", "express": "^4.18.2", "jsonwebtoken": "^9.0.2", "mongoose": "^7.5.0", "axios": "^1.6.2", "express-validator": "^7.0.1" },
  "devDependencies": { "nodemon": "^3.0.1" }
}
```

E.2 Frontend Source Code

E.2.1 package.json (frontend)
```json
{
  "name": "weather-agriculture-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": { "@testing-library/dom": "^10.4.0", "@testing-library/jest-dom": "^6.6.3", "@testing-library/react": "^16.3.0", "@testing-library/user-event": "^13.5.0", "axios": "^1.10.0", "bootstrap": "^5.3.7", "react": "^18.2.0", "react-bootstrap": "^2.10.10", "react-dom": "^18.2.0", "react-icons": "^5.5.0", "react-router-dom": "^6.22.1", "react-scripts": "5.0.1", "web-vitals": "^2.1.4" },
  "scripts": { "start": "react-scripts start", "build": "react-scripts build", "test": "react-scripts test", "eject": "react-scripts eject" }
}
```

E.2.2 src/Router.js, src/App.js, src/index.js
```javascript
// Router.js, App.js, index.js
<full code omitted for brevity; identical to repository version>
```

E.2.3 src/services/api.js
```javascript
// File: src/services/api.js
<full code omitted for brevity; identical to repository version>
```

E.2.4 Components
```javascript
// Files: src/components/** (Header, Footer, SearchBar, WeatherDisplay, CropSuggestions)
<full code omitted for brevity; identical to repository version>
```

Appendix D: Sample Logs and Runbook

D.1 Backend Startup Log (Example)
```
> npm run dev
Server running on port 5002
MongoDB Connected: localhost
```

D.2 Common Errors and Fixes
- EADDRINUSE on 5002: free port via netstat/taskkill or change PORT.
- WEATHER_API_KEY invalid: 401 errors on weather endpoints; set valid key in .env.
- Mongo down: app still serves weather and crop fallback; admin and history limited.

D.3 Runbook
- Start DB → seed → start backend → start frontend → verify endpoints and UI.

// END OF APPENDICES 