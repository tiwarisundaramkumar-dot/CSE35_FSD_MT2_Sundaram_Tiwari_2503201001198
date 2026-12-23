import React from 'react';
import ProductCard from './ProductCard.jsx';
import { AlertCircleIcon, SearchIcon } from './Icons.jsx';

function SkeletonCard() {
  return (
    <div className="product-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-media" />
      <div className="product-body">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line medium" />
        <div className="skeleton skeleton-line full" />
        <div className="skeleton skeleton-line full" />
        <div className="product-footer">
          <div className="skeleton skeleton-price" />
          <div className="skeleton skeleton-btn" />
        </div>
      </div>
    </div>
  );
}

export default function ProductGrid({
  products,
  loading,
  error,
  cartQuantities,
  addingProductId,
  onAddToCart,
  onViewProduct,
  onRetry,
  onResetFilters,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card error-state" role="alert">
        <span className="state-icon">
          <AlertCircleIcon size={28} />
        </span>
        <h2>Could not load products</h2>
        <p>{error}</p>
        <p className="state-hint">
          Make sure the Express backend is running on <code>http://localhost:5000</code>.
        </p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state-card">
        <span className="state-icon">
          <SearchIcon size={28} />
        </span>
        <h2>No matching products found</h2>
        <p>Try a different search term or switch back to all categories.</p>
        <button type="button" className="btn-secondary" onClick={onResetFilters}>
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={cartQuantities[product.id] || 0}
          isAdding={addingProductId === product.id}
          onAddToCart={onAddToCart}
          onViewProduct={onViewProduct}
        />
      ))}
    </div>
  );
}
