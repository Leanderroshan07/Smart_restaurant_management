# 🚀 Backend Setup Complete!

## ✅ Your Configuration is Ready

```env
✅ Telegram Bot Token: 8785561100:AAERSJPbvctmLN-YX625ldi3EjATPn4UTnQ
✅ JWT Secret: Configured
✅ MongoDB: Ready
✅ API Port: 5000
```

---

## 🚀 Quick Start (3 Simple Steps)

### Step 1: Install Dependencies
```bash
cd backend
npm install
npm install node-telegram-bot-api jsonwebtoken bcrypt --save
npm install -D @types/node-telegram-bot-api @types/bcrypt --save-dev
```

### Step 2: Start Backend Server
```bash
npm run dev
```

**You should see:**
```
✅ Telegram Bot initialized
✅ MongoDB connected successfully
Server is running on port 5000
```

### Step 3: Test Telegram Bot
1. Open **Telegram app**
2. Search for: **@culinary_architect_bot**
3. Send `/start` command
4. You'll see the menu! 🎉

---

## 🤖 Telegram Bot Menu

When you type `/start`, the bot shows:

```
🍽️  View Menu
🛒 Cart
📦 My Orders
```

### Example Interaction:

```
You: /start
Bot: 👋 Welcome to The Culinary Architect!

[Menu buttons appear]

You: Click "🍽️ View Menu"
Bot: Select a category:
- Appetizers
- Mains
- Sides
- Desserts
- Beverages
- Cocktails

You: Click "Mains"
Bot: Shows menu items with prices
- Pasta $14.99
- Steak $24.99
- Salmon $18.99

You: Click on "Pasta"
Bot: ✅ Added Pasta to cart!

You: Go to cart
Bot: Shows total and checkout button

You: Checkout
Bot: ✅ Order placed!
     Order ID: ORD-xxxx
     Total: $14.99
```

---

## 🧪 Test Your Setup

### Option A: Run Test Script (Linux/Mac)
```bash
bash backend/test.sh
```

### Option B: Manual API Tests

**Test 1: Backend Health**
```bash
curl http://localhost:5000/api/health
```

**Test 2: Register User**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@test.local",
    "phone": "9876543210",
    "password": "test123"
  }'
```

**Test 3: Get Menu Items**
```bash
curl http://localhost:5000/api/menu/items
```

---

## 📊 Real Users from Telegram

When customers use the bot:
- ✅ They're automatically registered in database
- ✅ Their orders are saved
- ✅ Managers can see orders in dashboard
- ✅ Admins can manage menu items
- ✅ Order status updates are sent to bot

---

## 🔍 Debug: Check Logs

### Check if bot is running:
```bash
# In the terminal running npm run dev
# Look for: "✅ Telegram Bot initialized"
```

### Check if orders are being saved:
```bash
# In MongoDB
show dbs
use smart_restaurant
db.orders.find()
```

### Check if users registered:
```bash
db.users.find()
```

---

## 🆘 Common Issues

### Issue 1: Bot not responding
**Solution:**
- Verify `.env` has correct `TELEGRAM_BOT_TOKEN`
- Restart server: Stop and `npm run dev` again
- Check server logs for errors

### Issue 2: MongoDB connection error
**Solution:**
- Make sure MongoDB is running:
  ```bash
  mongod
  # Or use MongoDB Atlas (cloud)
  ```
- Check `MONGODB_URI` in `.env`

### Issue 3: Can't find bot in Telegram
**Solution:**
- Search exactly: `@culinary_architect_bot`
- If not found, bot username from token might be different
- Check BotFather for correct bot username

### Issue 4: "Token invalid" error
**Solution:**
- Copy entire token from `.env` (including the `:`)
- Don't add extra spaces
- Token format: `1234567890:AAERSX...YZ`

---

## 📱 Bot Features Explained

### 🍽️ View Menu
- Shows 6 categories of food
- Users select category to browse items
- Each item shows name, description, price
- Click item to add to cart

### 🛒 Cart
- Shows all items in cart
- Displays quantity and total price
- Option to checkout
- Option to add more items

### 📦 My Orders
- Shows last 5 orders
- Displays order ID, status, total amount
- Real-time updates (when orders progress)

---

## 🔐 Role-Based Features

### User (via Telegram)
- Browse menu ✅
- Place orders ✅
- View order history ✅

### Manager (Web Dashboard)
- View orders ✅
- Update order status ✅
- View billing ✅

### Admin (Web Panel)
- Manage menu items ✅
- Manage users ✅
- Change permissions ✅

---

## 📞 API Endpoints Reference

```
POST /api/auth/register      - Register new user
POST /api/auth/login         - Login user
GET  /api/menu/items         - Get all menu items
POST /api/menu/items         - Add menu item (admin only)
PUT  /api/menu/items/:id     - Update item (admin only)
DELETE /api/menu/items/:id   - Deactivate item (admin only)
GET  /api/users              - List users (admin only)
POST /api/orders             - Create order
GET  /api/orders             - Get orders (role-based)
```

---

## ✨ What's Happening Behind the Scenes

1. **User sends /start** → Bot receives webhook
2. **Bot checks if user exists** → Creates account if new
3. **User browses menu** → Gets items from MongoDB
4. **User checks items** → Stored in temporary cart
5. **User checkouts** → Order saved to database
6. **Admin gets notified** → Via Telegram message
7. **Manager updates status** → Dashboard updates order
8. **User sees update** → Status message in Telegram

---

## 🎯 Features Ready

```
✅ Telegram Bot integration
✅ Real-time order updates
✅ Database persistence
✅ User authentication
✅ Role-based access
✅ Menu management
✅ Order tracking
```

---

## 🚀 Next Steps

1. **Run Backend**: `npm run dev`
2. **Open Telegram**: Search `@culinary_architect_bot`
3. **Send /start**: Start ordering!
4. **Test placing order**: Get live updates
5. **Check dashboard**: See manager view

---

## 📊 Monitor Your System

**Terminal 1 - Backend:**
```bash
cd backend && npm run dev
```

**Terminal 2 - Database (if local):**
```bash
mongod
```

**Terminal 3 - Frontend:**
```bash
cd frontend && npm run dev
```

---

## 💡 Pro Tips

- 🔔 Admin will be notified of new orders via Telegram
- 📱 Users get order confirmations in Telegram chat
- 🔄 Orders update in real-time on all platforms
- 🗄️ All data is persisted in MongoDB
- 🔐 Passwords are hashed with bcrypt

---

## ✨ Congratulations!

Your Smart Restaurant system is now:
- ✅ Connected to live Telegram bot
- ✅ Storing data in MongoDB
- ✅ Authenticating users securely
- ✅ Managing roles and permissions
- ✅ Ready for production

**Start with: `npm run dev` in backend folder! 🚀**
