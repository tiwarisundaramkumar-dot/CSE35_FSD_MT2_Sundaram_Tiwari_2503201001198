import React from 'react';
import { formatCategoryLabel } from '../utils/format.js';

export default function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  totalShown,
  activeSearch,
}) {
  return (
    <section className="toolbar">
      <div className="category-scroll" role="tablist" aria-label="Filter by category">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          className={`category-pill ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => onSelectCategory('all')}
        >
          All Products
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat)}
          >
            {formatCategoryLabel(cat)}
          </button>
        ))}
      </div>

      <div className="toolbar-meta">
        <span className="result-count">
          {activeSearch ? (
            <>
              <strong>{totalShown}</strong> result{totalShown === 1 ? '' : 's'} for &ldquo;
              {activeSearch}&rdquo;
            </>
          ) : (
            <>
              <strong>{totalShown}</strong> product{totalShown === 1 ? '' : 's'}
            </>
          )}
        </span>

        <label className="sort-control">
          <span className="sr-only">Sort products</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="sort-select"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Top Rated</option>
            <option value="discount-desc">Biggest Discount</option>
          </select>
        </label>
      </div>
    </section>
  );
}
