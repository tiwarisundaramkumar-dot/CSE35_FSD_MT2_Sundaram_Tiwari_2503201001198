import React from 'react';
import { BagIcon, CloseIcon, SearchIcon } from './Icons.jsx';

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  cartCount,
  onOpenCart,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onClearSearch();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="brand-mark">
            <BagIcon size={19} />
          </span>
          <span className="brand-text">
            Cart<span>ify</span>
          </span>
        </a>

        <form className="search-form" onSubmit={handleSubmit} role="search">
          <span className="search-icon">
            <SearchIcon size={17} />
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, perfume)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              <CloseIcon size={15} />
            </button>
          )}
        </form>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
        >
          <BagIcon size={19} />
          <span className="cart-trigger-label">Cart</span>
          <span className={`cart-badge ${cartCount > 0 ? 'has-items' : ''}`}>
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
