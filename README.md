# Sri Senthur Murugan Stores — Sales Management System

A full-stack MERN sales recording, Cash/GPay tracking, and reporting application built for **Sri Senthur Murugan Stores**.

## Features

- **Dashboard**: Tamil devotional header (Pillayar Suzhi, *Sri Angaalaparameshwari Thunai*, store name, and deity portraits), daily & monthly sales totals, separate **Cash vs. GPay** summaries, category-wise breakdown with progress bars, and a store category showcase.
- **Sales Recording & History**: Quick sale entry with a devotional header banner, **Cash / GPay** payment mode selection, 5-second duplicate-amount confirmation popup, inline **Edit** & **Delete confirmation** modals, and filters by date range, category, and payment mode.
- **Categories**: Create, edit, and activate/deactivate store categories without losing historical sales data.
- **Reports & Excel Export**: Quick presets (**Today**, **This Week**, **This Month**), Cash vs. GPay totals, and `.xlsx` export (Category Summary + Sales Entries) via **ExcelJS**.
- **Security & Accounting**: Integer-paise monetary storage (`Asia/Kolkata` timezone), audit logging on updates/deletes, JWT authentication (HTTP-only cookie + Bearer token fallback), bcrypt password hashing, rate limiting, and Zod validation.

## Tech Stack

- **Frontend**: React, Vite, React Router, TanStack Query, Axios, Lucide React, Custom CSS
- **Backend**: Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Zod, ExcelJS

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
        ├── assets/
        │   ├── categories/
        │   └── deities/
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
- **Backend (Render / Railway)**:
  - Root Directory: `backend`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Environment Variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_ORIGIN=https://<your-frontend-domain>` (comma-separated supported), and seed variables (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
  - Run `npm run seed` once against the production database.
- **Frontend (Vercel / Netlify)**:
  - Root Directory: `frontend`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Environment Variable: `VITE_API_BASE_URL=https://<your-backend-domain>/api/v1`
