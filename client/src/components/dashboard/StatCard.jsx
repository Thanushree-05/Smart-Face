import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Reusable Metric Stat Card Component
 */
export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'up',
  color = 'blue',
  className = '',
}) {
  const colorStyles = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-100',
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
    },
    rose: {
      bg: 'bg-rose-50',
      text: 'text-rose-600',
      border: 'border-rose-100',
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-100',
    },
    indigo: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      border: 'border-indigo-100',
    },
  };

  const scheme = colorStyles[color] || colorStyles.blue;

  return (
    <div className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4 transition-all hover:shadow-md ${className}`}>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">
          {title}
        </p>
        <h4 className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1 truncate">
          {value}
        </h4>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {trend && (
            <span
              className={`inline-flex items-center text-xs font-semibold ${
                trendType === 'up' ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trendType === 'up' ? (
                <TrendingUp className="h-3.5 w-3.5 mr-1" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 mr-1" />
              )}
              {trend}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-slate-500 truncate">{subtitle}</span>
          )}
        </div>
      </div>

      {Icon && (
        <div className={`h-12 w-12 rounded-xl ${scheme.bg} ${scheme.text} flex items-center justify-center flex-shrink-0 shadow-sm`}>
          <Icon className="h-6 w-6" />
        </div>
      )}
    </div>
  );
}
