const express = require('express');
const {
  getCart,
  getCartSummary,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
} = require('../services/cartService');

const router = express.Router();

// GET /cart/summary - Get cart summary
// Must be registered BEFORE /:id routes.
router.get('/summary', (req, res) => {
  res.json(getCartSummary());
});

// GET /cart - Show cart
router.get('/', (req, res) => {
  res.json(getCart());
});

// POST /cart - Add item to cart
router.post('/', async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body || {};
    const result = await addItem(productId, quantity);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// PUT /cart/:id - Update item quantity
router.put('/:id', (req, res, next) => {
  try {
    const { quantity } = req.body || {};
    const result = updateItemQuantity(req.params.id, quantity);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /cart/:id - Delete single item from cart
router.delete('/:id', (req, res, next) => {
  try {
    const result = removeItem(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /cart/ - Delete entire cart
router.delete('/', (req, res) => {
  res.json(clearCart());
});

module.exports = router;
