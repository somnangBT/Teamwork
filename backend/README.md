# Salon Management Backend API

A complete, production-ready backend built with **Node.js**, **Express**, **TypeScript**, **TypeORM**, and **MySQL**, adhering to a clean **4-Layer Architecture**:
1. **Controllers** (`src/controllers/`)
2. **Models / Entities** (`src/models/`)
3. **Services** (`src/services/`)
4. **Routes** (`src/routes/`)

---

## 🏗️ 4-Layer Architecture Overview

```
backend/
├── src/
│   ├── config/             # TypeORM DataSource & Database Seeder
│   │   ├── data-source.ts
│   │   └── seeder.ts
│   ├── models/             # 1. Models Layer (TypeORM Relational Entities)
│   │   ├── Role.ts
│   │   ├── User.ts
│   │   ├── Category.ts
│   │   ├── Service.ts
│   │   ├── Appointment.ts
│   │   ├── Payment.ts
│   │   ├── Review.ts
│   │   └── index.ts
│   ├── services/           # 2. Services Layer (Business Logic & Queries)
│   │   ├── AuthService.ts
│   │   ├── UserService.ts
│   │   ├── CategoryService.ts
│   │   ├── ServiceCatalogService.ts
│   │   └── AppointmentService.ts
│   ├── controllers/        # 3. Controllers Layer (HTTP Request / Response)
│   │   ├── AuthController.ts
│   │   ├── UserController.ts
│   │   ├── CategoryController.ts
│   │   ├── ServiceController.ts
│   │   └── AppointmentController.ts
│   ├── routes/             # 4. Routes Layer (API Endpoints Mapping)
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   ├── category.routes.ts
│   │   ├── service.routes.ts
│   │   ├── appointment.routes.ts
│   │   └── index.ts
│   ├── middlewares/        # JWT Authentication & Error Handlers
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── app.ts              # Express App setup, CORS, JSON parsing
│   └── server.ts           # Server bootstrap & MySQL Connection
├── .env.example
├── .env
├── package.json
└── tsconfig.json
```

---

## 🗄️ Relational Database Schema

All tables are interconnected with relational foreign keys:

| Table | Relation | Target Table | Description |
| :--- | :--- | :--- | :--- |
| **`roles`** | `OneToMany` | `users` | 1 Role (ADMIN, SPECIALIST, CUSTOMER) has many Users |
| **`users`** | `ManyToOne` | `roles` | Many Users belong to 1 Role |
| **`categories`** | `OneToMany` | `services` | 1 Category has many Services |
| **`services`** | `ManyToOne` | `categories` | Many Services belong to 1 Category |
| **`users`** (Specialists) | `ManyToMany` | `services` | Many Specialists provide Many Services (`specialist_services`) |
| **`appointments`** | `ManyToOne` | `users` (Customer) | Many Appointments belong to 1 Customer |
| **`appointments`** | `ManyToOne` | `users` (Specialist)| Many Appointments belong to 1 Specialist |
| **`appointments`** | `ManyToOne` | `services` | Many Appointments book 1 Service |
| **`appointments`** | `OneToOne` | `payments` | 1 Appointment has 1 Payment record |
| **`reviews`** | `ManyToOne` | `users` (Customer) | Many Reviews written by 1 Customer |
| **`reviews`** | `ManyToOne` | `services` | Many Reviews belong to 1 Service |

---

## 🚀 Getting Started

### 1. Database Configuration
Ensure MySQL is running (e.g. via XAMPP, Docker, or native MySQL):
```sql
CREATE DATABASE salon_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update your `backend/.env` file:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=salon_db

JWT_SECRET=salon_super_secret_jwt_key_2026_dev
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 2. Run the Development Server
```bash
cd backend
npm run dev
```

The database tables and relations will be automatically created (`synchronize: true`), and initial demo data (Roles, Admin, Specialists, Categories, Services) will be seeded!

### 3. Production Build
```bash
npm run build
npm start
```

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a customer or specialist
- `POST /api/auth/login` - Login with email & password
- `GET  /api/auth/me` - Get current logged-in user profile (Requires Bearer token)

### 👥 Users & Specialists (`/api/users`)
- `GET  /api/users/specialists` - Public: List all active salon specialists
- `PUT  /api/users/profile` - Update own user profile
- `GET  /api/users` - Admin: List all users
- `GET  /api/users/:id` - Get user details
- `DELETE /api/users/:id` - Admin: Remove user

### 🏷️ Categories (`/api/categories`)
- `GET    /api/categories` - List categories with services
- `GET    /api/categories/:id` - Get single category
- `POST   /api/categories` - Admin: Create category
- `PUT    /api/categories/:id` - Admin: Update category
- `DELETE /api/categories/:id` - Admin: Delete category

### ✂️ Services (`/api/services`)
- `GET    /api/services` - List services (optional filter `?categoryId=1`)
- `GET    /api/services/:id` - Get single service with specialists & reviews
- `POST   /api/services` - Admin: Create new service with specialist assignment
- `PUT    /api/services/:id` - Admin: Update service
- `DELETE /api/services/:id` - Admin: Delete service

### 📅 Appointments / Bookings (`/api/appointments`)
- `POST   /api/appointments` - Book an appointment (Creates relational payment)
- `GET    /api/appointments/my-appointments` - Get logged-in user's bookings
- `GET    /api/appointments` - Admin/Specialist: View all bookings
- `GET    /api/appointments/:id` - View booking details
- `PATCH  /api/appointments/:id/status` - Update appointment status (`Pending`, `Confirmed`, `In Progress`, `Done`, `Cancelled`)
- `PATCH  /api/appointments/:id/payment-status` - Update payment status (`Pending`, `Paid`, `Failed`, `Refunded`)
- `PATCH  /api/appointments/:id/cancel` - Cancel appointment
