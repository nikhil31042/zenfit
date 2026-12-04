# ZenFit — PERN Stack BMI & Fitness Tracker (with Auth & Admin Portal)

A full-stack **PERN** (**P**ostgreSQL, **E**xpress, **R**eact, **N**ode.js) web application for **ZenFit** featuring complete user authentication, personalized BMI & fitness tracking, and a role-based Admin Portal.

> Note: The original static HTML/CSS/JS version (`index.html`, `styles.css`, `script.js`) is also preserved in the root folder.

---

## Features

### 1. Complete User Authentication (`/api/auth`)
- **Sign Up & Login** with `bcryptjs` password hashing and `jsonwebtoken` (JWT) sessions
- **Email Verification** flow (`/verify-email`)
- **Forgot Password & Reset Password** token flow (`/forgot-password`, `/reset-password`)
- **Profile Management** (update name, age, gender) & **Change Password**
- **Role-Based Access Control (RBAC)** (`user` vs `admin`) + account suspension checks

### 2. ZenFit BMI & Fitness Dashboard (`/api/bmi`)
- **Metric & Imperial** BMI calculator with WHO category classification and visual gauge
- **Estimated Daily Calories (TDEE)** using the Mifflin-St Jeor equation
- **Dynamic Recommendations** (Diet, Workout, Habits) loaded from PostgreSQL
- **Persistent BMI History** saved per user in PostgreSQL

### 3. Admin Portal (`/api/admin`)
- **Overview Dashboard**: total users, active accounts, total check-ins, BMI category distribution, and recent signups
- **User Management**: search users, promote/demote roles (`user` ↔ `admin`), suspend/activate accounts, and delete users
- **Activity Log**: view recent BMI check-ins across all users
- **Recommendations Manager**: add or delete personalized fitness/diet recommendation cards stored in PostgreSQL

---

## Project Structure

```text
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js              # Express server entry point
│       ├── db/
│       │   ├── pool.js           # PostgreSQL connection pool
│       │   ├── schema.sql        # Database tables & indexes
│       │   └── init.js           # Schema runner + default admin & tips seeder
│       ├── middleware/
│       │   └── auth.js           # JWT authentication & admin role guard
│       └── routes/
│           ├── auth.js           # Auth endpoints
│           ├── bmi.js            # BMI history & recommendations endpoints
│           └── admin.js          # Admin portal endpoints
└── client/
    ├── package.json
    ├── vite.config.js            # Proxies /api to http://localhost:5000
    └── src/
        ├── api/client.js         # Fetch wrapper with JWT header
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── ForgotPasswordPage.jsx
            ├── ResetPasswordPage.jsx
            ├── VerifyEmailPage.jsx
            ├── DashboardPage.jsx
            ├── ProfilePage.jsx
            └── AdminPage.jsx
```

---

## Setup & Running Locally

### 1. PostgreSQL Setup
Create a PostgreSQL database named `zenfit`:
```sql
CREATE DATABASE zenfit;
```

### 2. Backend Setup (`server/`)
```bash
cd server
cp .env.example .env   # Update DATABASE_URL and JWT_SECRET
npm install
npm run dev
```
On startup, `server/src/db/init.js` automatically creates the tables and seeds:
- **Default Admin**: `admin@zenfit.app` / `Admin@123`
- **Default BMI Recommendations** for Underweight, Normal, Overweight, and Obese categories

### 3. Frontend Setup (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
