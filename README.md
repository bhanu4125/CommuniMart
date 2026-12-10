# CommuniMart 🏘️🛒

### Hyperlocal Gated Community Marketplace & Social Exchange

> Built with **React 18 (Vite) + TypeScript + Tailwind CSS + Framer Motion + TanStack Query + Zustand** on the frontend, and **Node.js + Express (Modular MVC) + MongoDB (Mongoose) + Socket.io** on the backend.

---

## 🌟 Overview & Mission

**CommuniMart** is a production-grade, hyper-polished community marketplace crafted exclusively for residents of a gated residential society (**Green Meadows Gated Community**). It solves the unique domestic challenges of gated living:

1. **Safety & Privacy**: Verified residents only; flat/villa numbers are protected with privacy masking toggles until order confirmation.
2. **Circular Economy & Decluttering**: Pre-loved household goods, power tools, kids toys, and books stay within the society instead of going to landfills.
3. **Hyperlocal Micro-Commerce**: Fresh home bakes, weekend meals, and services (pet sitting, ICSE tutoring, car detailing) offered by verified neighbors.
4. **Zero-Friction Logistics**: Society handover options — Doorstep drop, Security Gate 1 drop-box, or Flat pickup.
5. **Direct UPI QR Integration**: Dynamic UPI payment links and instant QR generation (`upi://pay?pa=...`) alongside Society Escrow.

---

## 📐 Architecture & Monorepo Layout

```mermaid
flowchart LR
  Client["React 18 + Vite PWA\n(Tailwind, TanStack Query, Zustand)"] -->|"REST + Cookies / JWT"| API["Express.js Modular MVC\n(Helmet, Rate Limit, RBAC)"]
  Client <-->|"Socket.io Real-Time"| API
  API -->|"Mongoose ODM"| Mongo[("MongoDB 7")]
  API -->|"Cache / PubSub"| Redis[("Redis 7")]
  API -->|"Signed Uploads"| Media["Cloudinary / Local WebP"]
```

```text
/mart
├── package.json               # Monorepo scripts (dev, seed, build, start)
├── README.md
├── server/                    # Node.js + Express TypeScript MVC
│   ├── src/
│   │   ├── config/            # MongoDB connection & environment
│   │   ├── models/            # User, Product, Order, Message, Notice
│   │   ├── modules/
│   │   │   ├── auth/          # Resident onboarding, JWT in HttpOnly cookies, privacy masking
│   │   │   ├── products/      # Catalog, fuzzy search, block/category filters, availability toggle
│   │   │   ├── orders/        # 4-stage lifecycle, UPI reference, neighbor reviews & badges
│   │   │   ├── chat/          # Real-time resident messenger & quick replies
│   │   │   ├── notices/       # Community notice board & urgent borrow requests
│   │   │   └── admin/         # Committee dashboard, resident verification approvals
│   │   ├── middleware/        # JWT auth, RBAC, rate limiter, error handler
│   │   ├── socket/            # Socket.io real-time engine (chat, pings, status updates)
│   │   ├── scripts/           # Comprehensive seed script (10 residents, 26 items)
│   │   ├── types/             # Shared TypeScript domain contracts
│   │   ├── app.ts             # Express application setup (Helmet, CORS, cookie-parser)
│   │   └── index.ts           # Server bootstrap & WebSocket listener
└── client/                    # React 18+ (Vite) + TypeScript + Tailwind
    ├── src/
    │   ├── components/        # Navbar, BottomNav, ProductCard, ProductDrawer,
    │   │                      # CheckoutModal (UPI QR), OrderTrackingCard, ReviewModal,
    │   │                      # CreateListingModal, NoticeModal, ChatDrawer
    │   ├── pages/             # MarketplacePage, NoticesPage, OrdersPage, MessagesPage, AdminPage
    │   ├── context/           # SocketContext (live messaging & neighbor pings)
    │   ├── stores/            # useAuthStore (Zustand state + 1-click resident switcher)
    │   ├── lib/               # api.ts (Axios), sound.ts (Web Audio API synthesis), utils.ts
    │   └── types/             # Frontend interfaces matching backend contracts
```

---

## 🎨 Scandinavian UX/UI Design System

