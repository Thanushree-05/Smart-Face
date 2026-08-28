import React, { createContext, useState, useCallback } from 'react';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  /**
   * Add a toast notification
   * @param {{ type?: 'success' | 'error' | 'warning' | 'info', title?: string, message: string, duration?: number }} toast
   */
  const addToast = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newToast = { id, type, title, message, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((message, title = 'Success', duration = 4000) => {
    addToast({ type: 'success', title, message, duration });
  }, [addToast]);

  const error = useCallback((message, title = 'Error', duration = 5000) => {
    addToast({ type: 'error', title, message, duration });
  }, [addToast]);

  const warning = useCallback((message, title = 'Warning', duration = 4500) => {
    addToast({ type: 'warning', title, message, duration });
  }, [addToast]);

  const info = useCallback((message, title = 'Information', duration = 4000) => {
    addToast({ type: 'info', title, message, duration });
  }, [addToast]);

  const value = {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
    </ToastContext.Provider>
  );
};
