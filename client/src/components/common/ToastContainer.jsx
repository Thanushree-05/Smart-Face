import React from 'react';
import useToast from '../../hooks/useToast';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts || toasts.length === 0) return null;

  const getToastStyle = (type) => {
    switch (type) {
      case 'success':
        return {
          icon: CheckCircle2,
          iconColor: 'text-emerald-500',
          border: 'border-emerald-200',
          bg: 'bg-white',
          titleColor: 'text-emerald-950',
        };
      case 'error':
        return {
          icon: AlertCircle,
          iconColor: 'text-rose-500',
          border: 'border-rose-200',
          bg: 'bg-white',
          titleColor: 'text-rose-950',
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          iconColor: 'text-amber-500',
          border: 'border-amber-200',
          bg: 'bg-white',
          titleColor: 'text-amber-950',
        };
      case 'info':
      default:
        return {
          icon: Info,
          iconColor: 'text-blue-500',
          border: 'border-blue-200',
          bg: 'bg-white',
          titleColor: 'text-blue-950',
        };
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none p-2 sm:p-0">
      {toasts.map((toast) => {
        const style = getToastStyle(toast.type);
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-xl ${style.bg} ${style.border} animate-in slide-in-from-top-3 fade-in duration-200 transition-all`}
            role="alert"
          >
            <Icon className={`h-5 w-5 ${style.iconColor} flex-shrink-0 mt-0.5`} />
            <div className="flex-1 min-w-0 text-xs">
              {toast.title && (
                <h5 className={`font-bold ${style.titleColor} text-sm mb-0.5`}>
                  {toast.title}
                </h5>
              )}
              <p className="text-slate-600 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors flex-shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
