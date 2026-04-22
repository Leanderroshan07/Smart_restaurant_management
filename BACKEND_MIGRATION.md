# Smart Restaurant Management System - Migration Guide

## Backend Migration: Supabase → MongoDB + Express

This guide explains how to set up and run the new MongoDB/Express backend.

### Prerequisites

- **Node.js** v18+ installed
- **MongoDB Atlas** account (free tier available at https://www.mongodb.com/cloud/atlas)
- **npm** or **yarn** package manager

### Setup Instructions

#### 1. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or sign in
3. Create a new project and cluster
4. In the cluster, create a database named `smart_restaurant`
5. Create a database user with username and password
6. Get your connection string (it will look like):
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart_restaurant?retryWrites=true&w=majority
   ```

#### 2. Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your MongoDB connection string:
   ```
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart_restaurant?retryWrites=true&w=majority
   NODE_ENV=development
   JWT_SECRET=your-secret-key-here
   ```

5. Seed initial data (optional):
   ```bash
   npm run seed
   ```

#### 3. Run the Backend Server

Development mode with auto-reload:
```bash
npm run dev
```

Or build and run production:
```bash
npm run build
npm run start
```

The server will run on `http://localhost:5000`

#### 4. Frontend Setup

1. Update frontend `.env` file or `.env.local`:
   ```
   VITE_API_URL=http://localhost:5000/api
   ```

2. Install frontend dependencies (if not already done):
   ```bash
   npm install
   ```

3. Run the frontend development server:
   ```bash
   npm run dev
   ```

### API Endpoints

#### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

#### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

#### Metrics
- `GET /api/metrics/daily` - Get all daily metrics
- `GET /api/metrics/daily/today` - Get today's metrics
- `PUT /api/metrics/daily/:id` - Update daily metrics
- `GET /api/metrics/weekly` - Get all weekly revenue
- `GET /api/metrics/weekly/this-week` - Get this week's revenue
- `PUT /api/metrics/weekly/:id` - Update weekly revenue

#### Activity
- `GET /api/activity` - Get all activity logs
- `GET /api/activity/order/:orderId` - Get activities for specific order
- `POST /api/activity` - Create activity log

### Database Schema

#### Orders Collection
```javascript
{
  _id: ObjectId,
  orderNumber: String,
  tableName: String,
  status: 'preparing' | 'pending' | 'completed' | 'cancelled',
  itemCount: Number,
  totalAmount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### Categories Collection
```javascript
{
  _id: ObjectId,
  name: String,
  percentage: Number (0-100),
  revenue: Number,
  iconName: String,
  createdAt: Date
}
```

#### Activity Logs Collection
```javascript
{
  _id: ObjectId,
  orderId: ObjectId (reference to Orders),
  action: String,
  description: String,
  timestamp: Date
}
```

#### Daily Metrics Collection
```javascript
{
  _id: ObjectId,
  date: Date,
  totalRevenue: Number,
  activeOrders: Number,
  occupiedTables: Number,
  totalTables: Number,
  salesCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### Weekly Revenue Collection
```javascript
{
  _id: ObjectId,
  dayOfWeek: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun',
  weekOf: Date,
  revenue: Number,
  createdAt: Date
}
```

### Environment Variables

**Frontend (.env / .env.local):**
```
VITE_API_URL=http://localhost:5000/api
```

**Backend (.env in server directory):**
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart_restaurant?retryWrites=true&w=majority
NODE_ENV=development
JWT_SECRET=your-secret-key-here
```

### Troubleshooting

**CORS Errors:**
- Ensure backend is running on port 5000
- Check VITE_API_URL in frontend .env

**MongoDB Connection:**
- Verify connection string in .env
- Check MongoDB Atlas IP whitelist includes your IP
- Ensure credentials are correct

**Port Already in Use:**
```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env to a different port
```

### Removing Supabase Dependencies

The following Supabase packages can be removed when fully migrated:
```bash
npm uninstall @supabase/supabase-js
```

The `src/lib/supabase.ts` file is no longer needed and can be deleted.
