# 🥗 NutriTrack — Nutrition Counter

A full-stack nutrition tracking web application built with React, Node.js, and MongoDB.

## Features

- **User Authentication** — JWT-based login/signup with bcrypt password hashing
- **3-step Onboarding** — Collects body stats and calculates personalised calorie goals (Mifflin–St Jeor equation)
- **Dashboard** — Calorie ring, macro progress bars, daily meal sections, quick stats
- **Food Log** — Search 65+ foods, log to any meal (Breakfast/Lunch/Dinner/Snacks), date navigation
- **Water Tracker** — Quick-add buttons (+150, +250, +350, +500ml), custom entry, daily progress bar
- **Weight Tracker** — Log entries, interactive line chart, BMI calculation, history table
- **Profile Page** — Edit personal info, manually set or auto-calculate nutrition goals
- **Analytics** — Weekly calorie bar chart, macro area chart, donut pie chart, weekly averages
- **Responsive** — Mobile-friendly with collapsible sidebar

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18 + Vite, React Router v6, Recharts, lucide-react |
| Backend  | Node.js, Express 4, JWT, bcryptjs, express-validator |
| Database | MongoDB with Mongoose ODM |
| Styling  | Pure CSS with CSS variables (no framework) |

## Project Structure

```
nutrition-counter/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/      # Sidebar, Navbar, MacroCard, WaterTracker, FoodSearch, MealSection, ProgressRing
│       ├── context/         # AuthContext, NutritionContext
│       ├── pages/           # Home, Login, Signup, Dashboard, FoodLog, WeightTracker, Profile, Analytics
│       └── utils/           # api.js (axios), helpers.js
└── server/                  # Node.js/Express backend
    ├── models/              # User, FoodItem, FoodLog, WaterLog, WeightEntry
    ├── routes/              # auth, profile, foods, logs, water, weight
    ├── middleware/          # JWT auth
    └── seeds/               # foodData.js (65+ foods)
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally on port 27017 (or update `MONGODB_URI`)

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment

The `server/.env` file is pre-configured for local development. For production, change `JWT_SECRET`.

### 3. Seed the Food Database

```bash
cd server
npm run seed
```

This inserts 65+ common foods (chicken, oats, fruits, vegetables, etc.) into MongoDB.

### 4. Start the Servers

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |
| GET/PUT | `/api/profile` | View/update profile |
| PUT | `/api/profile/goals` | Update nutrition goals |
| POST | `/api/profile/recalculate` | Auto-calculate goals |
| GET | `/api/foods/search?q=` | Search food database |
| GET/POST | `/api/logs` | Get/add food log entries |
| DELETE | `/api/logs/:id` | Delete log entry |
| GET | `/api/logs/summary?date=` | Daily nutrition summary |
| GET | `/api/logs/weekly?startDate=` | 7-day nutrition data |
| GET/POST | `/api/water` | Get/add water intake |
| GET/POST/DELETE | `/api/weight` | Weight tracking |

## Design System

- **Primary**: `#10b981` (Emerald green)
- **Font**: Inter (Google Fonts)
- **Layout**: Fixed sidebar (256px) + sticky top navbar
- **Cards**: White background, subtle shadow, 12px border radius
- **Responsive**: Sidebar collapses to hamburger on mobile

## Calorie Calculation

Uses the **Mifflin–St Jeor** equation:

- **Men**: BMR = 10W + 6.25H − 5A + 5
- **Women**: BMR = 10W + 6.25H − 5A − 161
- **TDEE** = BMR × activity multiplier
- **Goals**: Lose (−500), Maintain (+0), Gain (+300) kcal

---

Built as a college-level full-stack project · 2024
