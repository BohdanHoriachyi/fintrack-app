# FinTrack — Online Finance Tracker

A full-stack web application for personal finance tracking with budgeting tools, personalized investment advice, and real-time notifications.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Front-End** | React 18, React Router v6, Context API |
| **Back-End** | Node.js, Express.js (MVC architecture) |
| **Database** | MongoDB + Mongoose |
| **API** | REST API |
| **Auth** | JWT (bcrypt password hashing) |
| **Real-time** | Socket.io |
| **Payments** | Stripe Checkout |

## 📁 Project Structure

```
├── server/         # Express.js API (MVC)
│   ├── config/     # Database configuration
│   ├── controllers/# Business logic
│   ├── middleware/  # Auth, premium, error handling
│   ├── models/     # Mongoose schemas
│   ├── routes/     # API endpoints
│   ├── socket/     # Socket.io handlers
│   └── utils/      # Utility functions
│
├── client/         # React SPA (Vite)
│   └── src/
│       ├── api/        # Axios instance
│       ├── components/ # Reusable UI components
│       ├── context/    # State management (Context + useReducer)
│       ├── hooks/      # Custom hooks (useSocket)
│       ├── pages/      # Route pages
│       └── utils/      # Formatters & constants
```

## 🛠️ Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)

### 1. Clone & Setup

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` in the `server/` directory and update values:

```bash
cd server
cp .env.example .env
```

### 3. Start Development

```bash
# Terminal 1: Start the API server
cd server
npm run dev

# Terminal 2: Start the React client
cd client
npm run dev
```

- **API**: http://localhost:5000
- **Client**: http://localhost:5173

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/auth/profile` | Get user profile |
| GET | `/api/transactions` | List transactions (paginated) |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/transactions/summary` | Monthly summary |
| GET/POST | `/api/budgets` | Get/Create budgets |
| PUT/DELETE | `/api/budgets/:id` | Update/Delete budget |
| GET | `/api/advice` | Basic financial advice |
| GET | `/api/advice/premium` | Premium advice (paid) |
| POST | `/api/payments/create-checkout` | Stripe checkout |

## ✨ Features

- **Authentication**: JWT-based registration & login with protected routes
- **Transaction Management**: Full CRUD with filtering, pagination, and category tracking
- **Budget Tracking**: Set spending limits per category with visual progress bars
- **Real-time Notifications**: Socket.io alerts when budgets reach 80% or exceed limits
- **Investment Advice**: Personalized recommendations based on your financial data
- **Premium Tier**: Stripe integration for advanced investment tools
- **Dark Theme**: Modern glassmorphism UI with smooth animations

## 📝 License

MIT
