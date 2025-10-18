#!/bin/bash

echo "Setting up Tic-Tac-Toe development environment..."
echo

# Create environment files
echo "Creating environment files..."

# Backend environment
cat > backend/.env << EOF
# Server Configuration
PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=dev-secret-key-change-in-production-12345
JWT_EXPIRES_IN=7d

# MongoDB Configuration (using in-memory for development)
MONGODB_URI=mongodb://localhost:27017/tictactoe

# Redis Configuration (using in-memory for development)
REDIS_URL=redis://localhost:6379

# CORS Configuration
FRONTEND_URL=http://localhost:5173
EOF

# Frontend environment
cat > frontend/.env << EOF
# API Configuration
VITE_API_URL=http://localhost:3001
EOF

echo "Environment files created!"
echo

# Install dependencies
echo "Installing dependencies..."
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo
echo "Setup complete!"
echo
echo "To start the development servers:"
echo "  npm run dev"
echo
echo "Or start them individually:"
echo "  Backend:  npm run dev:backend"
echo "  Frontend: npm run dev:frontend"
echo
echo "Make sure MongoDB and Redis are running on your system!"
