#!/bin/bash

echo "Starting Tic-Tac-Toe in SIMPLE MODE (without MongoDB/Redis)..."
echo
echo "This mode uses in-memory storage for testing purposes."
echo "User accounts and game statistics will not persist."
echo
echo "Backend will run on: http://localhost:3001"
echo "Frontend will run on: http://localhost:5173"
echo
echo "Press Ctrl+C to stop both servers"
echo

# The app is designed to fallback to in-memory storage if MongoDB/Redis are not available
npm run dev
