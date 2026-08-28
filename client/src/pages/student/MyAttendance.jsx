import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import AttendancePercentage from '../../components/attendance/AttendancePercentage';
import Loader from '../../components/common/Loader';
import attendanceService from '../../services/attendanceService';
import { ATTENDANCE_THRESHOLD } from '../../utils/calculatePercentage';
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Percent,
} from 'lucide-react';

export default function MyAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await attendanceService.getMyAttendance();
        if (response) setData(response);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="My Attendance">
        <Loader type="page" text="Loading course attendance breakdown..." />
      </DashboardLayout>
    );
  }

  const subjectWise = data?.subjectWise || [];

  // Safe margin calculation: how many classes can be missed without dropping below 75%
  // Or how many classes must be attended consecutively to achieve 75%
  const calculateMargin = (present, total) => {
    const currentPct = (present / total) * 100;
    if (currentPct >= ATTENDANCE_THRESHOLD) {
      // (present) / (total + x) >= 0.75 => x <= (present / 0.75) - total
      const safeSkip = Math.floor(present / 0.75 - total);
      return {
        status: 'safe',
        text: safeSkip > 0 ? `Can miss up to ${safeSkip} more lecture${safeSkip > 1 ? 's' : ''}` : 'On the threshold limit',
      };
    } else {
      // (present + y) / (total + y) >= 0.75 => y >= (0.75 * total - present) / 0.25
      const needAttend = Math.ceil((0.75 * total - present) / 0.25);
      return {
        status: 'warning',
        text: `Need to attend next ${needAttend} lecture${needAttend > 1 ? 's' : ''} consecutively`,
      };
    }
  };

  return (
    <DashboardLayout title="My Attendance Breakdown">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Course Attendance Breakdown</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Detailed per-subject lecture attendance counts and exam eligibility forecasting
        </p>
      </div>

      {/* Subject Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {subjectWise.map((sub) => {
          const margin = calculateMargin(sub.present, sub.total);
          const isEligible = sub.percentage >= ATTENDANCE_THRESHOLD;

          return (
            <div
              key={sub.subjectCode}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all space-y-4"
            >
              <div>
                {/* Title & Badge */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-xs flex items-center justify-center border border-blue-100 flex-shrink-0">
                      {sub.subjectCode}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{sub.subjectName}</h3>
                      <span className="text-xs text-slate-400 font-mono">{sub.subjectCode}</span>
                    </div>
                  </div>
                  <AttendancePercentage percentage={sub.percentage} />
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        sub.percentage >= 85
                          ? 'bg-emerald-500'
                          : isEligible
                          ? 'bg-blue-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${sub.percentage}%` }}
                    />
                  </div>
                </div>

                {/* Stat Matrix */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-xs text-slate-400 block font-medium">Conducted</span>
                    <span className="text-base font-bold text-slate-800">{sub.total}</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-900">
                    <span className="text-xs text-emerald-600 block font-medium">Attended</span>
                    <span className="text-base font-bold text-emerald-700">{sub.present}</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-900">
                    <span className="text-xs text-rose-600 block font-medium">Missed</span>
                    <span className="text-base font-bold text-rose-700">{sub.total - sub.present}</span>
                  </div>
                </div>
              </div>

              {/* Forecast Margin Footer */}
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  margin.status === 'safe'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {margin.status === 'safe' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                )}
                <span className="font-semibold">{margin.text}</span>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
