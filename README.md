# Cartify — Responsive Shopping Cart (React + Express)

A full-stack responsive shopping cart application built from scratch with **React (Vite)** on the frontend and **Express.js** on the backend.

- The **Express backend** is the only layer that communicates with `https://dummyjson.com/products`.
- The **React frontend** communicates strictly with the Express backend (`http://localhost:5000`).

---

## Architecture Flow

```text
React Frontend (localhost:5173)
        │  fetch()
        ▼
Express Backend (localhost:5000)
   ├── /products  ─────────► https://dummyjson.com/products (with 5-min TTL cache)
   └── /cart      ─────────► In-memory cart service (validation, stock check, totals)
```

---

## Folder Structure

```text
shopping-cart-app/
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── config/
│   │   └── constants.js
│   ├── services/
│   │   ├── productService.js
│   │   └── cartService.js
│   └── routes/
│       ├── products.js
│       └── cart.js
└── client/
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── apiClient.js
        ├── utils/
        │   └── format.js
        └── components/
            ├── Icons.jsx
            ├── Header.jsx
            ├── CategoryFilter.jsx
            ├── ProductCard.jsx
            ├── ProductGrid.jsx
            ├── ProductModal.jsx
            ├── CartItem.jsx
            ├── CartSummary.jsx
            ├── CartDrawer.jsx
            └── Toast.jsx
```

---

## Backend API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Server health check |
| `GET` | `/products` | Get all products (supports optional `?limit=` and `?skip=`) |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `GET` | `/products/:id` | Get single product details by numeric ID |
| `POST` | `/cart` | Add item (`{ "productId": 1, "quantity": 1 }`) |
| `GET` | `/cart` | Show all items in the cart |
| `PUT` | `/cart/:id` | Update item quantity (`{ "quantity": 2 }`; `0` removes item) |
| `DELETE` | `/cart/:id` | Delete a single item from the cart |
| `DELETE` | `/cart/` | Delete (clear) the entire cart |
| `GET` | `/cart/summary` | Get subtotal, savings, tax (10%), shipping, and grand total |

> **Important Express route ordering:**
> - `/products/search` is registered **before** `/products/:id` so `"search"` is not parsed as an `:id`.
> - `/cart/summary` is registered **before** `/:id` routes.

---

## How to Run (Step by Step)

### Prerequisites
- **Node.js 18+** (Node 20/22/24 recommended for native `fetch` and `node --watch`)
- **npm**

### 1. Start the Express Backend
Open Terminal 1:
```bash
cd server
npm install
npm run dev
```
Server runs at `http://localhost:5000`.

### 2. Start the React Frontend
Open Terminal 2:
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 3. Quick API Verification (Optional)
```bash
curl http://localhost:5000/products
curl "http://localhost:5000/products/search?q=phone"
curl http://localhost:5000/products/1
curl -X POST http://localhost:5000/cart -H "Content-Type: application/json" -d '{"productId":1,"quantity":2}'
curl http://localhost:5000/cart
curl http://localhost:5000/cart/summary
curl -X PUT http://localhost:5000/cart/1 -H "Content-Type: application/json" -d '{"quantity":3}'
curl -X DELETE http://localhost:5000/cart/1
curl -X DELETE http://localhost:5000/cart/
```

---

## Build for Production (Frontend)

```bash
cd client
npm run build
npm run preview
```

---

## Key Features
- Responsive layout across desktop (4 columns), tablet (2–3 columns), and mobile (1 column)
- Live debounced search via Express `/products/search?q=...`
- Category filter pills and client-side sorting (price, rating, discount)
- Product Quick View modal loading fresh data via `GET /products/:id`
- Slide-over cart drawer with quantity stepper, stock validation, remove item, and clear cart
- Real-time order summary (subtotal, product savings, 10% tax, free shipping progress bar over $100)
- Server-side price integrity (client sends only `productId` and `quantity`)

---

## Screenshots

### 1. Home & Product Catalog (`GET /products`)
![Home Catalog](./screenshots/01-home-catalog.png)

### 2. Live Search Results (`GET /products/search?q=phone`)
![Search Results](./screenshots/02-search-results.png)

### 3. Product Detail Quick View Modal (`GET /products/:id`)
![Product Detail Modal](./screenshots/03-product-modal.png)

### 4. Slide-Over Cart Drawer & Summary (`GET /cart`, `GET /cart/summary`)
![Cart Drawer](./screenshots/04-cart-drawer.png)
