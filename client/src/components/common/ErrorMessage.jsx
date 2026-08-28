import React from 'react';
import { AlertCircle, RotateCcw, X } from 'lucide-react';

/**
 * Reusable Error Alert Banner Component
 */
export default function ErrorMessage({
  message = 'An unexpected error occurred.',
  onRetry,
  onDismiss,
  className = '',
}) {
  if (!message) return null;

  return (
    <div className={`p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3 shadow-sm ${className}`}>
      <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="font-semibold text-rose-900">Error</p>
        <p className="mt-0.5 text-rose-700">{message}</p>
      </div>
      <div className="flex items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 font-semibold rounded-lg transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="text-rose-500 hover:text-rose-700 p-1 rounded-md"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
