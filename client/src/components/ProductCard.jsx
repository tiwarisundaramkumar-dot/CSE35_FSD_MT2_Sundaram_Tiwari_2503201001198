import React from 'react';
import { EyeIcon, PlusIcon, StarIcon } from './Icons.jsx';
import {
  formatCategoryLabel,
  formatCurrency,
  getOriginalPrice,
} from '../utils/format.js';

export default function ProductCard({
  product,
  quantityInCart,
  isAdding,
  onAddToCart,
  onViewProduct,
}) {
  const discount = Math.round(Number(product.discountPercentage) || 0);
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;
  const maxReached = !outOfStock && quantityInCart >= product.stock;

  return (
    <article className="product-card">
      <div
        className="product-media"
        onClick={() => onViewProduct(product.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewProduct(product.id);
          }
        }}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="product-image"
        />
        {discount >= 5 && <span className="discount-badge">-{discount}%</span>}
        <button
          type="button"
          className="quick-view-btn"
          onClick={(e) => {
            e.stopPropagation();
            onViewProduct(product.id);
          }}
        >
          <EyeIcon size={14} />
          Quick View
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-category">
            {formatCategoryLabel(product.category)}
          </span>
          <span className="product-rating" title={`Rated ${product.rating} out of 5`}>
            <StarIcon size={13} />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3
          className="product-title"
          onClick={() => onViewProduct(product.id)}
        >
          {product.title}
        </h3>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current">{formatCurrency(product.price)}</span>
            {discount >= 5 && (
              <span className="price-original">{formatCurrency(originalPrice)}</span>
            )}
          </div>

          <button
            type="button"
            className={`btn-add ${quantityInCart > 0 ? 'in-cart' : ''}`}
            disabled={outOfStock || maxReached || isAdding}
            onClick={() => onAddToCart(product.id, 1)}
          >
            {isAdding ? (
              'Adding...'
            ) : outOfStock ? (
              'Out of Stock'
            ) : maxReached ? (
              'Max Stock'
            ) : (
              <>
                <PlusIcon size={15} />
                {quantityInCart > 0 ? `Add (${quantityInCart})` : 'Add'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
