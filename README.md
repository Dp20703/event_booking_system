# 🎟️ Evently – Event Ticket Booking System

A full-stack web application for discovering events and booking tickets. Customers can browse and filter events, book tickets and manage their bookings. Administrators get a separate management panel to manage events, view all bookings and see registered users.

| | Link |
|---|---|
| 🌐 **Live application (Frontend – Vercel)** | https://event-booking-system-one-chi.vercel.app |
| ⚙️ **Live API (Backend – Render)** | https://event-booking-system-xjlr.onrender.com |
| ❤️ **API health check** | https://event-booking-system-xjlr.onrender.com/api/health |
| 📦 **Source code (GitHub)** | https://github.com/Dp20703/event_booking_system |

### 🔑 Demo credentials (live application)

| Role | Email | Password |
|---|---|---|
| **Admin** | `demoadmin@ac.com` | `demoadmin@123` |
| **Customer** | Register a new account on the sign-up page | Your own password |

Logging in as admin opens the management panel at `/admin`. These are demo-only accounts created for assessment, with no real data.

> ⏳ The backend runs on Render's free plan and sleeps when idle. The **first request can take 30–60 seconds** while it wakes up.

---

## 📑 Table of contents

1. [Project overview](#-project-overview)
2. [Features](#-features)
3. [Tech stack](#-tech-stack)
4. [Screenshots](#-screenshots)
5. [Project structure](#-project-structure)
6. [Run the project locally](#-run-the-project-locally)
7. [Environment variables](#-environment-variables)
8. [API reference](#-api-reference)
9. [Deployment](#-deployment)
10. [Test report](#-test-report)
11. [My AI Usage](#-my-ai-usage)

---

## 📖 Project overview

**Evently** solves a simple problem: letting people find events and reserve tickets without overbooking.

- A **customer** registers, logs in, searches events (by name, venue, category, date and price), books tickets and can cancel a booking later.
- An **administrator** logs in to a dedicated dashboard to create, edit and delete events, add seats, and review every booking and user. Admins **cannot book tickets themselves**; this is enforced both in the UI and on the server.
- Seat counts are updated with **MongoDB transactions**, so two people can never book the same last seat, and cancelling a booking returns the seats.

The project is split into two independent apps: a **REST API** (`backend/`) and a **React single-page app** (`frontend/`).

---

## ✨ Features

**Customers**
- Register and log in (JWT authentication)
- Browse upcoming events with a filter bar: name, venue, category, date, minimum and maximum price
- Book tickets (up to 10 per booking) with a live total price
- Booking is login-gated; after logging in you return to the event you chose
- "My Bookings" page with statistics, booking details and cancellation

**Administrators**
- Dashboard with total events, bookings, users and confirmed revenue
- Create, edit and delete events; add seats to an event
- View all bookings and all registered users with search
- Cannot book tickets or open "My Bookings"

**General**
- Light / dark mode toggle (remembers your choice, no flash on load)
- Fully responsive layout, including login and register pages
- Role-based access control on both frontend routes and API endpoints
- Toast notifications and clear error messages

---

## 🛠️ Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7, React Hook Form + Zod, Axios, shadcn/ui (Radix), Lucide icons, Sonner |
| **Backend** | Node.js, Express 5, TypeScript, Mongoose, JSON Web Tokens, bcryptjs, Helmet, CORS, Morgan |
| **Database** | MongoDB (Atlas) |
| **Testing** | Backend: Jest, Supertest, mongodb-memory-server · Frontend: Vitest, React Testing Library |
| **Hosting** | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

---

## 🖼️ Screenshots

### Customer

**Events page** – hero, filters and event cards
![Events page](./screenshots/events_page.png)

**Booking an event** – ticket dialog with live total
![Book event](./screenshots/book_event.png)

**My Bookings** – statistics, details and cancel option
![My bookings](./screenshots/my_bookings.png)

### Administrator

**Dashboard** – platform overview and recent bookings
![Admin dashboard](./screenshots/admin_dashboard.png)

**Manage Events** – create, edit, delete and add seats
![Manage events](./screenshots/manage_events.png)

**All Bookings** – every customer reservation
![Manage bookings](./screenshots/manage_bookings.png)

**Manage Users** – registered accounts and roles
![Manage users](./screenshots/manage_users.png)

---

## 📁 Project structure

```
event_booking_system/
├── backend/
│   ├── src/
│   │   ├── config/          # database + environment helpers
│   │   ├── controllers/     # request handlers
│   │   ├── middleware/      # auth, admin and role checks
│   │   ├── models/          # Mongoose models (User, Event, Booking)
│   │   ├── routes/          # Express routes
│   │   ├── scripts/         # createAdmin.ts
│   │   ├── services/        # business logic (transactions live here)
│   │   ├── types/           # Express type extensions
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/               # Jest + Supertest tests
│   └── .env.example
├── frontend/
│   ├── public/              # favicon, icons, manifest
│   ├── src/
│   │   ├── components/      # admin, common, events, layout, ui
│   │   ├── context/         # AuthContext, ThemeContext
│   │   ├── pages/           # auth, events, bookings, admin
│   │   ├── routes/          # AppRoutes, ProtectedRoute
│   │   ├── services/        # Axios API clients
│   │   ├── test/            # Vitest tests
│   │   └── types/
│   ├── vercel.json
│   └── .env.example
├── screenshots/             # images used in this README
└── README.md
```

---

## 🚀 Run the project locally

### Prerequisites

- **Node.js 20 or later** and npm
- **Git**
- A **MongoDB database with replica-set support**. The easiest option is a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

> ⚠️ **Why a replica set?** Booking and cancelling use MongoDB transactions, which do not work on a plain standalone `mongod`. A local standalone database will fail when booking. Use Atlas, or start a local replica set.

### 1. Clone the repository

```bash
git clone https://github.com/Dp20703/event_booking_system.git
cd event_booking_system
```

### 2. Set up and start the backend

```bash
cd backend
npm install
```

Create your environment file:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell or CMD)
copy .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/event_ticket_booking
JWT_SECRET=<a-long-random-string>
CLIENT_URL=http://localhost:5173
```

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Create the first admin account.** Registration always creates normal users, so admins come from a script. Add these two lines to `.env`, then run the script:

```env
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=choose-a-strong-password
```

```bash
npm run admin:create
```

Remove the two lines from `.env` afterwards. Then start the API:

```bash
npm run dev
```

The API runs at **http://localhost:5000**. Check it at http://localhost:5000/api/health.

### 3. Set up and start the frontend

Open a **second terminal** from the project root:

```bash
cd frontend
npm install

# macOS / Linux
cp .env.example .env
# Windows
copy .env.example .env
```

The default `.env` already points to your local backend:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open **http://localhost:5173**.

### 4. Try it out

1. Register a new account on the site and book a ticket.
2. Log in with the admin account you created. You are taken to `/admin`.
3. As admin, add an event under **Manage Events**, and check **Bookings** and **Users**.

### Useful commands

| Where | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start the API with auto-reload |
| `backend` | `npm run build` | Compile TypeScript to `dist/` |
| `backend` | `npm start` | Run the compiled server |
| `backend` | `npm test` | Run all backend tests |
| `backend` | `npm run test:coverage` | Backend tests with coverage |
| `backend` | `npm run typecheck` | Type-check without building |
| `frontend` | `npm run dev` | Start the Vite dev server |
| `frontend` | `npm run build` | Type-check and build for production |
| `frontend` | `npm test` | Run all frontend tests |
| `frontend` | `npm run test:coverage` | Frontend tests with coverage |

> Backend tests start an in-memory MongoDB replica set, so the **first run downloads a MongoDB binary** and needs internet access.

---

## 🔐 Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|:---:|---|
| `PORT` | No | Port the API listens on (default `5000`) |
| `MONGODB_URI` | **Yes** | MongoDB connection string (must support transactions) |
| `JWT_SECRET` | **Yes** | Secret used to sign login tokens |
| `CLIENT_URL` | **Yes** | Exact frontend URL allowed by CORS, with no trailing slash |
| `ADMIN_EMAIL` | Script only | Email for `npm run admin:create` |
| `ADMIN_PASSWORD` | Script only | Password for `npm run admin:create` |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|---|:---:|---|
| `VITE_API_URL` | **Yes** | Base URL of the API, ending in `/api` |

---

## 📡 API reference

Base URL: `https://event-booking-system-xjlr.onrender.com/api`
Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Service health check |
| POST | `/auth/register` | Public | Create a customer account |
| POST | `/auth/login` | Public | Log in and receive a token |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/events` | Public | List all events |
| GET | `/events/search` | Public | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| GET | `/events/:id` | Public | Single event |
| POST | `/events` | Admin | Create an event |
| PUT | `/events/:id` | Admin | Update an event |
| DELETE | `/events/:id` | Admin | Delete an event |
| POST | `/events/:id/add-seats` | Admin | Add seats to an event |
| POST | `/bookings` | **Customer only** | Book tickets |
| GET | `/bookings/my` | **Customer only** | Current user's bookings |
| GET | `/bookings/:id` | Owner or Admin | Single booking |
| PATCH | `/bookings/:id/cancel` | Owner or Admin | Cancel a booking and return seats |
| GET | `/admin/bookings` | Admin | All bookings |
| GET | `/admin/users` | Admin | All users |
| GET | `/admin/dashboard` | Admin | Admin dashboard check |

---

## ☁️ Deployment

**Backend on Render** (Web Service, Root Directory `backend`)

| Setting | Value |
|---|---|
| Build command | `npm install --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Environment | `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (the Vercel URL), `NODE_ENV=production` |

**Frontend on Vercel** (Vite, Root Directory `frontend`)

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment | `VITE_API_URL=https://event-booking-system-xjlr.onrender.com/api` |

`frontend/vercel.json` rewrites all routes to `index.html`, so refreshing pages such as `/events` or `/admin` works. In MongoDB Atlas, allow network access from Render (`0.0.0.0/0`).

---

## 🧪 Test report

| Suite | Tool | Result |
|---|---|---|
| Backend | Jest + Supertest + mongodb-memory-server | ✅ **5 / 5 suites passed · 70 / 70 tests passed** (46.6 s) |
| Frontend | Vitest + React Testing Library | ✅ All tests pass (coverage below) |

Run them yourself with `npm run test:coverage` inside `backend/` or `frontend/`.

### Coverage summary

| Project | Statements | Branches | Functions | Lines |
|---|:---:|:---:|:---:|:---:|
| **Backend** | **87.47%** | **81.12%** | **92.15%** | **86.95%** |
| **Frontend** | **34.48%** | **23.35%** | **22.75%** | **35.23%** |

The backend covers its API thoroughly: authentication, event management and search, booking and cancellation (including seat accounting), and role-based access such as admins being blocked from booking. The frontend tests focus on the login and register forms, route protection, the navbar (including the admin and customer differences), the theme toggle and the app shell. Admin pages and some booking screens are not yet covered by automated tests.

### Backend coverage – details

| File | Stmts | Branch | Funcs | Lines | Uncovered lines |
|---|---:|---:|---:|---:|---|
| **All files** | **87.47** | **81.12** | **92.15** | **86.95** | |
| **src** | 100 | 100 | 100 | 100 | |
| ↳ `app.ts` | 100 | 100 | 100 | 100 | |
| **src/config** | 83.33 | 50 | 100 | 80 | |
| ↳ `env.ts` | 83.33 | 50 | 100 | 80 | 5 |
| **src/controllers** | 79.33 | 79.45 | 91.3 | 77.62 | |
| ↳ `admin.controller.ts` | 38.46 | 100 | 0 | 27.27 | 9-18, 27-36 |
| ↳ `auth.controller.ts` | 85.18 | 80 | 100 | 84 | 14, 48, 64, 85 |
| ↳ `booking.controller.ts` | 78.94 | 75 | 100 | 76.92 | 46-48, 63, 74, 82, 99, 110, 127, 144-152 |
| ↳ `event.controller.ts` | 82.06 | 80.45 | 100 | 80.91 | …, 226, 237, 254, 298-300, 319, 343, 366, 387-389 |
| **src/middleware** | 93.75 | 85.71 | 100 | 93.33 | |
| ↳ `admin.middleware.ts` | 85.71 | 75 | 100 | 83.33 | 9 |
| ↳ `auth.middleware.ts` | 94.11 | 83.33 | 100 | 93.75 | 32 |
| ↳ `role.middleware.ts` | 100 | 100 | 100 | 100 | |
| **src/models** | 100 | 100 | 100 | 100 | |
| ↳ `booking.model.ts` | 100 | 100 | 100 | 100 | |
| ↳ `event.model.ts` | 100 | 100 | 100 | 100 | |
| ↳ `user.model.ts` | 100 | 100 | 100 | 100 | |
| **src/routes** | 100 | 100 | 100 | 100 | |
| ↳ `admin.routes.ts` | 100 | 100 | 100 | 100 | |
| ↳ `auth.routes.ts` | 100 | 100 | 100 | 100 | |
| ↳ `booking.routes.ts` | 100 | 100 | 100 | 100 | |
| ↳ `event.routes.ts` | 100 | 100 | 100 | 100 | |
| **src/services** | 95.28 | 86.95 | 90 | 95.28 | |
| ↳ `admin.service.ts` | 71.42 | 100 | 0 | 71.42 | 5, 12 |
| ↳ `auth.service.ts` | 100 | 100 | 100 | 100 | |
| ↳ `booking.service.ts` | 92.3 | 81.25 | 100 | 92.3 | 81, 107, 122 |
| ↳ `event.service.ts` | 100 | 87.5 | 100 | 100 | 110-114, 126 |

### Frontend coverage – details

| File | Stmts | Branch | Funcs | Lines | Uncovered lines |
|---|---:|---:|---:|---:|---|
| **All files** | **34.48** | **23.35** | **22.75** | **35.23** | |
| **src** | 100 | 100 | 100 | 100 | |
| ↳ `App.tsx` | 100 | 100 | 100 | 100 | |
| **src/components/admin** | 3.5 | 0 | 0 | 3.84 | |
| ↳ `AdminHeader.tsx` | 0 | 0 | 0 | 0 | 9-35 |
| ↳ `AdminLayout.tsx` | 0 | 0 | 0 | 0 | 9-36 |
| ↳ `AdminSidebar.tsx` | 25 | 0 | 0 | 25 | 17-31 |
| ↳ `DeleteConfirmDialog.tsx` | 0 | 0 | 0 | 0 | 13-14 |
| ↳ `EventFormDialog.tsx` | 3.33 | 0 | 0 | 3.7 | 20-69 |
| ↳ `StatCard.tsx` | 0 | 0 | 0 | 0 | 11 |
| **src/components/common** | 100 | 100 | 100 | 100 | |
| ↳ `ThemeToggle.tsx` | 100 | 100 | 100 | 100 | |
| **src/components/events** | 21.66 | 9.09 | 22.72 | 22.03 | |
| ↳ `BookingDialog.tsx` | 5.71 | 0 | 0 | 5.88 | 34-192 |
| ↳ `EventCard.tsx` | 20 | 0 | 0 | 20 | 21-74 |
| ↳ `EventGrid.tsx` | 66.66 | 71.42 | 66.66 | 66.66 | 37, 68-71 |
| ↳ `FilterBar.tsx` | 30 | 100 | 22.22 | 30 | 18, 44-66, 86-116 |
| ↳ `Hero.tsx` | 100 | 100 | 100 | 100 | |
| **src/components/layout** | 61.53 | 64 | 33.33 | 61.53 | |
| ↳ `Navbar.tsx` | 61.53 | 64 | 33.33 | 61.53 | 21-22, 113-132 |
| **src/components/ui** | 70.58 | 0 | 0 | 70.58 | |
| ↳ `button.tsx` | 60 | 0 | 0 | 60 | 45-46 |
| ↳ `dialog.tsx` | 72.72 | 100 | 0 | 72.72 | 19, 34, 58, 72, 86, 101 |
| ↳ `input.tsx` | 66.66 | 100 | 0 | 66.66 | 7 |
| ↳ `label.tsx` | 75 | 100 | 0 | 75 | 16 |
| **src/context** | 70 | 57.14 | 78.57 | 70.17 | |
| ↳ `AuthContext.tsx` | 54.28 | 50 | 57.14 | 54.28 | 35-42, 50-55, 59-62, 66-67, 81 |
| ↳ `ThemeContext.tsx` | 92 | 60 | 100 | 95.45 | 62 |
| **src/data** | 100 | 100 | 100 | 100 | |
| ↳ `mockEvents.ts` | 100 | 100 | 100 | 100 | |
| **src/lib** | 0 | 100 | 0 | 0 | |
| ↳ `utils.ts` | 0 | 100 | 0 | 0 | 5 |
| **src/pages** | 50 | 100 | 0 | 50 | |
| ↳ `NotFound.tsx` | 50 | 100 | 0 | 50 | 2 |
| **src/pages/admin** | 0 | 0 | 0 | 0 | |
| ↳ `AdminBookings.tsx` | 0 | 0 | 0 | 0 | 7-93 |
| ↳ `AdminDashboard.tsx` | 0 | 0 | 0 | 0 | 13-131 |
| ↳ `AdminEvents.tsx` | 0 | 0 | 0 | 0 | 9-203 |
| ↳ `AdminUsers.tsx` | 0 | 0 | 0 | 0 | 7-75 |
| **src/pages/auth** | 82.81 | 76.92 | 100 | 82.81 | |
| ↳ `Login.tsx` | 86.2 | 78.57 | 100 | 86.2 | 26-27, 35-36 |
| ↳ `Register.tsx` | 80 | 75 | 100 | 80 | 22-23, 27-28, 32-33, 52 |
| **src/pages/bookings** | 0 | 0 | 0 | 0 | |
| ↳ `MyBookings.tsx` | 0 | 0 | 0 | 0 | 43-395 |
| **src/pages/events** | 47.25 | 31.94 | 40.9 | 46.59 | |
| ↳ `Events.tsx` | 47.25 | 31.94 | 40.9 | 46.59 | …, 52, 157-159, 181-187, 205-228, 233-253, 297 |
| **src/routes** | 100 | 90 | 100 | 100 | |
| ↳ `AppRoutes.tsx` | 100 | 100 | 100 | 100 | |
| ↳ `ProtectedRoute.tsx` | 100 | 90 | 100 | 100 | 39 |
| **src/services** | 11.76 | 5.55 | 0 | 12.5 | |
| ↳ `admin.service.ts` | 4.76 | 0 | 0 | 5.26 | 41-48, 53-85 |
| ↳ `api.ts` | 33.33 | 25 | 0 | 33.33 | 11-17 |
| ↳ `auth.service.ts` | 14.28 | 100 | 0 | 14.28 | 11-23 |
| **src/types** | 100 | 100 | 100 | 100 | |
| ↳ `event.types.ts` | 100 | 100 | 100 | 100 | |
| **src/utils** | 77.77 | 77.77 | 100 | 77.77 | |
| ↳ `error.ts` | 77.77 | 77.77 | 100 | 77.77 | 16, 23 |

*Coverage generated with the V8 provider.*

---

## 🤖 My AI Usage

I used AI assistants during this project and I am responsible for reviewing, running and understanding everything that is submitted.

### Claude (Anthropic)

Claude was used as a pair-programming assistant on an existing version of the project. It helped with:

| Area | What the AI helped with |
|---|---|
| **UI features** | Adding light/dark mode (theme context, toggle, no-flash script), and making the login and register pages fit the screen and be responsive |
| **Access control** | Hiding "My Bookings" from admins, adding the `ProtectedRoute` component, and adding the `authorizeRoles` middleware so admins cannot create or list personal bookings |
| **Bug fixing** | Fixing the missing `@types/morgan` build error, the unused-variable build error, toasts that never displayed, the refresh-on-`/bookings` logout, the login redirect that ignored the page the user came from, and stale test data that did not match the Event category enum |
| **Cleanup** | Finding and removing unused files, empty placeholder files and unused npm dependencies |
| **Branding** | Designing the favicon and app icons and updating `index.html` |
| **Deployment** | Guidance and config for Vercel (`vercel.json`) and Render (build/start commands, environment variables, CORS), plus a `.gitignore` for the backend |
| **Tests and docs** | Adding unit tests for the new role middleware, route guard, navbar and theme toggle, and drafting this README |

### ChatGPT (OpenAI)

> **TODO – fill this in before submitting:** describe what you used ChatGPT for (for example generating code, debugging, writing tests, or explanations), and which parts of the project it touched.

### How I verified AI output

- Ran TypeScript type-checks and production builds for both apps
- Ran the automated test suites and the coverage reports shown above
- Tested the deployed application manually as both a customer and an admin
- Reviewed the generated code and removed anything I did not need

> **TODO – add one or two sentences** on the parts you designed and wrote yourself (for example the overall architecture, database models and booking rules).

---

## 👤 Author

**Darshan** · [GitHub – Dp20703](https://github.com/Dp20703)
