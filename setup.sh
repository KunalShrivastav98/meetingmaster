#!/bin/bash

# MeetingMaster Setup Script
echo "🚀 Setting up MeetingMaster..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB or use Docker."
fi

# Setup server
echo "📦 Installing server dependencies..."
cd server
npm install

# Copy environment file
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created server .env file. Please update it with your configuration."
fi

cd ..

# Setup client
echo "📦 Installing client dependencies..."
cd client
npm install

# Copy environment file
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created client .env file."
fi

cd ..

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update server/.env with your MongoDB URI and JWT secret"
echo "2. Start the backend: cd server && npm run dev"
echo "3. Start the frontend: cd client && npm start"
echo ""
echo "🌐 The app will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend: http://localhost:5000"
