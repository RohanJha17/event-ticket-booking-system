# Tixora — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Test-Driven Development (TDD)**, clean layered architecture (SOLID principles), role-based access control, and a modern **Rich Black & Champagne Gold** React + Tailwind CSS interface.

---

## Features

### User Experience
- **Public Landing & Seamless Auth Flow:** Anyone visiting `/` can explore upcoming events, search/filter, and view FAQs immediately; clicking **"Book Tickets"** prompts guests to sign in or register.
- **Authentication:** Secure user registration and login with `bcryptjs` password hashing, JWT tokens, and password update support (`PUT /api/auth/password`).
- **Upcoming Events Dashboard:** Browse all upcoming events with real-time seat counts and a **"🔥 Only a few seats available!"** alert when $\ge 90\%$ of seats are booked (or $< 10$ seats remain).
- **Search & Multi-Filter:** Case-insensitive search by event name or venue, plus filters for category (`concert`, `conference`, `sports`, `theatre`), price range, and date range.
- **Interactive Ticket Booking:** Book 1 or more tickets with live total price calculation; `"Book Tickets"` is automatically disabled for sold-out or past events.
- **My Bookings & Partial/Full Cancellation:** View all reservations (tickets, total price at booking time, booking timestamp, status) and cancel either a **single ticket / partial quantity** or the **entire booking** before the event starts—automatically returning cancelled seats to the event.

### Admin Experience
- **Dedicated Split-Sidebar Admin Console:** Clean role-based separation with a narrow left navigation sidebar and wide content workspace.
- **Dashboard Overview:** Live metrics for running events, available seats, total tickets booked across distinct events, and total confirmed revenue.
- **Event Management:** Create events (enforcing unique `eventCode`), edit event details, delete events, and add seats (`POST /api/events/:id/add-seats`).
- **All Bookings Monitor:** View all attendee reservations and cancellations across every event.

---

## Business Rules Enforced

1. **Unique Event Code:** Adding or updating an event with an existing `eventCode` is rejected with `409 Conflict`.
2. **Ticket Count Validation:** Ticket count must be a whole number $\ge 1$ and $\le$ `seatsAvailable`; invalid requests are rejected (`400`) without modifying seat inventory.
3. **No Past Events:** Events whose `dateTime` has already passed cannot be booked (`400`).
4. **Complete Booking Record:** Every booking persists `user`, `event`, `tickets`, `totalPrice` (`ticketPrice * tickets`), `bookedAt`, and `status` (`confirmed` | `cancelled`).
5. **Cancellation Rules:** Only the booking owner can cancel, only before the event starts, and a cancelled booking cannot be cancelled twice. Cancelled seats are returned to `seatsAvailable`.

---

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`
- **Backend Testing:** Jest, `ts-jest`, Supertest
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios

---

## Project Architecture

```text
event-ticket-booking-system/
├── backend/                  # Express + TypeScript REST API
│   ├── src/
│   │   ├── config/           # Environment & MongoDB connection
│   │   ├── controllers/      # HTTP request/response handlers
│   │   ├── middlewares/      # JWT auth, Admin RBAC, error handling
│   │   ├── models/           # Mongoose schemas (User, Event, Booking)
│   │   ├── repositories/     # Repository interfaces & Mongoose implementations (DIP)
│   │   ├── routes/           # Express route definitions
│   │   ├── services/         # Core business logic & validation
│   │   ├── utils/            # AppError, JWT helpers
│   │   ├── app.ts            # Express app factory
│   │   └── server.ts         # Server bootstrap
│   └── tests/                # Unit & route integration tests (TDD)
├── frontend/                 # React + TypeScript + Tailwind CSS SPA
│   ├── public/               # Custom logo, favicon, Hero & FAQ artwork
│   └── src/
│       ├── api/              # Axios client with JWT interceptor & API modules
│       ├── components/       # Navbar, Footer, EventCard, Modals, RouteGuards
│       ├── context/          # AuthContext (JWT & role state)
│       └── pages/            # Login, Register, Events, MyBookings, AdminConsole
├── prompts/                  # Raw, unedited AI chat history export
├── screenshots/              # Application UI screenshots
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`user` or `admin`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `PUT` | `/api/auth/password` | Authenticated | Update logged-in user's password |
| `GET` | `/api/public/events` | Public | Public upcoming events showcase for landing page |
| `GET` | `/api/public/events/search` | Public | Public search/filter for landing page |
| `GET` | `/api/events` | Authenticated | List all upcoming events |
| `GET` | `/api/events/search` | Authenticated | Search by name, venue, category, date/price range |
| `POST` | `/api/events` | Admin only | Create a new event |
| `PUT` | `/api/events/:id` | Admin only | Update event details |
| `DELETE` | `/api/events/:id` | Admin only | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin only | Add seats to an event |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an event |
| `GET` | `/api/bookings/me` | Authenticated | View logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel full or partial tickets |
| `GET` | `/api/bookings` | Admin only | View all bookings across events |

