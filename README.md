# FarmWeather - Weather and Agriculture Application

FarmWeather is a full-stack application designed to help farmers make climate-smart decisions by providing real-time weather data and crop recommendations based on current conditions.

## Features

- Real-time weather information for any location
- Current location weather using geolocation
- Crop recommendations based on current weather conditions
- Planting and harvesting calendar
- User authentication and profiles
- Save favorite locations and preferred crops
- Historical weather data tracking

## Technology Stack

### Frontend
- React.js
- Bootstrap & React Bootstrap
- Axios for API requests
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB & Mongoose
- JWT Authentication
- OpenWeatherMap API integration

## Prerequisites

Before running the application, make sure you have:

- Node.js (v14 or later)
- MongoDB installed and running (or a MongoDB Atlas account)
- npm or yarn package manager

## Installation

1. Clone the repository
   ```
   git clone <repository-url>
   cd weather-agriculture-app
   ```

2. Install dependencies for both frontend and backend
   ```
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   cd ..
   ```

3. Configure environment variables
   - Create a `.env` file in the backend directory
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/farmweather
   JWT_SECRET=your_jwt_secret_key
   WEATHER_API_KEY=your_openweather_api_key
   ```

4. Seed the database with initial crop data
   ```
   cd backend
   node scripts/seedCrops.js
   cd ..
   ```

## Running the Application

### Running with start script (Recommended)
```
# Make the start script executable (if not already)
chmod +x start.sh

# Run the application
./start.sh
```

### Running manually
```
# Terminal 1 - Start the backend server
cd backend
npm run dev

# Terminal 2 - Start the frontend server
cd ..
npm start
```

The application will be accessible at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- **Register User**: `POST /api/auth/register`
- **Login User**: `POST /api/auth/login`
- **Get Current User**: `GET /api/auth/me`
- **Update User Profile**: `PUT /api/auth/updateprofile`

### Weather
- **Get Weather for Location**: `GET /api/weather/:location`
- **Get Weather by Coordinates**: `GET /api/weather/coords/:lat/:lon`
- **Get Weather History**: `GET /api/weather/history`
- **Get Weather History by Location**: `GET /api/weather/history/:location`

### Crops
- **Get All Crops**: `GET /api/crops`
- **Get Single Crop**: `GET /api/crops/:id`
- **Get Crop Recommendations**: `POST /api/crops/recommendations`
- **Create Crop**: `POST /api/crops`
- **Update Crop**: `PUT /api/crops/:id`
- **Delete Crop**: `DELETE /api/crops/:id`

## License

This project is licensed under the MIT License.
