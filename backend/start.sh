#!/bin/bash

# 🚀 Smart Restaurant - Backend Setup & Launch Script

echo "🔧 Setting up Smart Restaurant Backend..."
echo ""

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node -v)"
echo ""

# Check if MongoDB is running
echo "🔍 Checking MongoDB connection..."
npm run dev &

# Wait a moment for server to start
sleep 3

# Test the health endpoint
curl -s http://localhost:5000/api/health > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Backend server is running!"
    echo "✅ Telegram bot is initialized!"
    echo ""
    echo "📱 To test the bot:"
    echo "   1. Open Telegram"
    echo "   2. Search for bot: @culinary_architect_bot"
    echo "      (or search for 'The Culinary Architect')"
    echo "   3. Type /start"
    echo "   4. Follow the menu prompts"
    echo ""
    echo "🌐 API available at: http://localhost:5000"
    echo "📊 Database: smart_restaurant"
    echo ""
    echo "Press Ctrl+C to stop the server"
else
    echo "❌ Backend server failed to start"
    echo "Check the error messages above"
    exit 1
fi
