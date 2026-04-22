# Setup Guide - The Culinary Architect

## Project Overview

**The Culinary Architect** is a premium restaurant management system dashboard built with:
- React 18+ with TypeScript
- Vite (lightning-fast build tool)
- Tailwind CSS (utility-first styling)
- Supabase (backend & real-time database)
- Material Symbols (icons)

## Current Status

✅ **Development Server Running** on `http://localhost:5173`

## Quick Start

### 1. Verify Installation

All dependencies have been installed. To check:
```bash
npm list @supabase/supabase-js tailwindcss vite react
```

### 2. Start Development Server

```bash
npm run dev
```

The dashboard will be available at: **http://localhost:5173**

### 3. Configure Supabase (Optional)

To enable real-time features and data persistence:

1. Go to [Supabase](https://supabase.com)
2. Create a free account and project
3. Navigate to **Settings → API**
4. Copy your credentials:
   - Project URL
   - Anon Key (public key)

5. Create `.env.local` in the project root:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

6. Restart the dev server (the client will automatically reconnect)

## Project Structure

```
smart-restaurant-management-system/
├── src/
│   ├── components/          # React components
│   │   ├── Dashboard.tsx    # Main layout
│   │   ├── Sidebar.tsx       # Navigation
│   │   ├── TopBar.tsx        # Header
│   │   ├── DashboardCard.tsx # Summary cards
│   │   ├── WeeklyChart.tsx   # Revenue chart
│   │   ├── PopularCategories.tsx # Category chart
│   │   ├── RecentActivity.tsx # Activity feed
│   │   └── index.ts          # Exports
│   ├── lib/
│   │   └── supabase.ts       # Supabase config
│   ├── App.tsx               # Root component
│   ├── App.css               # Global styles
│   ├── index.css             # CSS/Tailwind imports
│   └── main.tsx              # Entry point
├── public/                   # Static assets
├── tailwind.config.js        # Tailwind configuration
├── postcss.config.js         # PostCSS config
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript config
├── package.json              # Dependencies
└── index.html                # HTML entry point
```

## Available Scripts

```bash
# Start dev server (HMR enabled)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Type check (if tsconfig strict mode)
npm run type-check
```

## Dashboard Features

### 📱 Main Sections

1. **Service Overview** - Real-time KPIs
   - Total Revenue
   - Active Orders
   - Occupied Tables
   - Daily Sales

2. **Weekly Analytics** - Revenue trends
   - 7-day bar chart
   - Timeframe selector
   - Hover tooltips

3. **Popular Categories** - Sales breakdown
   - Donut chart with Mains, Appetizers, Drinks
   - Percentage distribution
   - Revenue metrics

4. **Recent Activity** - Order feed
   - Order status indicators
   - Item counts and amounts
   - Timestamp tracking
   - Status icons (preparing, pending, completed, cancelled)

### 🎨 UI Features

- **Glassmorphism**: Frosted glass effect with backdrop blur
- **Dark Theme**: Slate-950 base with green-400 accents
- **Responsive**: Optimized for desktop (tablet support forthcoming)
- **Real-time Updates**: WebSocket support via Supabase
- **Smooth Animations**: Tailwind transitions and hovers

## Component Usage Examples

### Using DashboardCard

```tsx
<DashboardCard
  icon="payments"
  iconColor="bg-green-400/10"
  trend={{ value: '+12.4%', isPositive: true }}
  label="Total Revenue"
  value="$12,450"
/>
```

### Using WeeklyChart

```tsx
<WeeklyChart 
  onTimeframeChange={(timeframe) => {
    console.log('Timeframe:', timeframe);
  }}
/>
```

### Using RecentActivity

```tsx
<RecentActivity 
  activities={[
    {
      id: '1',
      orderId: '#2841',
      table: 'Table 14',
      status: 'preparing',
      items: 4,
      amount: 142.0,
      time: '2 mins ago',
    }
  ]}
/>
```

## Connecting Real Data

### Example: Fetch Orders from Supabase

```typescript
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch initial data
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      
      if (!error) {
        setOrders(data);
      }
      setLoading(false);
    };

    fetchOrders();

    // Subscribe to real-time updates
    const subscription = supabase
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          setOrders(prev => [payload.new, ...prev].slice(0, 5));
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { orders, loading };
}
```

### Set Up Supabase Tables

1. **Supabase Dashboard** → Create new tables:

**orders**
```
- id (uuid, primary key)
- order_number (text)
- table_name (text)
- status (enum: preparing, pending, completed, cancelled)
- item_count (integer)
- total_amount (decimal)
- created_at (timestamp)
```

**categories**
```
- id (uuid, primary key)
- name (text)
- percentage (integer)
- revenue (decimal)
```

2. **Enable Row-Level Security** (RLS) for data protection
3. **Create Public Policies** to allow reads

## Customization Guide

### Change Color Scheme

Edit `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      'primary': '#22c55e',        // Change primary color
      'accent': '#06b6d4',         // Change accent
    }
  }
}
```

Then update component classes accordingly.

### Modify Dashboard Layout

Edit `src/components/Dashboard.tsx`:

```tsx
// Adjust grid columns
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {/* More/fewer cards */}
</div>
```

### Add New Menu Items

In `src/components/Sidebar.tsx`:

```tsx
const menuItems = [
  // ... existing
  { id: 'staff', label: 'Staff', icon: 'people' },
  { id: 'reports', label: 'Reports', icon: 'assessment' },
];
```

## Styling System

### Tailwind CSS Classes Used

- `bg-slate-950` - Main background
- `text-slate-100` - Main text
- `border-slate-700/50` - Borders with transparency
- `backdrop-blur-xl` - Glass effect
- `group hover:*` - Group hover effects
- `transition-all duration-300` - Smooth animations

### Custom Classes

```css
.glass-panel {
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}
```

## Performance Optimization

✅ **Already Implemented:**
- Code splitting with Vite
- CSS purging with Tailwind
- Optimized images
- Fast HMR (Hot Module Replacement)

## Troubleshooting

### Port 5173 Already in Use

```bash
# Kill process on port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or use different port
npm run dev -- --port 3000
```

### Supabase Connection Issues

1. Check `.env.local` credentials
2. Verify Supabase project is active
3. Check browser console for errors

### Styling Not Applied

1. Make sure Tailwind is imported: `@tailwind base; @tailwind components; @tailwind utilities;`
2. Restart dev server after config changes
3. Clear browser cache (Ctrl+Shift+Delete)

## Next Steps

1. **Connect Supabase**
   - Create tables
   - Add real data
   - Set up authentication

2. **Implement Features**
   - Add floor plan view
   - Create staff management
   - Build menu editor
   - Add reporting features

3. **Deployment**
   - Build for production: `npm run build`
   - Deploy to Vercel, Netlify, or your host
   - Set environment variables in CI/CD

## Resources

- [React Documentation](https://react.dev)
- [Vite Docs](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase Docs](https://supabase.com/docs)
- [Material Symbols](https://fonts.google.com/icons?selected=Material%20Symbols%20Outlined)

## Support

For questions or issues:
1. Check the browser console for errors
2. Review component props in `src/components/*/`
3. Consult the Supabase dashboard
4. Check VS Code TypeScript errors

---

**Dashboard running at localhost:5173 ✨**
