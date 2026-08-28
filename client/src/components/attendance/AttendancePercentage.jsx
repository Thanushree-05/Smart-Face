import React from 'react';
import { ATTENDANCE_THRESHOLD } from '../../utils/calculatePercentage';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

/**
 * Reusable Color-Coded Attendance Percentage Badge & Progress Bar
 */
export default function AttendancePercentage({
  percentage = 0,
  size = 'md',
  showBar = false,
  showWarning = false,
  className = '',
}) {
  const num = Number(percentage) || 0;
  const isSatisfactory = num >= ATTENDANCE_THRESHOLD;

  const getColor = () => {
    if (num >= 85) return { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', bar: 'bg-emerald-500' };
    if (num >= ATTENDANCE_THRESHOLD) return { text: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', bar: 'bg-blue-500' };
    return { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', bar: 'bg-rose-500' };
  };

  const scheme = getColor();

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border font-bold text-xs ${scheme.bg} ${scheme.text} ${scheme.border}`}
        >
          {num.toFixed(1)}%
        </span>

        {showWarning && !isSatisfactory && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
            <AlertTriangle className="h-3 w-3" />
            Below {ATTENDANCE_THRESHOLD}% Target
          </span>
        )}
      </div>

      {showBar && (
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${scheme.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, num))}%` }}
          />
        </div>
      )}
    </div>
  );
}
