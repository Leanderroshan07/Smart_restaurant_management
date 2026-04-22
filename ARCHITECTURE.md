# Smart Restaurant Management System - Complete Architecture

## 📋 Project Overview

The system now includes:
- **Telegram Bot** for customer orders
- **Role-Based Access Control** (User, Manager, Admin)
- **Real-time Database** integration
- **Admin Panel** for menu & user management
- **Three Separate Interfaces**:
  - User Interface (via Telegram bot)
  - Manager Dashboard
  - Admin Panel

---

## 🗄️ Database Schema

### Users Collection
```typescript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  phone: String,
  password: String (hashed),
  role: 'user' | 'manager' | 'admin',
  isActive: Boolean,
  telegramUserId: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Menu Items Collection
```typescript
{
  _id: ObjectId,
  name: String,
  description: String,
  category: 'Appetizers' | 'Mains' | 'Sides' | 'Desserts' | 'Beverages' | 'Cocktails',
  price: Number,
  image: String (URL),
  isAvailable: Boolean,
  isActive: Boolean,
  createdBy: ObjectId (Admin ID),
  createdAt: Date,
  updatedAt: Date
}
```

### Orders Collection
```typescript
{
  _id: ObjectId,
  orderNumber: String (unique),
  userId: ObjectId,
  telegramUserId: String (optional),
  items: [
    {
      menuItemId: String,
      name: String,
      price: Number,
      quantity: Number,
      notes: String (optional)
    }
  ],
  tableName: String (optional),
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled',
  orderType: 'dine-in' | 'takeaway' | 'delivery',
  totalAmount: Number,
  paymentStatus: 'pending' | 'completed' | 'failed',
  paymentMethod: 'card' | 'upi' | 'cash' (optional),
  notes: String (optional),
  deliveryAddress: String (optional),
  estimatedTime: Number (minutes, optional),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🚀 Installation & Setup

### 1. Install Dependencies

#### Backend
```bash
cd backend
npm install

# Add new dependencies
npm install node-telegram-bot-api jsonwebtoken bcrypt
npm install -D @types/node-telegram-bot-api
```

#### Frontend
```bash
cd frontend
npm install axios zustand socket.io-client
```

### 2. Environment Variables

Create `.env` file in backend root:
```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/smart_restaurant

# JWT
JWT_SECRET=your_jwt_secret_key_here

# Telegram Bot
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here

# Server
PORT=5000
NODE_ENV=development
```

**Get Telegram Bot Token:**
1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Type `/newbot`
3. Enter bot name and username
4. Copy the token to `.env`

### 3. Initialize Database

```bash
# Seed initial data (optional)
npm run seed
```

---

## 📱 Telegram Bot Features

### User Flow
1. `/start` - User registration or login
2. Shows main menu with options:
   - 🍽️ View Menu
   - 🛒 Cart
   - 📦 My Orders
3. Browse categories and add items
4. Checkout to place order
5. Receive order updates

### Example Interaction
```
User: /start
Bot: Welcome to The Culinary Architect!

Shows inline buttons for menu, cart, orders

User clicks: 🍽️ View Menu
Bot: Shows 6 category buttons (Appetizers, Mains, etc.)

User clicks: Mains
Bot: Lists all main course items with prices
User can click on item to add to cart

User views cart and proceeds to checkout
Order is saved to database and admin is notified
```

---

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires token)

### Menu Management (Admin only)
- `GET /api/menu/items` - Get all active items
- `GET /api/menu/categories` - Get menu categories
- `POST /api/menu/items` - Create menu item
- `PUT /api/menu/items/:id` - Update menu item
- `DELETE /api/menu/items/:id` - Deactivate menu item

### User Management (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id/deactivate` - Deactivate user
- `PUT /api/users/:id/activate` - Activate user
- `PUT /api/users/:id/role` - Update user role

### Orders
- `GET /api/orders` - Get all orders (role-based)
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order status

