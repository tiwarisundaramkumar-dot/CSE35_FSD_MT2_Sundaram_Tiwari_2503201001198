const express = require('express');
const cors = require('cors');
const { PORT, CLIENT_ORIGIN } = require('./config/constants');
const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');

const app = express();

// Middleware
app.use(
  cors({
    origin: CLIENT_ORIGIN || true,
  })
);
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'shopping-cart-server' });
});

// API Routes
app.use('/products', productsRouter);
app.use('/cart', cartRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  console.error(`[ERROR] ${req.method} ${req.originalUrl} ->`, err.message);
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
  console.log(`Product source: https://dummyjson.com/products`);
});
