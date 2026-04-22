# Smart Restaurant Management System

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free at https://www.mongodb.com/cloud/atlas)

### Installation

#### 1. **Frontend Setup**
```bash
# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

#### 2. **Backend Setup**
```bash
# Install backend dependencies
npm run backend:install

# Create .env file in server directory
cd server
cp .env.example .env
# Edit .env with your MongoDB connection string

# Seed sample data (optional)
npm run backend:seed

# Start backend server
npm run backend:dev
```

#### 3. **Run Everything Together**
From project root:
```bash
npm run dev:all
```

This will start both frontend (port 3000) and backend (port 5000) concurrently.

---

## Architecture

### Frontend (Vite + React)
- **Location:** `/src`
- **API Client:** `/src/lib/api.ts`
- **Components:** `/src/components`
- **Port:** `http://localhost:5173` (dev), uses API at `http://localhost:5000/api`

### Backend (Express + MongoDB)
- **Location:** `/server`
- **Database:** MongoDB Atlas
- **Port:** `5000`
- **API Base:** `http://localhost:5000/api`

---

## API Endpoints

### Orders
- `GET /api/orders` - List all orders
- `GET /api/orders/:id` - Get specific order
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order
- `DELETE /api/orders/:id` - Delete order

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/:id` - Get specific category
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Metrics
- `GET /api/metrics/daily` - Daily metrics
- `GET /api/metrics/daily/today` - Today's metrics
- `PUT /api/metrics/daily/:id` - Update daily metrics
- `GET /api/metrics/weekly` - Weekly revenue data
- `GET /api/metrics/weekly/this-week` - This week's revenue
- `PUT /api/metrics/weekly/:id` - Update weekly revenue

### Activity
- `GET /api/activity` - List all activities
- `GET /api/activity/order/:orderId` - Activities for order
- `POST /api/activity` - Create activity log

---

## Database Collections

### Orders
```json
{
  "orderNumber": "ORD-001",
  "tableName": "Table 01",
  "status": "pending|preparing|completed|cancelled",
  "itemCount": 5,
  "totalAmount": 125.50,
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

### Categories
```json
{
  "name": "Main Courses",
  "percentage": 45,
  "revenue": 5580.00,
  "iconName": "restaurant",
  "createdAt": "2024-01-01T10:00:00Z"
}
```

### DailyMetrics
```json
{
  "date": "2024-01-01",
  "totalRevenue": 12450.00,
  "activeOrders": 18,
  "occupiedTables": 12,
  "totalTables": 20,
  "salesCount": 245,
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-01T10:00:00Z"
}
```

### WeeklyRevenue
```json
{
  "dayOfWeek": "Mon",
  "weekOf": "2024-01-01",
  "revenue": 4500.00,
  "createdAt": "2024-01-01T10:00:00Z"
}
```

### ActivityLogs
```json
{
  "orderId": "ObjectId",
  "action": "Order Placed",
  "description": "Order created for Table 01",
  "timestamp": "2024-01-01T10:00:00Z"
}
```

---

## Environment Variables

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api
```

### Backend (server/.env)
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart_restaurant?retryWrites=true&w=majority
NODE_ENV=development
JWT_SECRET=your-secret-key
```

---

## MongoDB Atlas Setup

1. Go to https://www.mongodb.com/cloud/atlas
2. Create account & cluster (free tier available)
3. Create database user with username/password
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/smart_restaurant`
5. Add your IP to whitelist
6. Copy connection string to `.env`

---

## Migration from Supabase

This project has been migrated from Supabase to MongoDB + Express:

- ✅ All data models converted to MongoDB schemas
- ✅ Supabase SQL schema converted to MongoDB collections
- ✅ API client created for Express backend
- ✅ Frontend components updated to fetch from API
- ✅ Initial seed data available

Old Supabase files can be removed:
- `src/lib/supabase.ts`
- `.env` Supabase variables
- `@supabase/supabase-js` dependency (already removed from package.json)

---

## Features

### Dashboard
- Real-time metrics display
- Weekly revenue charts
- Popular categories breakdown
- Recent activity feed
- Table occupancy display
- Dynamic data fetching from MongoDB

### Data Persistence
- All metrics stored in MongoDB
- Order history tracking
- Activity logging
- Category management

---

## Troubleshooting

### CORS Errors
- Ensure backend is running on port 5000
- Check `VITE_API_URL` matches backend URL

### MongoDB Connection Failed
- Verify connection string in `.env`
- Check MongoDB Atlas IP whitelist
- Ensure credentials are correct

### Port Already in Use
```powershell
# Find process on port 5000
netstat -ano | findstr :5000
# Kill process
taskkill /PID <PID_NUMBER> /F
```

### Dependencies Not Found
```bash
# Backend
cd server && npm install

# Frontend
npm install
```

---

## Development

### Scripts

**Frontend:**
```bash
npm run dev         # Start dev server
npm run build       # Build for production
npm run lint        # Run ESLint
```

**Backend:**
```bash
npm run backend:dev      # Start server (from root)
npm run backend:install  # Install dependencies (from root)
npm run backend:seed     # Seed database (from root)
cd server && npm run dev # Direct start from server dir
```

**Full Stack:**
```bash
npm run dev:all     # Start frontend + backend together
```

---

## File Structure

```
smart-restaurant-management-system/
├── src/                          # Frontend React code
│   ├── components/              # React components
│   │   ├── Dashboard.tsx        # Main dashboard (now fetches data)
│   │   ├── RecentActivity.tsx   # Activity list
│   │   ├── PopularCategories.tsx# Categories with API
│   │   ├── WeeklyChart.tsx      # Weekly revenue chart
│   │   └── ...
│   ├── lib/
│   │   ├── api.ts              # NEW: API client for Express backend
│   │   └── supabase.ts         # (deprecated)
│   ├── App.tsx
│   └── index.css
├── server/                       # NEW: Express backend
│   ├── src/
│   │   ├── index.ts            # Express server
│   │   ├── config/
│   │   │   └── database.ts     # MongoDB connection
│   │   ├── models/             # MongoDB schemas
│   │   │   ├── Order.ts
│   │   │   ├── Category.ts
│   │   │   ├── DailyMetrics.ts
│   │   │   ├── WeeklyRevenue.ts
│   │   │   └── ActivityLog.ts
│   │   ├── routes/             # API endpoints
│   │   │   ├── orders.ts
│   │   │   ├── categories.ts
│   │   │   ├── metrics.ts
│   │   │   └── activity.ts
│   │   └── seeds/
│   │       └── seedData.ts     # Sample data
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .env.example                 # Frontend env template
├── BACKEND_MIGRATION.md        # Detailed migration guide
├── package.json
├── vite.config.ts
└── ...
```

---

## Next Steps

1. **Set up MongoDB Atlas**: Create cluster and database
2. **Configure environment**: Create `.env` files
3. **Install dependencies**: `npm install` & `npm run backend:install`
4. **Seed data**: `npm run backend:seed` (optional)
5. **Start development**: `npm run dev:all`
6. **Access dashboard**: `http://localhost:5173`

---

## Support

For detailed backend migration information, see [BACKEND_MIGRATION.md](./BACKEND_MIGRATION.md)
