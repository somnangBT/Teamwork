# 🌸 Salon Management System (Full Stack)

This project is separated into two independent folders:
- **`frontend/`**: Vue 3 + Vite + Pinia + PrimeVue Single-Page Application.
- **`backend/`**: Node.js + Express + TypeScript + TypeORM + MySQL (4-Layer: Controller, Model, Service, Route).

---

## 📁 Project Structure

```
Salon/
├── frontend/               # Vue.js 3 Frontend Application
│   ├── src/
│   ├── public/
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── backend/                # Node.js Express TypeORM Backend
│   ├── src/
│   │   ├── controllers/    # Controllers Layer
│   │   ├── models/         # Models / Entities Layer (Relational Tables)
│   │   ├── services/       # Services Layer (Business Logic)
│   │   ├── routes/         # Routes Layer (API Endpoints)
│   │   ├── config/         # Database & Seeder
│   │   ├── middlewares/    # Auth & Error Handlers
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
├── package.json            # Root workspace scripts
└── README.md
```

---

## 🚀 How to Run the Applications

### 1. Run the Backend (`http://localhost:5000`)
```bash
cd backend
npm run dev
```
*(Or from root: `npm run dev:backend`)*

Make sure MySQL is running with database `salon_db`.

---

### 2. Run the Frontend (`http://localhost:5173`)
Open another terminal:
```bash
cd frontend
npm run dev
```
*(Or from root: `npm run dev:frontend`)*

---

## 🛠️ Build for Production
- **Build Frontend**: `cd frontend && npm run build` (or from root: `npm run build:frontend`)
- **Build Backend**: `cd backend && npm run build` (or from root: `npm run build:backend`)
