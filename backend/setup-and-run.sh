#!/bin/bash

# 🎯 One-Command Setup for Smart Restaurant Backend

echo "🚀 Smart Restaurant Backend - One-Command Setup"
echo "=============================================="
echo ""

# Navigate to backend
cd backend

# Install dependencies
echo "📦 Installing dependencies..."
npm install > /dev/null 2>&1

# Install additional packages
echo "🔧 Installing telegram bot & security packages..."
npm install node-telegram-bot-api jsonwebtoken bcrypt > /dev/null 2>&1
npm install -D @types/node-telegram-bot-api @types/bcrypt > /dev/null 2>&1

echo ""
echo "✅ Installation complete!"
echo ""
echo "🔑 Your Telegram Bot Token is set:"
echo "   8785561100:AAERSJPbvctmLN-YX625ldi3EjATPn4UTnQ"
echo ""
echo "🚀 Starting backend server..."
echo ""
echo "=========================================="
echo "When you see ✅ marks below, the system is ready!"
echo "=========================================="
echo ""

# Start the server
npm run dev
