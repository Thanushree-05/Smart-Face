import React from 'react';
import { formatDate } from '../../utils/formatDate';
import { formatTime } from '../../utils/formatTime';
import Loader from '../common/Loader';
import EmptyState from '../common/EmptyState';
import {
  ClipboardCheck,
  ScanFace,
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

/**
 * Reusable Universal Attendance Records Table
 */
export default function AttendanceTable({
  records = [],
  loading = false,
  emptyTitle = 'No attendance logs found',
  emptyDescription = 'There are no recorded attendance entries for this criteria.',
  className = '',
}) {
  if (loading) {
    return <Loader type="page" text="Loading attendance records..." />;
  }

  if (!records || records.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'present':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Present
          </span>
        );
      case 'absent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
            <XCircle className="h-3 w-3 text-rose-600" />
            Absent
          </span>
        );
      case 'late':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200">
            <Clock className="h-3 w-3 text-amber-600" />
            Late
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs">
            {status || 'Unknown'}
          </span>
        );
    }
  };

  const getMethodBadge = (method, confidence) => {
    if (method === 'face-recognition') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-200">
          <ScanFace className="h-3.5 w-3.5 text-blue-600" />
          Face AI ({confidence ? `${(confidence * 100).toFixed(0)}%` : '95%'})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200">
        <UserCheck className="h-3.5 w-3.5 text-slate-500" />
        Manual
      </span>
    );
  };

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <th className="py-3.5 px-4 sm:px-6">Student</th>
            <th className="py-3.5 px-4">Subject & Class</th>
            <th className="py-3.5 px-4">Date & Time</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4 sm:px-6">Verification Method</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
          {records.map((record) => (
            <tr key={record._id} className="hover:bg-slate-50/60 transition-colors">
              {/* Student */}
              <td className="py-3.5 px-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                    {record.student?.name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{record.student?.name || 'Student'}</p>
                    <p className="text-xs text-slate-400 font-mono">
                      {record.student?.studentId || '—'}
                    </p>
                  </div>
                </div>
              </td>

              {/* Subject & Class */}
              <td className="py-3.5 px-4">
                <p className="font-semibold text-slate-800">
                  {record.subject?.subjectName || record.subject?.subjectCode || 'Class Session'}
                </p>
                <p className="text-xs text-slate-400">{record.class?.className || 'Class A'}</p>
              </td>

              {/* Date & Time */}
              <td className="py-3.5 px-4">
                <p className="font-medium text-slate-800">{formatDate(record.date)}</p>
                <p className="text-xs text-slate-400">{record.time || formatTime(record.date)}</p>
              </td>

              {/* Status */}
              <td className="py-3.5 px-4">{getStatusBadge(record.status)}</td>

              {/* Method */}
              <td className="py-3.5 px-4 sm:px-6">
                {getMethodBadge(record.method, record.recognitionConfidence)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
