const {
  TAX_RATE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} = require('../config/constants');
const { getProductById } = require('./productService');

// In-memory cart storage (resets when server restarts)
let cartItems = [];

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getOriginalUnitPrice(price, discountPercentage = 0) {
  if (!discountPercentage || discountPercentage <= 0 || discountPercentage >= 100) {
    return price;
  }
  return roundMoney(price / (1 - discountPercentage / 100));
}

function formatCartItem(item) {
  const lineTotal = roundMoney(item.price * item.quantity);
  const originalUnitPrice = getOriginalUnitPrice(item.price, item.discountPercentage);
  const lineSavings = roundMoney((originalUnitPrice - item.price) * item.quantity);

  return {
    ...item,
    originalUnitPrice,
    lineTotal,
    lineSavings: Math.max(0, lineSavings),
  };
}

/**
 * Return all items currently in the cart.
 */
function getCart() {
  const items = cartItems.map(formatCartItem);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    uniqueItems: items.length,
    totalItems,
  };
}

/**
 * Calculate cart totals, savings, tax, and shipping.
 */
function getCartSummary() {
  const items = cartItems.map(formatCartItem);
  const uniqueItems = items.length;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const discount = roundMoney(items.reduce((sum, item) => sum + item.lineSavings, 0));
  const tax = roundMoney(subtotal * TAX_RATE);
  const shipping =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const remainingForFreeShipping =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : roundMoney(FREE_SHIPPING_THRESHOLD - subtotal);
  const total = roundMoney(subtotal + tax + shipping);

  return {
    uniqueItems,
    totalItems,
    subtotal,
    discount,
    taxRate: TAX_RATE,
    tax,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping,
    total,
  };
}

/**
 * Add an item to the cart using verified product data from DummyJSON.
 */
async function addItem(productId, quantity = 1) {
  const numericId = Number(productId);
  const qty = Number(quantity);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    const error = new Error('productId must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(qty) || qty <= 0) {
    const error = new Error('quantity must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  const product = await getProductById(numericId);
  const maxStock = Number.isFinite(product.stock) ? product.stock : 99;

  if (maxStock <= 0) {
    const error = new Error(`${product.title} is currently out of stock`);
    error.statusCode = 400;
    throw error;
  }

  const existing = cartItems.find((item) => item.id === product.id);

  if (existing) {
    const newQty = existing.quantity + qty;
    if (newQty > maxStock) {
      const error = new Error(
        `Only ${maxStock} unit(s) of "${product.title}" are available in stock`
      );
      error.statusCode = 400;
      throw error;
    }
    existing.quantity = newQty;
    existing.stock = maxStock;
    return {
      item: formatCartItem(existing),
      cart: getCart(),
      summary: getCartSummary(),
    };
  }

  if (qty > maxStock) {
    const error = new Error(
      `Only ${maxStock} unit(s) of "${product.title}" are available in stock`
    );
    error.statusCode = 400;
    throw error;
  }

  const newItem = {
    id: product.id,
    productId: product.id,
    title: product.title,
    price: Number(product.price),
    discountPercentage: Number(product.discountPercentage || 0),
    brand: product.brand || '',
    category: product.category || '',
    thumbnail: product.thumbnail || (product.images && product.images[0]) || '',
    stock: maxStock,
    quantity: qty,
  };

  cartItems.push(newItem);

  return {
    item: formatCartItem(newItem),
    cart: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Update quantity of an existing cart item. Removes item if quantity === 0.
 */
function updateItemQuantity(id, quantity) {
  const numericId = Number(id);
  const qty = Number(quantity);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    const error = new Error('Cart item ID must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(qty) || qty < 0) {
    const error = new Error('quantity must be a non-negative integer');
    error.statusCode = 400;
    throw error;
  }

  const index = cartItems.findIndex((item) => item.id === numericId);
  if (index === -1) {
    const error = new Error(`Cart item with id ${numericId} not found`);
    error.statusCode = 404;
    throw error;
  }

  if (qty === 0) {
    const [removed] = cartItems.splice(index, 1);
    return {
      removedItem: formatCartItem(removed),
      item: null,
      cart: getCart(),
      summary: getCartSummary(),
    };
  }

  const target = cartItems[index];
  if (qty > target.stock) {
    const error = new Error(
      `Only ${target.stock} unit(s) of "${target.title}" are available in stock`
    );
    error.statusCode = 400;
    throw error;
  }

  target.quantity = qty;

  return {
    item: formatCartItem(target),
    cart: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Remove a single item from the cart by ID.
 */
function removeItem(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const error = new Error('Cart item ID must be a positive integer');
    error.statusCode = 400;
    throw error;
  }

  const index = cartItems.findIndex((item) => item.id === numericId);
  if (index === -1) {
    const error = new Error(`Cart item with id ${numericId} not found`);
    error.statusCode = 404;
    throw error;
  }

  const [removed] = cartItems.splice(index, 1);
  return {
    removedItem: formatCartItem(removed),
    cart: getCart(),
    summary: getCartSummary(),
  };
}

/**
 * Clear every item from the cart.
 */
function clearCart() {
  cartItems = [];
  return {
    message: 'Cart cleared successfully',
    cart: getCart(),
    summary: getCartSummary(),
  };
}

module.exports = {
  getCart,
  getCartSummary,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
};
