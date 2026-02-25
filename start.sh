#!/bin/bash

# Colors for terminal output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Starting FarmWeather Application ===${NC}"

# Start Backend Server
echo -e "${BLUE}Starting backend server...${NC}"
cd backend
# Check if node_modules exists, if not, install dependencies
if [ ! -d "node_modules" ]; then
  echo -e "${BLUE}Installing backend dependencies...${NC}"
  npm install
fi
# Start backend server in the background
npm run dev &
BACKEND_PID=$!
echo -e "${GREEN}Backend server started with PID: $BACKEND_PID${NC}"

# Wait a moment for backend to initialize
sleep 2

# Go back to the root directory and start frontend
echo -e "${BLUE}Starting frontend server...${NC}"
cd ..
# Check if node_modules exists, if not, install dependencies
if [ ! -d "node_modules" ]; then
  echo -e "${BLUE}Installing frontend dependencies...${NC}"
  npm install
fi
# Start frontend server
npm start

# Kill backend process when the script is terminated
trap "kill $BACKEND_PID" EXIT 