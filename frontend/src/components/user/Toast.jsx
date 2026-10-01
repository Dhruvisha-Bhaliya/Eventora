import React, { useEffect } from 'react';
import '../../styles/user/Toast.css';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-icon">
        {type === 'success' ? '✓' : '⚠'}
      </div>

      <div className="toast-content">
        <strong>
          {type === 'success' ? 'Success!' : 'Something went wrong'}
        </strong>
        <span>{message}</span>
      </div>

      <button className="toast-close" onClick={onClose}>
        ×
      </button>
    </div>
  );
};

export default Toast;