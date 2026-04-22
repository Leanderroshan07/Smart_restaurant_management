# 🎯 QUICK COMMAND REFERENCE

Your bot is ready. Here are all the commands you need:

---

## 🚀 START YOUR SYSTEM

### Option 1: PowerShell (Windows - Your OS)
```powershell
# Terminal 1 - Backend
cd backend
npm install
npm run dev
# Wait for: "✅ Telegram Bot initialized"

# Terminal 2 - Frontend  
cd frontend
npm run dev
# Visit: http://localhost:5173
```

### Option 2: One Command Setup
```bash
bash backend/setup-and-run.sh
```

---

## 📱 TELEGRAM BOT

Search in Telegram:
- **Bot name**: `@culinary_architect_bot`
- **Or link**: https://t.me/culinary_architect_bot

Commands:
- `/start` - Welcome & register
- `/menu` - Browse menu
- `/cart` - View cart
- `/checkout` - Place order
- `/orders` - See your orders

---

## 🧪 TEST EVERYTHING

### Check Backend is Running
```bash
curl http://localhost:5000/api/health
```

### Create Test User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@test.com",
    "phone": "555-1234",
    "password": "password123"
  }'
```

### Get Menu
```bash
curl http://localhost:5000/api/menu/items
```

### Create Test Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "items": [
      {"menuItemId": "ITEM_ID", "quantity": 2, "notes": "No onions"}
    ],
    "orderType": "delivery",
    "deliveryAddress": "123 Main St"
  }'
```

---

## 💾 DATABASE COMMANDS

### View All Users
```bash
# In MongoDB shell:
db.users.find()
```

### View All Orders
```bash
db.orders.find().sort({createdAt: -1})
```

### View Menu Items
```bash
db.menuitems.find()
```

### Delete Test Data
```bash
db.users.deleteMany({})
db.orders.deleteMany({})
```

---

## 🔧 USEFUL SCRIPTS

### Backend Health Check
```powershell
cd backend
npm run dev
# Look for these messages:
# "✅ MongoDB connected successfully"
# "✅ Telegram Bot initialized"
# "Server is running on port 5000"
```

### Test Suite
```bash
bash backend/test.sh
# Runs all API endpoint tests
```

### Setup Fresh Install
```bash
bash backend/setup-and-run.sh
```

---

## 📁 IMPORTANT FILES

```
📦 Project Root
├─ .env (⚠️ SECRET - Don't commit)
├─ backend/
│  ├─ src/
│  │  ├─ index.ts (Main server)
│  │  ├─ models/ (Database schemas)
│  │  ├─ routes/ (API endpoints)
│  │  └─ telegram/bot.ts (Bot logic)
│  └─ package.json
├─ frontend/
│  ├─ src/
│  │  ├─ App.tsx (Main app)
│  │  └─ components/
│  └─ package.json
├─ BOT_LIVE_START_HERE.md ← 📖 Read this first!
├─ TELEGRAM_BOT_SETUP.md ← Full bot guide
└─ ARCHITECTURE.md ← System design
```

---

## 🔑 YOUR BOT TOKEN

```
Token: 8785561100:AAERSJPbvctmLN-YX625ldi3EjATPn4UTnQ
Status: ✅ Configured in .env
Never share this token!
```

---

## 🎯 QUICK WORKFLOW

```
1. Start Backend
   npm run dev (in /backend folder)

2. Start Frontend
   npm run dev (in /frontend folder)

3. Open Telegram
   Search: @culinary_architect_bot

4. Send /start
   Bot registers you automatically

5. Browse Menu & Order
   Follow the bot prompts

6. Check Dashboard
   http://localhost:5173
   See your order status

7. Admin Panel (Optional)
   Add menu items, manage users
```

---

## 🐛 TROUBLESHOOTING

| Problem | Solution |
|---------|----------|
| Bot not responding | Restart backend + check logs |
| Can't find bot | Token might be wrong in .env |
| Database errors | Start MongoDB, check .env URI |
| Port already in use | Kill process on port 5000 |
| CORS errors | Check backend routes |

---

## 📞 WHAT'S RUNNING WHERE

| Component | Port | URL |
|-----------|------|-----|
| Backend API | 5000 | http://localhost:5000 |
| Frontend | 5173 | http://localhost:5173 |
| MongoDB | 27017 | mongodb://localhost:27017 |
| Telegram Bot | Cloud | @culinary_architect_bot |

---

## ✅ YOU'RE ALL SET!

Everything is configured. Just:
1. Run `npm run dev` in backend folder
2. Search `@culinary_architect_bot` in Telegram
3. Send `/start`

**Your restaurant system is LIVE! 🚀**

