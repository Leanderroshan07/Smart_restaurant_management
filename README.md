# Smart Restaurant Management System

Monorepo with separate Frontend and Backend folders.

## 📁 Project Structure

```
smart-restaurant-management-system/
├── frontend/                    # React + Vite Frontend
│   ├── src/                    # React components & code
│   ├── public/                 # Static assets
│   ├── package.json
│   ├── .env                    # Frontend config
│   └── index.html
│
├── server/                      # Express + MongoDB Backend
│   ├── src/                    # Express server & API routes
│   │   ├── index.ts           # Server entry
│   │   ├── models/            # MongoDB schemas
│   │   ├── routes/            # API endpoints
│   │   └── seeds/             # Sample data
│   ├── package.json
│   ├── .env                    # Backend config
│   └── tsconfig.json
│
└── package.json               # Root scripts
```

## 🚀 Quick Start

### Install Everything
```bash
npm run install-all
```

### Start Both Servers
```bash
npm run dev
```

**Backend**: http://localhost:5000/api  
**Frontend**: http://localhost:5173

### Run Separately
```bash
npm run server    # Backend only
npm run client    # Frontend only
```

## 📋 npm Scripts

- `npm run dev` - Start both servers
- `npm run build` - Build both frontend & backend
- `npm run install-all` - Install all dependencies
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run server:seed` - Seed MongoDB with sample data

## ⚙️ Environment Variables

**Frontend** (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

**Backend** (`server/.env`)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/
NODE_ENV=development
```

## 🛠️ Development

**Add Frontend Package:**
```bash
cd frontend && npm install <package>
```

**Add Backend Package:**
```bash
cd server && npm install <package>
```

## 📚 Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Vite
- **Backend**: Express, MongoDB/Mongoose, TypeScript
- **Database**: MongoDB (local or Atlas)

## 🎯 Getting Started

1. MongoDB must be running locally
2. `npm run install-all`
3. `npm run dev`
4. Open http://localhost:5173
- **Responsive Design**: Works seamlessly on desktop and tablet devices
- **Dark Theme**: Modern glassmorphism UI with aquatic cyan accents
- **Real-time Updates**: Supabase integration for live data synchronization

## Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx         # Main dashboard layout
│   ├── Sidebar.tsx          # Navigation sidebar
│   ├── TopBar.tsx           # Header with search and user info
│   ├── DashboardCard.tsx    # Summary card component
│   ├── WeeklyChart.tsx      # Revenue chart visualization
│   ├── PopularCategories.tsx # Category distribution chart
│   ├── RecentActivity.tsx   # Activity feed
│   └── index.ts             # Component exports
├── lib/
│   └── supabase.ts          # Supabase client configuration
├── App.tsx                  # Root component
├── App.css                  # Global styles with Tailwind CSS
├── index.css                # CSS imports and base styles
└── main.tsx                 # Entry point
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account (optional, for real-time features)

### Installation

1. Install dependencies
```bash
npm install
```

2. Configure environment variables
Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

To get these credentials:
- Go to [Supabase](https://supabase.com)
- Create a project
- Navigate to Project Settings → API
- Copy the Project URL and Anon Key

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Technology Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v3
- **Icons**: Material Symbols Outlined
- **Fonts**: Manrope (Headlines), Inter (Body text)
- **Backend/Database**: Supabase (PostgreSQL)
- **State Management**: React Hooks

## Component Documentation

### Dashboard
Main container component that orchestrates all dashboard sections.

**Props**: None (uses internal state)

### Sidebar
Navigation menu with active tab indicator.

**Props**:
- `activeTab`: Current active tab
- `onTabChange`: Callback for tab changes

### DashboardCard
Reusable summary card component.

**Props**:
- `icon`: Material icon name
- `iconColor`: Background color for icon
- `label`: Card label
- `value`: Main metric value
- `trend?: {value: string, isPositive: boolean}`: Optional trend indicator
- `showProgressBar?: boolean`: Show progress bar
- `progressValue?: number`: Progress percentage

### WeeklyChart
Bar chart visualization for weekly revenue.

**Props**:
- `onTimeframeChange?: (timeframe: string) => void`: Callback for timeframe selection

### PopularCategories
Donut chart showing category distribution.

**Props**: None

### RecentActivity
Activity feed component.

**Props**:
- `activities?: ActivityItem[]`: Optional custom activities

## Customization

### Colors
Tailwind colors are configured in `tailwind.config.js`. The dashboard uses a slate-950 base with green-400 accents. Modify the `theme.extend.colors` section to adjust the color scheme.

### Fonts
Fonts are imported from Google Fonts in `src/index.css`. Change the `@import` statements to use different fonts.

### Data Integration
Replace mock data in components with actual Supabase queries:

```typescript
import { supabase } from '../lib/supabase';

// Example: Fetch orders from Supabase
const { data, error } = await supabase
  .from('orders')
  .select('*')
  .limit(5);
```

## Environment Variables

- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

## API Integration

The dashboard is configured to work with Supabase. To connect real data:

1. Set up tables in your Supabase project (orders, categories, activities, etc.)
2. Update component data fetching logic
3. Use Supabase realtime subscriptions for live updates

Example:
```typescript
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const subscription = supabase
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => setOrders(payload.new)
      )
      .subscribe();

    return () => subscription.unsubscribe();
  }, []);

  return orders;
}
```

## Performance

- Lazy component loading with React.lazy()
- Optimized image handling with lazy loading
- CSS-in-JS with Tailwind for minimal bundle size
- Vite's fast HMR for development

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

---

**Built with ❤️ for restaurant management**
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
