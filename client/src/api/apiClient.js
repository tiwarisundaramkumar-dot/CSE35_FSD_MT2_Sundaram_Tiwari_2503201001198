// All requests go strictly through the Express backend.
// React never talks directly to the external product source.
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const message =
      (payload && payload.error) || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

// ---------- Products API ----------

export function fetchProducts({ limit, skip } = {}) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (skip !== undefined) params.set('skip', String(skip));
  const query = params.toString();
  return request(`/products${query ? `?${query}` : ''}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

// ---------- Cart API ----------

export function fetchCart() {
  return request('/cart');
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItemQuantity(id, quantity) {
  return request(`/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(id) {
  return request(`/cart/${id}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

export { API_BASE_URL };
