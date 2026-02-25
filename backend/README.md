# FarmWeather Backend API

A RESTful API for the FarmWeather application providing authentication, weather data, and crop recommendations.

## Technologies Used

- Node.js
- Express
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt for password hashing

## Prerequisites

Before running the backend, make sure you have:

- Node.js (v14 or later)
- MongoDB installed and running (or a MongoDB Atlas account)

## Installation

1. Clone the repository (if you haven't already)
2. Navigate to the backend directory:
   ```
   cd weather-agriculture-app/backend
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Create a `.env` file in the backend directory with the following variables:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/farmweather
   JWT_SECRET=your_jwt_secret_key
   WEATHER_API_KEY=your_openweather_api_key
   ```

## Running the Backend

1. Start the development server:
   ```
   npm run dev
   ```
2. Seed the database with initial crop data:
   ```
   node scripts/seedCrops.js
   ```

## API Endpoints

### Authentication

- **Register User**: `POST /api/auth/register`
- **Login User**: `POST /api/auth/login`
- **Get Current User**: `GET /api/auth/me` (Protected)
- **Update User Profile**: `PUT /api/auth/updateprofile` (Protected)

### Weather

- **Get Weather for Location**: `GET /api/weather/:location`
- **Get Weather by Coordinates**: `GET /api/weather/coords/:lat/:lon`
- **Get Weather History**: `GET /api/weather/history` (Protected)
- **Get Weather History by Location**: `GET /api/weather/history/:location` (Protected)

### Crops

- **Get All Crops**: `GET /api/crops`
- **Get Single Crop**: `GET /api/crops/:id`
- **Get Crop Recommendations**: `POST /api/crops/recommendations`
- **Create Crop**: `POST /api/crops` (Admin Only)
- **Update Crop**: `PUT /api/crops/:id` (Admin Only)
- **Delete Crop**: `DELETE /api/crops/:id` (Admin Only)

## Authentication

Most endpoints that modify data require authentication. To authenticate, include the JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Error Handling

All endpoints return appropriate HTTP status codes and error messages in the following format:

```json
{
  "success": false,
  "message": "Error message details"
}
```

## Success Responses

Successful responses will include:

```json
{
  "success": true,
  "data": {...}  // Data related to the request
}
``` 