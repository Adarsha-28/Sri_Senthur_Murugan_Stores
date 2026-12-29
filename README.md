# Sri Senthur Murugan Stores — Sales Management System

A full-stack MERN sales recording and reporting application for **Sri Senthur Murugan Stores**.

## Tech Stack

- **Frontend**: React, Vite, React Router, TanStack Query, Axios, Lucide React
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT (HTTP-only cookies), bcrypt, Zod, ExcelJS

## Project Structure

```text
sri-senthur-murugan-stores/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/db.js
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── scripts/seed.js
│       └── utils/
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/
        ├── features/
        ├── services/
        └── utils/
```

## Local Setup

### 1. Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ssms_sales
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_ORIGIN=http://localhost:5173
ADMIN_NAME=Store Administrator
ADMIN_EMAIL=admin@store.com
ADMIN_PASSWORD=admin123
```

Seed the initial admin user and default categories, then start the server:

```bash
npm run seed
npm run dev
```

The API runs at `http://localhost:5000` with a health check at `GET /api/v1/health`.

### 2. Frontend

```bash
cd frontend
npm install
```

Create `.env` from `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the development server:

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

## Deployment

- **Database**: MongoDB Atlas (`MONGODB_URI`)
- **Backend (Render / Railway)**: Set root directory to `backend`, build command `npm install`, start command `npm start`, `NODE_ENV=production`, and `FRONTEND_ORIGIN=https://<your-frontend-domain>`. Run `npm run seed` once against the production database.
- **Frontend (Vercel / Netlify)**: Set root directory to `frontend`, build command `npm run build`, output directory `dist`, and `VITE_API_BASE_URL=https://<your-backend-domain>/api/v1`.
