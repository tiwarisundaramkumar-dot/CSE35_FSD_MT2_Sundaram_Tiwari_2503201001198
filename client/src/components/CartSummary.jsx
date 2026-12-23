import React from 'react';
import { TruckIcon } from './Icons.jsx';
import { formatCurrency } from '../utils/format.js';

export default function CartSummary({ summary, onCheckout, disabled }) {
  const threshold = summary.freeShippingThreshold || 100;
  const progress = Math.min(100, Math.round(((summary.subtotal || 0) / threshold) * 100));
  const qualifiesForFree = summary.subtotal >= threshold && summary.subtotal > 0;

  return (
    <div className="cart-summary">
      {summary.subtotal > 0 && (
        <div className={`shipping-progress-box ${qualifiesForFree ? 'done' : ''}`}>
          <div className="shipping-progress-text">
            <TruckIcon size={15} />
            {qualifiesForFree ? (
              <span>You unlocked free standard shipping!</span>
            ) : (
              <span>
                Add <strong>{formatCurrency(summary.remainingForFreeShipping)}</strong>{' '}
                more for free shipping
              </span>
            )}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Items ({summary.totalItems})</dt>
          <dd>{formatCurrency(summary.subtotal)}</dd>
        </div>

        {summary.discount > 0 && (
          <div className="summary-row savings-row">
            <dt>Product savings</dt>
            <dd>-{formatCurrency(summary.discount)}</dd>
          </div>
        )}

        <div className="summary-row">
          <dt>Estimated tax ({Math.round((summary.taxRate || 0.1) * 100)}%)</dt>
          <dd>{formatCurrency(summary.tax)}</dd>
        </div>

        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>
            {summary.shipping === 0 ? (
              <span className="free-tag">Free</span>
            ) : (
              formatCurrency(summary.shipping)
            )}
          </dd>
        </div>

        <div className="summary-row total-row">
          <dt>Order Total</dt>
          <dd>{formatCurrency(summary.total)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn-primary checkout-btn"
        disabled={disabled}
        onClick={onCheckout}
      >
        Checkout — {formatCurrency(summary.total)}
      </button>
    </div>
  );
}
