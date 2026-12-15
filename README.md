# ElectroStock — Inventory & Stock Management System

A simple, clean MERN stack web application for a small electronics shop to manage products, monitor low-stock alerts, and prevent staff from selling items that are out of stock.

## Tech Stack

- **MongoDB & Mongoose**: Data persistence and schema validation
- **Express.js & Node.js**: REST API with JWT authentication and centralized error handling
- **React.js & React Router**: Responsive frontend with reusable components

## Features Implemented

- **Authentication**: Register and login with `bcryptjs` password hashing and JWT tokens. All inventory and dashboard routes are protected.
- **Product CRUD**: Create, view, edit, and delete products (`name`, unique `sku`, `category`, `price`, `quantity`, `lowStockThreshold`).
- **Inventory Operations**: Stock-in and stock-out actions via `PATCH /api/products/:id/stock`. Uses an atomic conditional MongoDB update (`quantity >= requested`) to reject stock-out requests that exceed available stock.
- **Search & Filters**: Search by product name or SKU, filter by category, and filter by low-stock status.
- **Dashboard**: Displays total product count, total units in stock, low-stock product count, and a low-stock alert table.
- **Validation & Error Handling**: Validates required fields, positive price, non-negative quantity/threshold, duplicate SKU (`409`), invalid ObjectIds (`400`), missing resources (`404`), and unauthorized access (`401`).

## Project Structure

```text
electronics-shop/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── .env.example
│   └── vite.config.js
└── .gitignore
```

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env if needed (PORT, MONGO_URI, JWT_SECRET)
npm run dev
```
The backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Environment Variables

### `backend/.env` (see `backend/.env.example`)
| Variable | Description | Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/electronics_shop` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_jwt_secret_key_here` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |

### `frontend/.env` (optional, see `frontend/.env.example`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | API base URL (defaults to `/api` via Vite proxy) | `http://localhost:5000/api` |

## REST API Endpoints

### Auth
- `POST /api/auth/register` — Register a new staff account (`{ name, email, password }`)
- `POST /api/auth/login` — Login and receive JWT (`{ email, password }`)
- `GET /api/auth/me` — Get current authenticated user (Protected)

### Products (All Protected — requires `Authorization: Bearer <token>`)
- `GET /api/products?search=&category=&lowStock=` — List products with optional search & filters
- `POST /api/products` — Create a new product
- `GET /api/products/:id` — Get a single product by ID
- `PUT /api/products/:id` — Update a product
- `DELETE /api/products/:id` — Delete a product
- `PATCH /api/products/:id/stock` — Stock-in or stock-out (`{ action: "in" | "out", quantity: number }`)

### Dashboard (Protected)
- `GET /api/dashboard/summary` — Returns `totalProducts`, `totalUnits`, `lowStockCount`, `lowStockProducts`, and `categories`
