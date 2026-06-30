# SBI — AI Business Intelligence SaaS Platform

A MERN-stack multi-tenant business management platform for Somali SMEs: sales, inventory, customers, financial reports, and a rule-based AI assistant.

## Stack

- **Frontend:** React 18 + Vite, React Router v6, TanStack Query, Zustand, CSS Modules
- **Backend:** Node.js + Express, MongoDB + Mongoose, Socket.IO, JWT auth
- **Tests:** Jest + Supertest + mongodb-memory-server (backend)

## Project structure

```
SBI-Platform/
├── backend/    Express API (port 5000)
└── frontend/   React app (port 3000, Vite dev server)
```

## Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a connection string to a remote instance)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in real values — see below
npm run dev             # nodemon, http://localhost:5000
```

Required `.env` values:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing auth tokens — **change in production** |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `CLIENT_URL` | Frontend origin, used for CORS + Socket.IO + password-reset links |
| `EMAIL_HOST` / `EMAIL_PORT` / `EMAIL_USER` / `EMAIL_PASS` | SMTP creds for password-reset emails (nodemailer) |
| `CLOUDINARY_*` | Not currently wired up — reserved for future product-image upload |
| `OPENAI_API_KEY` | Optional — if a real `sk-...` key is set, the AI Assistant uses OpenAI; otherwise it falls back to a built-in rule-based engine over your own data |

### Frontend

```bash
cd frontend
npm install
npm run dev    # http://localhost:3000, proxies /api to localhost:5000
```

### First-run data

The platform starts empty. Register a company owner from the landing page (`/login` → there is no public signup form yet, use `POST /api/auth/register` directly, or run the seed script below), then either:

- Add products, customers, and sales manually through the UI, or
- Run the demo seed script:

```bash
cd backend
node src/scripts/seed.js
```

This seeds 8 products, 8 customers, and 30 sales spread across the last 90 days for the first `company_owner` account found (or `admin@sbi.io` if present).

## Tests

```bash
cd backend
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

Tests run against an in-memory MongoDB instance (`mongodb-memory-server`) — they never touch your real database.

## Multi-tenancy

Every resource is scoped by `company_id`, and optionally `branch_id` for branch-scoped roles (`branch_manager`, `sales_officer`, `inventory_officer`, `accountant`). Company owners have `branch_id: null` and see all branches. Always filter list/detail queries through `src/utils/buildFilter.js` rather than hand-rolling the filter — several past bugs came from controllers that built `{ company_id, branch_id: req.user.branch_id }` directly, which silently returns empty results for owners.

## Known gaps / not implemented

- **Billing:** `Company.subscription` is a schema field only — no Stripe/payment gateway is wired up. All companies behave as `free` plan.
- **Image uploads:** `multer` + `cloudinary` are installed but unused — `Product.image` is a plain string field with no upload UI.
- **Public self-signup:** registration currently requires a direct API call; there's no `/register` page in the frontend.
