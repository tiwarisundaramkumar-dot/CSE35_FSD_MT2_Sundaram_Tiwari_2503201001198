import React from 'react';
import { MinusIcon, PlusIcon, TrashIcon } from './Icons.jsx';
import { formatCurrency } from '../utils/format.js';

export default function CartItem({ item, isUpdating, onUpdateQty, onRemove }) {
  return (
    <div className={`cart-item ${isUpdating ? 'is-updating' : ''}`}>
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <div className="cart-item-top">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            type="button"
            className="icon-btn danger"
            disabled={isUpdating}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <TrashIcon size={15} />
          </button>
        </div>

        <p className="cart-item-unit">
          {formatCurrency(item.price)} each
          {item.lineSavings > 0 && (
            <span className="cart-item-saved">
              Saved {formatCurrency(item.lineSavings)}
            </span>
          )}
        </p>

        <div className="cart-item-bottom">
          <div className="qty-stepper">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateQty(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              <MinusIcon size={14} />
            </button>
            <span>{item.quantity}</span>
            <button
              type="button"
              disabled={isUpdating || item.quantity >= item.stock}
              onClick={() => onUpdateQty(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              <PlusIcon size={14} />
            </button>
          </div>

          <strong className="cart-item-total">
            {formatCurrency(item.lineTotal)}
          </strong>
        </div>
      </div>
    </div>
  );
}
