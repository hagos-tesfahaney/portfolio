# HAGOS. — Full-Stack Developer Portfolio

Full-stack portfolio website for **Hagos Tesfahaney**, featuring a layered **Express + MySQL** REST API (`backend/`) and a **React + Vite** public showcase & JWT-authenticated admin CMS (`frontend/`).

## Architecture

```
PORTFOLIO/
├── backend/                  # Express + MySQL layered API
│   ├── config/               # env, cors
│   ├── db/                   # database.js, schema.sql, migrate.js, migrations/, seeds/
│   ├── src/
│   │   ├── controllers/      # HTTP request/response handlers (no SQL)
│   │   ├── services/         # Business logic, uploads, email
│   │   ├── routes/           # REST route definitions
│   │   ├── middleware/       # JWT auth, RBAC, Zod validation, errors, rate limits, multer
│   │   ├── validations/      # Zod schemas
│   │   ├── repositories/     # Parameterized MySQL queries
│   │   ├── utils/            # ApiError, asyncHandler, JWT helpers, response format
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/
│   ├── tests/                # Node built-in test runner specs
│   └── .env.example
└── frontend/                 # React 19 + Vite UI & /admin CMS
    ├── public/images/        # Hero portrait & project mockups
    └── src/
        ├── api/              # REST API client
        ├── components/       # Navbar, Hero, About, Skills, Projects, Education, Contact, Footer
        ├── data/             # Fallback seed mirror for offline preview
        ├── pages/            # PortfolioPage (/) and AdminPage (/admin)
        └── styles/           # Warm editorial design tokens & responsive CSS
```

**Backend Flow:** `Routes → Middleware → Validation → Controllers → Services → Repositories → MySQL`

## Setup & Run

### 1. Database (MySQL 8+)

Make sure MySQL is installed and running, then configure `backend/.env`:

```bash
cd backend
cp .env.example .env
# Edit DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, JWT_SECRET, ADMIN_PASSWORD
```

Install backend dependencies, run migrations, and seed initial data:

```bash
npm install
npm run db:migrate
npm run db:seed
```

*(Alternatively, import `backend/db/schema.sql` directly in MySQL Workbench / phpMyAdmin, then run `npm run db:seed` to create the bcrypt-hashed admin account.)*

### 2. Start Backend API

```bash
npm run dev
# Health check: http://localhost:5000/health
# API base URL: http://localhost:5000/api
```

### 3. Start Frontend

```bash
cd ../frontend
npm install
npm run dev
# Portfolio: http://localhost:5173
# Admin CMS: http://localhost:5173/admin
```

## API Endpoints

| Resource | Public | Protected (JWT) |
| --- | --- | --- |
| Auth | `POST /api/auth/login` | `GET /api/auth/me`, `POST /api/auth/register`, `PATCH /api/auth/password` |
| About & CV | `GET /api/about` | `PUT /api/about`, `POST /api/about/cv`, `POST /api/about/avatar`, Focus area CRUD |
| Projects | `GET /api/projects`, `GET /api/projects/:id`, `GET /api/projects/slug/:slug` | `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`, `POST /api/projects/upload` |
| Skills | `GET /api/skills`, `GET /api/skills/:id` | `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` |
| Experience | `GET /api/experience`, `GET /api/experience/:id` | `POST`, `PUT /:id`, `DELETE /:id` |
| Education | `GET /api/education`, `GET /api/education/:id` | `POST`, `PUT /:id`, `DELETE /:id` |
| Contact | `POST /api/contact` | `GET /api/contact`, `PATCH /api/contact/:id/status`, `DELETE /api/contact/:id` |
| Settings | `GET /api/settings` | `GET /api/settings/stats`, `PUT /api/settings` |

## Tests & Build

```bash
# Backend unit & HTTP middleware tests
cd backend && npm test

# Frontend production build
cd frontend && npm run build
```
