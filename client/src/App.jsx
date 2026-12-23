import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  API_BASE_URL,
  addToCart,
  clearCart,
  fetchCart,
  fetchCartSummary,
  fetchProductById,
  fetchProducts,
  removeCartItem,
  searchProducts,
  updateCartItemQuantity,
} from './api/apiClient.js';
import Header from './components/Header.jsx';
import CategoryFilter from './components/CategoryFilter.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';

const EMPTY_SUMMARY = {
  uniqueItems: 0,
  totalItems: 0,
  subtotal: 0,
  discount: 0,
  taxRate: 0.1,
  tax: 0,
  shipping: 0,
  freeShippingThreshold: 100,
  remainingForFreeShipping: 100,
  total: 0,
};

export default function App() {
  // Catalog state
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  // Search / filter / sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  // Cart state (synced strictly with Express backend)
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(EMPTY_SUMMARY);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addingProductId, setAddingProductId] = useState(null);
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);

  // Product detail modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingProductDetail, setLoadingProductDetail] = useState(false);
  const [productDetailError, setProductDetailError] = useState('');

  // Toast notifications
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const searchMountedRef = useRef(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load initial catalog from Express
  const loadAllProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const data = await fetchProducts({ limit: 30 });
      const list = Array.isArray(data?.products) ? data.products : [];
      setProducts(list);
      setActiveSearch('');
      const uniqueCategories = Array.from(
        new Set(list.map((p) => p.category).filter(Boolean))
      ).sort();
      setAllCategories(uniqueCategories);
    } catch (err) {
      setProductsError(err.message || 'Failed to load products.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Execute search via Express /products/search?q=...
  const runSearch = useCallback(
    async (rawQuery) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) {
        await loadAllProducts();
        return;
      }

      setLoadingProducts(true);
      setProductsError('');
      try {
        const data = await searchProducts(trimmed);
        const list = Array.isArray(data?.products) ? data.products : [];
        setProducts(list);
        setActiveSearch(trimmed);
        setSelectedCategory('all');
      } catch (err) {
        setProductsError(err.message || 'Search failed.');
      } finally {
        setLoadingProducts(false);
      }
    },
    [loadAllProducts]
  );

  // Sync cart & summary from Express
  const syncCartFromServer = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(Array.isArray(cartData?.items) ? cartData.items : []);
      setCartSummary(summaryData || EMPTY_SUMMARY);
    } catch (err) {
      console.error('Failed to sync cart:', err.message);
    }
  }, []);

  // Initial load on mount
  useEffect(() => {
    loadAllProducts();
    syncCartFromServer();
  }, [loadAllProducts, syncCartFromServer]);

  // Debounced live search
  useEffect(() => {
    if (!searchMountedRef.current) {
      searchMountedRef.current = true;
      return undefined;
    }

    const timer = setTimeout(() => {
      runSearch(searchQuery);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery, runSearch]);

  // Map productId -> quantity in cart
  const cartQuantities = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  // Filtered & sorted products for display
  const visibleProducts = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? products
        : products.filter((p) => p.category === selectedCategory);

    const copy = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        copy.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        copy.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'discount-desc':
        copy.sort(
          (a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0)
        );
        break;
      default:
        break;
    }
    return copy;
  }, [products, selectedCategory, sortBy]);

  // Open product detail modal via GET /products/:id
  const handleViewProduct = useCallback(async (productId) => {
    setModalOpen(true);
    setLoadingProductDetail(true);
    setProductDetailError('');
    setSelectedProduct(null);
    try {
      const product = await fetchProductById(productId);
      setSelectedProduct(product);
    } catch (err) {
      setProductDetailError(err.message || 'Unable to load product details.');
    } finally {
      setLoadingProductDetail(false);
    }
  }, []);

  // Add item via POST /cart
  const handleAddToCart = useCallback(
    async (productId, quantity = 1) => {
      setAddingProductId(productId);
      try {
        const res = await addToCart(productId, quantity);
        setCartItems(res.cart?.items || []);
        setCartSummary(res.summary || EMPTY_SUMMARY);
        showToast(
          `Added ${quantity > 1 ? `${quantity} × ` : ''}${res.item?.title || 'item'} to cart`
        );
      } catch (err) {
        showToast(err.message || 'Could not add item to cart.', 'error');
      } finally {
        setAddingProductId(null);
      }
    },
    [showToast]
  );

  // Update quantity via PUT /cart/:id
  const handleUpdateQty = useCallback(
    async (itemId, nextQuantity) => {
      setUpdatingItemId(itemId);
      try {
        const res = await updateCartItemQuantity(itemId, nextQuantity);
        setCartItems(res.cart?.items || []);
        setCartSummary(res.summary || EMPTY_SUMMARY);
        if (nextQuantity === 0) {
          showToast('Item removed from cart');
        }
      } catch (err) {
        showToast(err.message || 'Could not update quantity.', 'error');
      } finally {
        setUpdatingItemId(null);
      }
    },
    [showToast]
  );

  // Remove single item via DELETE /cart/:id
  const handleRemoveItem = useCallback(
    async (itemId) => {
      setUpdatingItemId(itemId);
      try {
        const res = await removeCartItem(itemId);
        setCartItems(res.cart?.items || []);
        setCartSummary(res.summary || EMPTY_SUMMARY);
        showToast(`Removed ${res.removedItem?.title || 'item'} from cart`);
      } catch (err) {
        showToast(err.message || 'Could not remove item.', 'error');
      } finally {
        setUpdatingItemId(null);
      }
    },
    [showToast]
  );

  // Clear entire cart via DELETE /cart/
  const handleClearCart = useCallback(async () => {
    setIsClearingCart(true);
    try {
      const res = await clearCart();
      setCartItems(res.cart?.items || []);
      setCartSummary(res.summary || EMPTY_SUMMARY);
      showToast('Cart cleared');
    } catch (err) {
      showToast(err.message || 'Could not clear cart.', 'error');
    } finally {
      setIsClearingCart(false);
    }
  }, [showToast]);

  // Demo checkout action
  const handleCheckout = useCallback(async () => {
    const orderTotal = cartSummary.total;
    setIsClearingCart(true);
    try {
      const res = await clearCart();
      setCartItems(res.cart?.items || []);
      setCartSummary(res.summary || EMPTY_SUMMARY);
      setIsCartOpen(false);
      showToast(`Order placed successfully! Total: $${orderTotal.toFixed(2)}`);
    } catch (err) {
      showToast(err.message || 'Checkout failed.', 'error');
    } finally {
      setIsClearingCart(false);
    }
  }, [cartSummary.total, showToast]);

  // Refresh cart & summary when opening drawer (hits GET /cart and GET /cart/summary)
  const handleOpenCart = useCallback(() => {
    setIsCartOpen(true);
    syncCartFromServer();
  }, [syncCartFromServer]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
  }, []);

  return (
    <div id="top" className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={runSearch}
        onClearSearch={handleClearSearch}
        cartCount={cartSummary.totalItems}
        onOpenCart={handleOpenCart}
      />

      <main className="main-content container">
        <section className="hero-banner">
          <div className="hero-copy">
            <span className="hero-eyebrow">Curated Catalog</span>
            <h1>Everything you need, delivered fast.</h1>
            <p>
              Browse live products, compare details, and manage your cart seamlessly
              — powered by a dedicated Express REST API.
            </p>
          </div>
          <div className="hero-stats">
            <div className="stat-chip">
              <strong>{products.length}</strong>
              <span>Products</span>
            </div>
            <div className="stat-chip">
              <strong>$100+</strong>
              <span>Free Shipping</span>
            </div>
            <div className="stat-chip">
              <strong>{cartSummary.totalItems}</strong>
              <span>In Your Cart</span>
            </div>
          </div>
        </section>

        <CategoryFilter
          categories={allCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalShown={visibleProducts.length}
          activeSearch={activeSearch}
        />

        <ProductGrid
          products={visibleProducts}
          loading={loadingProducts}
          error={productsError}
          cartQuantities={cartQuantities}
          addingProductId={addingProductId}
          onAddToCart={handleAddToCart}
          onViewProduct={handleViewProduct}
          onRetry={() => (activeSearch ? runSearch(activeSearch) : loadAllProducts())}
          onResetFilters={handleClearSearch}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>
            <strong>Cartify</strong> — React + Express Shopping Cart
          </p>
          <p className="footer-api">
            API connected to <code>{API_BASE_URL}</code>
          </p>
        </div>
      </footer>

      <ProductModal
        isOpen={modalOpen}
        product={selectedProduct}
        loading={loadingProductDetail}
        error={productDetailError}
        quantityInCart={selectedProduct ? cartQuantities[selectedProduct.id] || 0 : 0}
        isAdding={selectedProduct ? addingProductId === selectedProduct.id : false}
        onClose={() => setModalOpen(false)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        updatingItemId={updatingItemId}
        isClearing={isClearingCart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
