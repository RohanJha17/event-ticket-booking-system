# Tixora — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)**, clean architecture (SOLID principles), and modern web technologies.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, MongoDB (Mongoose), JWT, bcryptjs
- **Backend Testing:** Jest, ts-jest, Supertest
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- **Frontend Testing:** Vitest, React Testing Library

## Project Architecture

```text
event-ticket-booking-system/
├── backend/                  # Express + TypeScript REST API
│   ├── src/
│   │   ├── config/           # Environment & MongoDB connection
│   │   ├── controllers/      # HTTP request handlers
│   │   ├── middlewares/      # JWT auth, Admin RBAC, error handling
│   │   ├── models/           # Mongoose schemas (User, Event, Booking)
│   │   ├── repositories/     # Data access layer (SOLID Dependency Inversion)
│   │   ├── routes/           # Express route definitions
│   │   ├── services/         # Core business logic & validation
│   │   ├── utils/            # Custom errors, JWT & password helpers
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   └── tests/                # Unit & integration tests (TDD)
├── frontend/                 # React + Tailwind CSS SPA
│   └── src/
│       ├── api/              # Axios client & API modules
│       ├── components/       # Reusable UI & route guards
│       ├── context/          # AuthContext (JWT & user role)
│       └── pages/            # Dashboard, My Bookings, Auth, Admin
├── prompts/                  # Unedited AI chat history exports
└── README.md
```

## Setup & Run Locally

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET in .env
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3. Running Tests
```bash
cd backend
npm test
```

## Screenshots
*(Add screenshots of your final application in action here)*

## Test Report
*(Add your test suite results / coverage summary here)*

## My AI Usage

### AI Tools Used
- **Antigravity** (AI coding assistant)

### How I Used Them
- Used Antigravity for architecture planning, TypeScript/Express and React/Tailwind project scaffolding, TDD workflow structuring, and debugging setup issues.
- *(Additional feature-specific usage will be documented as modules are implemented.)*

### Reflection on Impact
- *(Reflect on how AI impacted your workflow, code quality, and speed)*
