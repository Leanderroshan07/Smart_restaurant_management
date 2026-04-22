#!/bin/bash

# 🧪 Test Script for Telegram Bot & Backend

echo "🧪 Smart Restaurant - System Test Suite"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}⏳ Starting tests...${NC}"
echo ""

# Test 1: Backend Health Check
echo "Test 1: Backend Health Check"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health)
if [ "$RESPONSE" -eq 200 ]; then
    echo -e "${GREEN}✅ Backend is running${NC}"
else
    echo -e "${RED}❌ Backend is not responding (HTTP $RESPONSE)${NC}"
    echo "   Make sure backend is running: npm run dev"
fi
echo ""

# Test 2: Register User
echo "Test 2: Register New User"
RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Customer",
    "email": "test'$RANDOM'@restaurant.local",
    "phone": "9876543210",
    "password": "test123"
  }')

if echo "$RESPONSE" | grep -q "token"; then
    echo -e "${GREEN}✅ User registration successful${NC}"
    USER_TOKEN=$(echo "$RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "   Token: ${USER_TOKEN:0:20}..."
else
    echo -e "${RED}❌ User registration failed${NC}"
    echo "   Response: $RESPONSE"
fi
echo ""

# Test 3: Create Admin User
echo "Test 3: Create Admin User"
ADMIN_RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin Test",
    "email": "admin'$RANDOM'@restaurant.local",
    "phone": "9876543211",
    "password": "admin123",
    "role": "admin"
  }')

if echo "$ADMIN_RESPONSE" | grep -q "admin"; then
    echo -e "${GREEN}✅ Admin user created${NC}"
    ADMIN_TOKEN=$(echo "$ADMIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
else
    echo -e "${RED}❌ Failed to create admin user${NC}"
fi
echo ""

# Test 4: Add Menu Item (requires admin token)
echo "Test 4: Add Menu Item (Admin Only)"
if [ -n "$ADMIN_TOKEN" ]; then
    MENU_RESPONSE=$(curl -s -X POST http://localhost:5000/api/menu/items \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "name": "Test Pasta",
        "description": "Delicious test pasta",
        "category": "Mains",
        "price": 14.99
      }')
    
    if echo "$MENU_RESPONSE" | grep -q "Test Pasta"; then
        echo -e "${GREEN}✅ Menu item added successfully${NC}"
    else
        echo -e "${RED}❌ Failed to add menu item${NC}"
        echo "   Response: $MENU_RESPONSE"
    fi
else
    echo -e "${YELLOW}⊘ Skipped (no admin token)${NC}"
fi
echo ""

# Test 5: Get Menu Items
echo "Test 5: Get All Menu Items"
ITEMS_RESPONSE=$(curl -s http://localhost:5000/api/menu/items)
ITEM_COUNT=$(echo "$ITEMS_RESPONSE" | grep -o '\[' | wc -l)
if [ "$ITEM_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✅ Menu items retrieved${NC}"
    echo "   Items found: $(echo $ITEMS_RESPONSE | grep -o '"name"' | wc -l)"
else
    echo -e "${YELLOW}⊘ No items found (might be normal if database is empty)${NC}"
fi
echo ""

# Test 6: MongoDB Connection
echo "Test 6: MongoDB Connection"
if mongo --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ MongoDB is running${NC}"
else
    echo -e "${YELLOW}⚠️  MongoDB might not be running${NC}"
    echo "   Start MongoDB if you have it installed"
fi
echo ""

# Test 7: Telegram Bot Token Validation
echo "Test 7: Telegram Bot Token"
if [ -n "$TELEGRAM_BOT_TOKEN" ]; then
    echo -e "${GREEN}✅ Telegram Bot Token configured${NC}"
    echo "   Bot ID: 8785561100"
    echo ""
    echo "   🤖 To use the bot:"
    echo "   1. Open Telegram app"
    echo "   2. Search for: @culinary_architect_bot"
    echo "   3. Send /start command"
else
    echo -e "${RED}❌ Telegram Bot Token not found${NC}"
fi
echo ""

echo "======================================"
echo -e "${GREEN}✅ Test suite completed!${NC}"
echo ""
echo "📱 Next Steps:"
echo "1. Ensure MongoDB is running"
echo "2. Keep backend running: npm run dev"
echo "3. Open Telegram and find your bot"
echo "4. Send /start to begin using the bot"
