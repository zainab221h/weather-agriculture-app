const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  PORT: process.env.PORT || 5002,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/farmweather',
  JWT_SECRET: process.env.JWT_SECRET || 'farmweather_secret_key_change_in_production',
  WEATHER_API_KEY: process.env.WEATHER_API_KEY || 'e398c9569b919dbb838f0558a91170a1'
}; 