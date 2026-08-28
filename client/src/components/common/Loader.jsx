import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Reusable Loader Component
 * @param {'spinner' | 'page' | 'skeleton'} type
 */
export default function Loader({
  type = 'spinner',
  text = 'Loading...',
  size = 'md',
  className = '',
}) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  if (type === 'page') {
    return (
      <div className={`min-h-[50vh] flex flex-col items-center justify-center p-8 text-slate-500 ${className}`}>
        <Loader2 className={`${sizes.lg} animate-spin text-blue-600 mb-3`} />
        <p className="text-sm font-medium text-slate-600">{text}</p>
      </div>
    );
  }

  if (type === 'skeleton') {
    return (
      <div className={`animate-pulse space-y-4 ${className}`}>
        <div className="h-6 bg-slate-200 rounded-lg w-1/3" />
        <div className="h-24 bg-slate-100 rounded-xl" />
        <div className="h-40 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 text-slate-600 ${className}`}>
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-blue-600`} />
      {text && <span className="text-sm font-medium">{text}</span>}
    </div>
  );
}