- **Palette**: Warm residential zinc base (`#fafafa` / `#18181b` dark mode) accented with **Emerald Teal** (`#0f766e` / `#14b8a6`) for tranquility and **Warm Amber** (`#f59e0b`) for alerts, ratings, and urgency.
- **Card Styling**: Frosted glassmorphism (`backdrop-blur-md bg-white/85 dark:bg-zinc-900/85 border border-zinc-200/80 shadow-sm`).
- **Framer Motion Micro-Interactions**:
  - Spring physics (`stiffness: 300, damping: 25`) on card hovers, taps, and drawer transitions.
  - Floating sticky bottom navigation bar with fluid active-tab pill animations for mobile.
  - Pulsing indicator rings for real-time item availability pings.
  - Confetti burst on order placement (`canvas-confetti`).
- **Audio Feedback**: Built-in Web Audio API sound synthesis (clicks, pings, and pleasant celebration chimes) with an instant on/off toggle in the navbar.

---

## 🚀 Quickstart & Commands

### 1. Install Dependencies

```bash
npm install
cd server && npm install
cd ../client && npm install
```

Copy `.env.example` to `.env` before starting the API and replace `JWT_SECRET` with a
random value of at least 32 characters. Keep `.env` out of version control. Demo account
switching is disabled by default; enable it only for a local seeded development database
with both `DEMO_AUTH_ENABLED=true` and `VITE_DEMO_AUTH_ENABLED=true`. Optional
neighborhood codes can be configured through `SOCIETY_VERIFICATION_CODES` as a
comma-separated environment variable. Configure `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM` to enable password recovery. Listing
images are stored under `server/uploads` by default; set `UPLOAD_DIR` to a
persistent directory in production. Uploaded images are converted to WebP.

### 2. Populate Database (Seed Script)

Populates 10 residents across 4 society blocks (`Tower A`, `Tower B`, `Tower C`, `Villa Grove`), 26 realistic products across 8 categories, 4 community notices, and active orders:

```bash
npm run seed
```

### 3. Run Dev Server

Runs both server (`http://localhost:5000`) and client (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
```

Run the backend tests and checks with:

```bash
npm test
npm run lint
npm run format:check
```

The API health endpoint is available at `/health` (also `/api/health`).

---

## 👤 Pre-Seeded Resident Personas for Testing

For local development only, enable `DEMO_AUTH_ENABLED=true` and seed the database to use the resident switcher. Seeded credentials are intentionally for local testing and must not be used in a production database:

1. **Priya Sharma** (`Tower A-402`) — **Verified Seller & Baker**
   - _Badges_: "Trusted Baker", "Prompt Handover", "Verified Resident"
   - _Listings_: Artisanal Country Sourdough Batard, Babka loaf
2. **Vikram Malhotra** (`Tower B-101`) — **Committee Lead & Admin**
   - _Role_: `committee_admin` (Access to Admin Verification Panel)
   - _Listings_: Weekend Hyderabadi Dum Biryani, ICSE Physics Tutoring
3. **Karan Mehra** (`Tower C-302`) — **Electronics Resident**
   - _Listings_: Bose QuietComfort 45, LG 4K Monitor
4. **Sneha Patel** (`Tower A-303`) — **New Resident (Pending Approval)**
   - Test committee approval workflow from Vikram's Admin panel!

### Demo Login Credentials (Local Seed Only)

| Persona         | Role              | Email                    | Password          |
| --------------- | ----------------- | ------------------------ | ----------------- |
| Vikram Malhotra | `committee_admin` | `vikram@greenmeadows.in` | `CommuniMart#123` |
| Priya Sharma    | `verified_seller` | `priya@greenmeadows.in`  | `CommuniMart#123` |
| Karan Mehra     | `resident`        | `karan@greenmeadows.in`  | `CommuniMart#123` |

---

## 🐳 Docker & Production Deployment Guide

Run the full stack (MongoDB, Redis, Express API, and Nginx-served React PWA) with Docker Compose:

```bash
docker compose up --build -d
```

- **Frontend (Nginx)**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000` (`/health` & `/api/health`)
- **MongoDB**: `localhost:27017`
- **Redis**: `localhost:6379`

### Production Checklist

1. Set a strong `JWT_SECRET` (32+ chars) and `JWT_REFRESH_SECRET`.
2. Disable demo shortcuts (`DEMO_AUTH_ENABLED=false`, `VITE_DEMO_AUTH_ENABLED=false`).
3. Configure `MONGODB_URI`, `REDIS_URL`, `CORS_ORIGIN`, and `CLOUDINARY_*` (or persistent `UPLOAD_DIR`).
4. Run `npm run build` and verify `docs/openapi.yml` matches deployed routes.
