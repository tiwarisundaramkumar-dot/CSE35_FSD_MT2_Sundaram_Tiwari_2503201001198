const express = require('express');
const {
  getAllProducts,
  searchProducts,
  getProductById,
} = require('../services/productService');

const router = express.Router();

// GET /products - Get all products
router.get('/', async (req, res, next) => {
  try {
    const { limit, skip } = req.query;
    const data = await getAllProducts({
      limit: limit !== undefined ? Number(limit) : undefined,
      skip: skip !== undefined ? Number(skip) : undefined,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/search?q=phone - Search products
// Must be registered BEFORE /:id so "search" isn't treated as an ID.
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q || '';
    const data = await searchProducts(query);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Get product by id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
