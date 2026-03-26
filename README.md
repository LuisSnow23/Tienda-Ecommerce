# 🛍️ ShopWave

A full-stack e-commerce app built with React, TypeScript, Node.js and PostgreSQL. Features JWT authentication, Cloudinary image uploads, and an admin panel to manage products and orders.

## Features

- 🔐 JWT Authentication (register/login)
- 🛒 Shopping cart with persistent state
- 📦 Product listing with filters, search and pagination
- 🖼️ Image uploads via Cloudinary
- 📋 Order placement with stock management (DB transactions)
- 🛠️ Admin panel — manage products & update order statuses
- 📱 Responsive layout

## Tech Stack

**Frontend** — React 18, TypeScript, Vite, React Router v6, Axios

**Backend** — Node.js, Express, PostgreSQL, JWT, bcryptjs, Cloudinary, Multer

## Project Structure

```
shopwave/
├── frontend/
│   └── src/
│       ├── api/          # Axios endpoints
│       ├── components/   # Navbar, ProductCard
│       ├── pages/        # Home, Products, Cart, Auth, Orders, Admin
│       ├── store/        # AuthContext, CartContext
│       └── types/        # TypeScript interfaces
├── backend/
│   ├── controllers/      # auth, products, orders, categories
│   ├── middleware/        # JWT auth + admin guard
│   ├── routes/
│   ├── db/               # schema.sql, connection, cloudinary config
│   └── index.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Cloudinary account (free tier works)

### 1. Clone & setup DB
```bash
git clone https://github.com/your-username/shopwave.git
cd shopwave
psql -U postgres -f backend/db/schema.sql
```

### 2. Configure backend
```bash
cd backend
cp .env.example .env
# Fill in DB credentials + JWT_SECRET + Cloudinary keys
npm install
npm run dev
# API on http://localhost:3001
```

### 3. Run frontend
```bash
cd frontend
npm install
npm run dev
# App on http://localhost:5173
```

### Default admin account
- Email: `admin@shopwave.com`
- Password: `password`

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/me` | ✓ | Get current user |
| GET | `/api/products` | — | List products (filters, pagination) |
| GET | `/api/products/:id` | — | Get product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| GET | `/api/categories` | — | List categories |
| POST | `/api/orders` | ✓ | Place order |
| GET | `/api/orders/my` | ✓ | My orders |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

## License

MIT