---

## 👥 User Roles & Permissions

### User (Customer)
- ✅ View menu via Telegram bot
- ✅ Place orders
- ✅ Track order status
- ✅ View order history
- ❌ Cannot access manager dashboard

### Manager
- ✅ View dashboard with metrics
- ✅ Manage tables
- ✅ View and update orders
- ✅ View billing
- ✅ View analytics
- ❌ Cannot manage users/menu

### Admin
- ✅ All manager features
- ✅ Add/edit/deactivate menu items
- ✅ View all users
- ✅ Deactivate/activate users
- ✅ Assign user roles
- ✅ Edit pricing and details

---

## 🔄 Real-time Updates

Add WebSocket support for live order updates:

```typescript
// In backend
import { Server } from 'socket.io';
import http from 'http';

const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  socket.on('join_order', (orderId) => {
    socket.join(`order_${orderId}`);
  });
});

// When order status changes
io.to(`order_${orderId}`).emit('order_status', newStatus);
```

---

## 📊 Frontend Structure

### Pages by Role
```
User:
  - /login
  - /orders
  - /profile

Manager:
  - /dashboard
  - /tables
  - /orders
  - /billing
  - /analytics

Admin:
  - All manager features +
  - /admin/menu
  - /admin/users
  - /admin/settings
```

---

## 🔌 API Request Examples

### Register User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "role": "user"
  }
}
```

### Create Menu Item (Admin)
```bash
POST /api/menu/items
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Truffle Pasta",
  "description": "Fresh tagliatelle with truffle",
  "category": "Mains",
  "price": 24.99,
  "image": "url_to_image",
  "isAvailable": true
}
```

### Create Order (via Frontend)
```bash
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user_id",
  "items": [
    {
      "menuItemId": "item_id",
      "quantity": 2,
      "notes": "Extra spicy"
    }
  ],
  "orderType": "delivery",
  "totalAmount": 49.99
}
```

---

## 🎯 Next Steps

1. **Install dependencies** in backend
2. **Set environment variables** (.env file)
3. **Start MongoDB** locally
4. **Run backend**: `npm run dev`
5. **Initialize Telegram bot** with token
6. **Test via Telegram**: Search for your bot and type `/start`
7. **Build frontend login** system with role-based routing

---

## 📝 File Structure

```
backend/
├── src/
│   ├── models/
│   │   ├── User.ts (NEW)
│   │   ├── MenuItem.ts (NEW)
│   │   ├── Order.ts (UPDATED)
│   │   └── ...
│   ├── routes/
│   │   ├── auth.ts (NEW)
│   │   ├── menu.ts (NEW)
│   │   ├── users.ts (NEW)
│   │   └── ...
│   ├── telegram/
│   │   └── bot.ts (NEW)
│   ├── config/
│   ├── index.ts (UPDATED)
│   └── ...
└── package.json (NEEDS UPDATE)

frontend/
├── src/
│   ├── pages/
│   │   ├── LoginPage.tsx (NEW)
│   │   ├── UserHomePage.tsx (NEW)
│   │   ├── AdminPage.tsx (NEW)
│   │   └── ...
│   ├── components/
│   ├── lib/
│   │   ├── auth.ts (NEW)
│   │   ├── api.ts (UPDATED)
│   │   └── ...
│   └── ...
```

---

## 🐛 Troubleshooting

### Telegram Bot Not Responding
- Check `TELEGRAM_BOT_TOKEN` in .env
- Ensure bot is added to Telegram
- Check server logs for errors

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check `MONGODB_URI` in .env
- Verify database name

### JWT Token Errors
- Set `JWT_SECRET` in .env
- Check token format: `Authorization: Bearer <token>`

---

## 📞 Support & Next Features

- [ ] WebSocket for real-time updates
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Advanced analytics
- [ ] Loyalty points system
- [ ] Multiple restaurant support
