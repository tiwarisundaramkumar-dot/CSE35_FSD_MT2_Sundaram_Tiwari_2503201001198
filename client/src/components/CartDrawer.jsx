import React, { useEffect } from 'react';
import CartItem from './CartItem.jsx';
import CartSummary from './CartSummary.jsx';
import { BagIcon, CloseIcon, TrashIcon } from './Icons.jsx';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  updatingItemId,
  isClearing,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <div
      className={`drawer-root ${isOpen ? 'open' : ''}`}
      aria-hidden={!isOpen}
    >
      <div className="drawer-backdrop" onClick={onClose} />

      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
      >
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p className="drawer-subtitle">
              {summary.totalItems} item{summary.totalItems === 1 ? '' : 's'}
              {summary.uniqueItems > 0 ? ` (${summary.uniqueItems} unique)` : ''}
            </p>
          </div>

          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="clear-cart-btn"
                onClick={onClearCart}
                disabled={isClearing}
              >
                <TrashIcon size={14} />
                {isClearing ? 'Clearing...' : 'Clear'}
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close cart"
            >
              <CloseIcon size={20} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <span className="empty-cart-icon">
                <BagIcon size={32} />
              </span>
              <h3>Your cart is empty</h3>
              <p>Add products from the catalog to see them here.</p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-item-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isUpdating={updatingItemId === item.id}
                  onUpdateQty={onUpdateQty}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary
              summary={summary}
              onCheckout={onCheckout}
              disabled={isClearing || updatingItemId !== null}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
