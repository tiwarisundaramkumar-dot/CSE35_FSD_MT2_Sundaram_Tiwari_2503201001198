import React, { useEffect, useState } from 'react';
import {
  CloseIcon,
  MinusIcon,
  PlusIcon,
  StarIcon,
  TruckIcon,
} from './Icons.jsx';
import {
  formatCategoryLabel,
  formatCurrency,
  getOriginalPrice,
} from '../utils/format.js';

export default function ProductModal({
  isOpen,
  product,
  loading,
  error,
  quantityInCart,
  isAdding,
  onClose,
  onAddToCart,
}) {
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setActiveImage(product.thumbnail || (product.images && product.images[0]) || '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const images =
    product && Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product?.thumbnail
        ? [product.thumbnail]
        : [];

  const availableToAdd = product ? Math.max(0, product.stock - quantityInCart) : 0;
  const discount = product ? Math.round(Number(product.discountPercentage) || 0) : 0;
  const originalPrice = product
    ? getOriginalPrice(product.price, product.discountPercentage)
    : 0;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <CloseIcon size={20} />
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details from Express API...</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <p className="error-text">{error}</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-grid">
            <div className="modal-gallery">
              <div className="modal-main-image-wrap">
                {activeImage && (
                  <img
                    src={activeImage}
                    alt={product.title}
                    className="modal-main-image"
                  />
                )}
                {discount >= 5 && (
                  <span className="discount-badge">-{discount}% OFF</span>
                )}
              </div>

              {images.length > 1 && (
                <div className="modal-thumbs">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      className={`thumb-btn ${activeImage === img ? 'active' : ''}`}
                      onClick={() => setActiveImage(img)}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img src={img} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <div className="product-meta-row">
                <span className="product-category">
                  {formatCategoryLabel(product.category)}
                </span>
                {product.brand && (
                  <span className="brand-pill">{product.brand}</span>
                )}
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-rating-row">
                <span className="rating-chip">
                  <StarIcon size={14} />
                  {Number(product.rating || 0).toFixed(1)}
                </span>
                <span className="stock-label">
                  {product.stock > 0
                    ? `${product.stock} in stock`
                    : 'Out of stock'}
                </span>
              </div>

              <div className="modal-price-row">
                <span className="modal-price">{formatCurrency(product.price)}</span>
                {discount >= 5 && (
                  <>
                    <span className="price-original">
                      {formatCurrency(originalPrice)}
                    </span>
                    <span className="savings-pill">
                      Save {formatCurrency(originalPrice - product.price)}
                    </span>
                  </>
                )}
              </div>

              <p className="modal-description">{product.description}</p>

              <div className="modal-specs">
                {product.warrantyInformation && (
                  <div>
                    <span className="spec-label">Warranty</span>
                    <span className="spec-value">{product.warrantyInformation}</span>
                  </div>
                )}
                {product.shippingInformation && (
                  <div>
                    <span className="spec-label">Shipping</span>
                    <span className="spec-value">{product.shippingInformation}</span>
                  </div>
                )}
                {product.returnPolicy && (
                  <div>
                    <span className="spec-label">Returns</span>
                    <span className="spec-value">{product.returnPolicy}</span>
                  </div>
                )}
                {product.sku && (
                  <div>
                    <span className="spec-label">SKU</span>
                    <span className="spec-value">{product.sku}</span>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <div className="qty-stepper large">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || availableToAdd === 0}
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon size={15} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, availableToAdd), q + 1))
                    }
                    disabled={quantity >= availableToAdd || availableToAdd === 0}
                    aria-label="Increase quantity"
                  >
                    <PlusIcon size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary modal-add-btn"
                  disabled={availableToAdd === 0 || isAdding}
                  onClick={async () => {
                    await onAddToCart(product.id, quantity);
                    onClose();
                  }}
                >
                  {isAdding
                    ? 'Adding...'
                    : availableToAdd === 0
                      ? 'Max Stock in Cart'
                      : `Add to Cart — ${formatCurrency(product.price * quantity)}`}
                </button>
              </div>

              {quantityInCart > 0 && (
                <p className="in-cart-note">
                  You already have {quantityInCart} of this item in your cart.
                </p>
              )}

              <div className="shipping-note">
                <TruckIcon size={16} />
                <span>Free standard shipping on orders over $100</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
