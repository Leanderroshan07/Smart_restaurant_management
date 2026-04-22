# Installation & Setup Guide

## Backend Setup Complete ✅

All backend dependencies have been installed. Just add your MongoDB connection string to proceed.

### Step 1: Get MongoDB Connection String

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create account/sign in
3. Create a new project and cluster (FREE tier available)
4. Click "Connect" and copy your connection string looking like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/smart_restaurant?retryWrites=true&w=majority
   ```

### Step 2: Add Connection String

Edit `server/.env` and replace the MongoDB URI:
```
MONGODB_URI=your_connection_string_here
```

### Step 3: Start the Servers

**Option A - Run separately:**
```powershell
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
npm run dev
```

**Option B - Run both together:**
```powershell
npm run dev:all
```

### Step 4: Access Dashboard

Open browser to: **http://localhost:5173**

---

## What's Ready

✅ **Frontend** - All dependencies installed
✅ **Backend** - Express API server ready
✅ **Database** - MongoDB models created
✅ **API** - All endpoints configured
✅ **Supabase Removed** - All old code cleaned up

---

## Environment Files Created

### Frontend: `.env`
```
VITE_API_URL=http://localhost:5000/api
```

### Backend: `server/.env`
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@...
NODE_ENV=development
```

---

## Next Steps

1. **Get your MongoDB connection string** from MongoDB Atlas
2. **Update `server/.env`** with the string
3. **Optionally seed data:** `npm run backend:seed`
4. **Start servers:** `npm run dev:all`
5. **Enjoy!** Dashboard will load with live data from MongoDB

For detailed info, see [BACKEND_MIGRATION.md](./BACKEND_MIGRATION.md)
