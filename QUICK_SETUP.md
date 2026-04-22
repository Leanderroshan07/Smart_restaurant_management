# 🚀 Smart Restaurant - Quick Setup Guide

## ✅ What We've Built

### Backend Enhancements
- ✅ User authentication with JWT (register/login)
- ✅ Three user roles: User, Manager, Admin
- ✅ Telegram bot for customer orders
- ✅ Menu management system (CRUD)
- ✅ User management for admins
- ✅ Enhanced Order model with order items
- ✅ Role-based access control

### Database Models
- ✅ **User** - Registration with roles
- ✅ **MenuItem** - Menu items with categories
- ✅ **Order** - Enhanced with user & items tracking
- ✅ Proper indexing for performance

### API Routes
- ✅ `/api/auth/*` - Authentication
- ✅ `/api/menu/*` - Menu management
- ✅ `/api/users/*` - User management
- ✅ `/api/orders/*` - Order operations

---

## 📋 Setup Steps (Follow Exactly)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
npm install node-telegram-bot-api jsonwebtoken bcrypt
npm install -D @types/node-telegram-bot-api @types/bcrypt
```

### Step 2: Create `.env` File in Backend Root
```bash
# Create file: backend/.env
```

Add this content:
```
MONGODB_URI=mongodb://localhost:27017/smart_restaurant
JWT_SECRET=your_secret_key_here_change_this_in_production
TELEGRAM_BOT_TOKEN=paste_your_telegram_bot_token_here
PORT=5000
NODE_ENV=development
```

### Step 3: Get Telegram Bot Token
1. Open Telegram app
2. Search for **@BotFather**
3. Type `/newbot`
4. Give your bot a name: `The Culinary Architect Bot`
5. Give it a username: `culinary_architect_bot` (must be unique)
6. Copy the token and paste in `.env`

Example token format: `5839288913:AAHbk2Ks1B8jV8f5q6r7s8t9u0v1w2x3y4z`

### Step 4: Start MongoDB
```bash
# If using MongoDB locally
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your connection string
```

### Step 5: Start Backend Server
```bash
cd backend
npm run dev
```

You should see:
```
✅ Telegram Bot initialized
Server is running on port 5000
MongoDB connected successfully
```

### Step 6: Test Telegram Bot
1. Open Telegram
2. Search for your bot username: `@culinary_architect_bot`
3. Type `/start`
4. You should see menu options

### Step 7: Start Frontend Dev Server
```bash
cd frontend
npm run dev
```

---

## 🧪 Testing the System

### Test 1: Bot Order Flow
1. Message bot: `/start`
2. Click: "🍽️ View Menu"
3. Click: "Mains"
4. Click: Add item
5. Go to cart: "🛒 Cart"
6. Checkout: "✅ Checkout"

### Test 2: Admin Management
```bash
# Create admin user via API
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@restaurant.local",
    "phone": "9876543210",
    "password": "admin123",
    "role": "admin"
  }'
```

### Test 3: Add Menu Item
```bash
# Get token from login response above
curl -X POST http://localhost:5000/api/menu/items \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Grilled Salmon",
    "description": "Fresh Atlantic salmon with lemon butter",
    "category": "Mains",
    "price": 34.99
  }'
```

---

## 🎯 Frontend Update Checklist

The frontend needs these updates (to be done next):

- [ ] Create Login page with role selection
- [ ] Create User home page (orders via bot)
- [ ] Create Manager dashboard (existing widgets)
- [ ] Create Admin panel
  - [ ] Menu Management page
  - [ ] User Management page
  - [ ] Settings page
- [ ] Add role-based routing
- [ ] Integrate authentication context
- [ ] Add API interceptor for JWT token
- [ ] WebSocket integration for real-time updates

---

## 🔑 API Login Response Example

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@restaurant.local",
    "role": "admin"
  }
}
```

---

## 📱 Telegram Bot User Journey

```
User → /start
   ↓
Bot registers/logs in user
   ↓
Shows menu: 🍽️ | 🛒 | 📦
   ↓
User clicks 🍽️ View Menu
   ↓
Bot shows categories (Mains, Appetizers, etc.)
   ↓
User selects category
   ↓
Bot lists items with prices
   ↓
User clicks item to add to cart
   ↓
Item added, user can add more or checkout
   ↓
Checkout: Order saved to database
   ↓
Confirmation message + Order ID
   ↓
Admin notified of new order
   ↓
Manager can update status in dashboard
   ↓
User gets status updates in Telegram
```

---

## 🚨 Common Issues & Solutions

### Issue 1: "TELEGRAM_BOT_TOKEN not defined"
**Solution**: Check `.env` file has `TELEGRAM_BOT_TOKEN=xxx`

### Issue 2: MongoDB connection error
**Solution**: 
- Ensure MongoDB is running
- Check connection string in `.env`
- Try `mongodb://localhost:27017/smart_restaurant`

### Issue 3: Bot not responding to commands
**Solution**:
- Verify bot token is correct
- Restart server with `npm run dev`
- Check server logs

### Issue 4: CORS errors in frontend
**Solution**:
- Backend already has CORS enabled
- Ensure frontend calls correct API URL
- Check network tab in browser dev tools

---

## 📊 Database Queries (Optional Testing)

###Test data in MongoDB:
```javascript
// Add sample menu items
db.menuitems.insertMany([
  {
    name: "Grilled Chicken",
    description: "Farm fresh chicken breast",
    category: "Mains",
    price: 18.99,
    isAvailable: true,
    isActive: true,
    createdBy: "admin_id"
  },
  {
    name: "Caesar Salad",
    description: "Classic Caesar with croutons",
    category: "Appetizers",
    price: 9.99,
    isAvailable: true,
    isActive: true,
    createdBy: "admin_id"
  }
]);
```

---

## ✨ Features Summary

| Feature | User | Manager | Admin |
|---------|------|---------|-------|
| View Menu | ✅ (Bot) | ❌ | ✅ |
| Place Orders | ✅ (Bot) | ❌ | ✅ |
| View Dashboard | ❌ | ✅ | ✅ |
| Manage Tables | ❌ | ✅ | ✅ |
| Update Orders | ❌ | ✅ | ✅ |
| Billing | ❌ | ✅ | ✅ |
| Add Menu Items | ❌ | ❌ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |
| View Analytics | ❌ | ✅ | ✅ |

---

## 🎓 Next Steps After Setup

1. **Test everything works** - Follow testing section above
2. **Build Frontend Login** - Create authentication UI
3. **Implement Role-Based Routing** - Different views per role
4. **Add Real-time Updates** - WebSocket integration
5. **Deploy to Production** - Cloud hosting

---

## 💡 Pro Tips

- Keep `.env` file secret, add to `.gitignore`
- Test bot locally first before deploying
- Use Postman for API testing: https://www.postman.com
- Monitor bot logs: Check server console output
- Backup MongoDB regularly in production

---

**Ready to start? Run `npm run dev` in backend and test via Telegram! 🚀**