---

## Setup & Run Locally

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local MongoDB / Compass or MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET inside backend/.env
npm install
npm run dev
```
The backend API will run on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The frontend SPA will run on `http://localhost:5173`.

### 3. Run Tests & Coverage
```bash
cd backend
npm test
npm run test:coverage
```

---

## Screenshots

### Authentication (Login & Sign Up)
![Login and Sign Up](screenshots/signup-login.png)

### User Dashboard — Hero, Search & Upcoming Events
![Events Dashboard](screenshots/events-dashboard.png)

![Upcoming Events Grid](screenshots/upcoming-evnets.png)

### Ticket Booking Modal
![Book Tickets Modal](screenshots/book-ticket-by-number.png)

### How It Works, FAQ & Footer
![How It Works](screenshots/events-process.png)

![FAQ and Footer](screenshots/faq-footer.png)

### My Bookings & Partial/Full Cancellation
![User Bookings](screenshots/users-all-bookings.png)

![Cancel Tickets Modal](screenshots/cancel-ticket-by-number.png)

### Admin Console (Overview, Create, Manage & All Bookings)
![Admin Overview](screenshots/admin-dashboard.png)

![Admin Create Event](screenshots/admin-create-event.png)

![Admin Manage Events](screenshots/admin-manage-events.png)

![Admin All Bookings](screenshots/admin-all-bookings.png)

---

## Test Report

Executed via `cd backend && npm run test:coverage`:

- **Test Suites:** `7 passed, 7 total`
- **Tests:** `52 passed, 52 total`
- **Overall Coverage:** `84.05%` Statements | `58.53%` Branches | `93.84%` Functions | `84.79%` Lines

| File / Layer | % Stmts | % Branch | % Funcs | % Lines |
| :--- | :---: | :---: | :---: | :---: |
| **All files** | **84.05%** | **58.53%** | **93.84%** | **84.79%** |
| `src/app.ts` | 100% | 100% | 100% | 100% |
| `src/models/*` (`User`, `Event`, `Booking`) | 100% | 100% | 100% | 100% |
| `src/routes/*` (`auth`, `event`, `booking`) | 100% | 100% | 100% | 100% |
| `src/utils/*` (`AppError`, `jwt`) | 100% | 0% | 100% | 100% |
| `src/services/AuthService.ts` | 90.69% | 73.68% | 100% | 90.69% |
| `src/services/BookingService.ts` | 89.79% | 76.19% | 100% | 89.79% |
| `src/services/EventService.ts` | 84.44% | 67.64% | 100% | 84.44% |
| `src/middlewares/*` | 76.66% | 71.42% | 100% | 76.66% |
| `src/repositories/*` | 74.71% | 45.45% | 91.66% | 77.10% |
| `src/controllers/*` | 74.74% | 48.14% | 87.50% | 75.51% |

---

## My AI Usage

### AI Tools Used
- **Antigravity** (AI coding assistant & image generation tool)

### How I Used Them
- **Architecture & TDD Workflow:** Used Antigravity to plan the SOLID layered backend architecture (Models, Repository Interfaces, Mongoose Repositories, Services, Controllers, Routes) and strictly enforce the Red-Green-Refactor TDD cycle for Auth, Events, and Bookings.
- **Test Authoring:** Generated initial unit and Supertest route test suites for business rules (unique `eventCode`, ticket count validation, past-event rejection, partial/full cancellation, password updates, and RBAC checks), then verified each failure/pass cycle before committing.
- **Frontend UI & Visual Polish:** Iteratively designed and built the React + Tailwind CSS SPA (**Tixora**), including the Rich Black & Champagne Gold theme, split-sidebar Admin Console, theme-matched `CustomSelect`, `CancelBookingModal`, Hero/FAQ artwork, and responsive layouts.
- **Debugging:** Diagnosed TypeScript language-server caching issues, PowerShell multi-line commit quoting, Vite HMR cache behavior, and CSS radial-mask blending for dark illustrations.

### Reflection on Impact
Using Antigravity accelerated boilerplate setup, test scaffolding, and UI iteration while keeping me focused on domain rules, architectural boundaries, and end-to-end verification. Every AI-assisted commit is transparently co-authored in Git history, and the raw unedited conversation export is included in [`prompts/`](prompts/).
