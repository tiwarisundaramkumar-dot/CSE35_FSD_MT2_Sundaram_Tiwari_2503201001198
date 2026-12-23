import React from 'react';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from './Icons.jsx';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      className={`toast ${isError ? 'toast-error' : 'toast-success'}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast-icon">
        {isError ? <AlertCircleIcon size={18} /> : <CheckCircleIcon size={18} />}
      </span>
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <CloseIcon size={14} />
      </button>
    </div>
  );
}
