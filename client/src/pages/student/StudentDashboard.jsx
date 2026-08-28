import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import AttendancePercentage from '../../components/attendance/AttendancePercentage';
import Loader from '../../components/common/Loader';
import useAuth from '../../hooks/useAuth';
import attendanceService from '../../services/attendanceService';
import { ATTENDANCE_THRESHOLD } from '../../utils/calculatePercentage';
import {
  GraduationCap,
  Percent,
  CheckCircle2,
  XCircle,
  ScanFace,
  AlertTriangle,
  BookOpen,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
} from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const response = await attendanceService.getMyAttendance();
        if (response) {
          setData(response);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStudentData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Student Portal">
        <Loader type="page" text="Loading your academic attendance data..." />
      </DashboardLayout>
    );
  }

  const overall = data?.overall || {
    total: 60,
    present: 52,
    absent: 8,
    percentage: 86.67,
  };

  const subjectWise = data?.subjectWise || [
    { subjectCode: 'CS301', subjectName: 'Data Structures', total: 18, present: 16, percentage: 88.89 },
    { subjectCode: 'CS304', subjectName: 'Machine Learning', total: 14, present: 13, percentage: 92.86 },
    { subjectCode: 'CS302', subjectName: 'Database Systems', total: 16, present: 14, percentage: 87.5 },
    { subjectCode: 'IS201', subjectName: 'Computer Networks', total: 12, present: 9, percentage: 75.0 },
  ];

  // Data for Pie Chart (Present vs Absent)
  const pieData = [
    { name: 'Present', value: overall.present, color: '#10b981' },
    { name: 'Absent', value: overall.absent, color: '#f43f5e' },
  ];

  // Subjects with warning (at or below threshold)
  const lowAttendanceSubjects = subjectWise.filter(
    (s) => s.percentage <= ATTENDANCE_THRESHOLD
  );

  return (
    <DashboardLayout title="Student Attendance">
      {/* Student Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-semibold mb-2">
            <GraduationCap className="h-3.5 w-3.5" />
            Student Academic Profile
          </div>
          <h2 className="text-2xl font-bold">{user?.name || 'Rahul Varma'}</h2>
          <p className="text-blue-100 text-xs sm:text-sm mt-1">
            Roll No: <span className="font-semibold text-white">{user?.rollNumber || '2026-CSE-042'}</span> • {user?.department || 'Computer Science & Engineering'} ({user?.semester || '6th Semester'} - Sec {user?.section || 'A'})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 flex items-center gap-2.5">
            <ScanFace className="h-5 w-5 text-emerald-300" />
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-blue-200 block">Biometric State</span>
              <span className="text-xs font-bold text-white">✓ Enrolled</span>
            </div>
          </div>

          <Link
            to="/student/profile"
            className="px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
          >
            My Profile
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Low Attendance Warning Alert if any subject <= 75% */}
      {lowAttendanceSubjects.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 shadow-sm flex items-start gap-3.5">
          <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-amber-950">Attendance Attention Required</h4>
            <p className="text-amber-800 mt-0.5">
              You are on the eligibility threshold in{' '}
              <strong>
                {lowAttendanceSubjects.map((s) => `${s.subjectName} (${s.percentage}%)`).join(', ')}
              </strong>
              . Maintain regular attendance to satisfy the university minimum ({ATTENDANCE_THRESHOLD}%).
            </p>
          </div>
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Overall Attendance"
          value={`${overall.percentage}%`}
          trend={overall.percentage >= ATTENDANCE_THRESHOLD ? 'Satisfactory' : 'Below Target'}
          trendType={overall.percentage >= ATTENDANCE_THRESHOLD ? 'up' : 'down'}
          subtitle={`Min target ${ATTENDANCE_THRESHOLD}%`}
          icon={Percent}
          color={overall.percentage >= ATTENDANCE_THRESHOLD ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Lectures Attended"
          value={overall.present}
          subtitle={`Out of ${overall.total} total`}
          icon={CheckCircle2}
          color="blue"
        />
        <StatCard
          title="Lectures Missed"
          value={overall.absent}
          subtitle="Permissible leave margin"
          icon={XCircle}
          color="rose"
        />
        <StatCard
          title="Active Enrolled Courses"
          value={subjectWise.length}
          subtitle="Current semester"
          icon={BookOpen}
          color="indigo"
        />
      </div>

      {/* Analytics Grid: Subject Bar Chart (7 Cols) + Attendance Distribution (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-slate-800">Subject Attendance Comparison</h4>
              <p className="text-xs text-slate-400">Attendance percentage per curriculum course</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span>Current %</span>
              <span className="h-2 w-2 rounded-full bg-rose-500 ml-2" />
              <span>75% Minimum</span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectWise} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="subjectCode" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Attendance Rate']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine y={75} stroke="#f43f5e" strokeDasharray="3 3" />
                <Bar dataKey="percentage" radius={[8, 8, 0, 0]}>
                  {subjectWise.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.percentage >= ATTENDANCE_THRESHOLD ? '#3b82f6' : '#f43f5e'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Present vs Absent Ratio Pie Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h4 className="text-base font-bold text-slate-800">Class Presence Breakdown</h4>
            <p className="text-xs text-slate-400">Total lectures attended vs missed</p>
          </div>

          <div className="h-48 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute text-center pointer-events-none">
              <span className="text-2xl font-extrabold text-slate-800 leading-none block">
                {overall.percentage}%
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400">Presence</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-900 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <div>
                <span className="font-bold">{overall.present} Classes</span>
                <p className="text-[10px] text-emerald-700">Attended</p>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-900 flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <div>
                <span className="font-bold">{overall.absent} Classes</span>
                <p className="text-[10px] text-rose-700">Missed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Subject List with Progress Bars */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold text-slate-800">Curriculum Course Details</h4>
            <p className="text-xs text-slate-400">Class breakdown per individual course subject</p>
          </div>
          <Link
            to="/student/attendance"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            View Full Breakdown
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjectWise.map((sub) => (
            <div
              key={sub.subjectCode}
              className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 hover:bg-slate-100/70 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">{sub.subjectName}</h5>
                  <span className="text-xs text-slate-400 font-mono">{sub.subjectCode}</span>
                </div>
                <AttendancePercentage percentage={sub.percentage} />
              </div>

              <div className="h-2 w-full bg-slate-200/70 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    sub.percentage >= 85
                      ? 'bg-emerald-500'
                      : sub.percentage >= ATTENDANCE_THRESHOLD
                      ? 'bg-blue-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${sub.percentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500 pt-0.5">
                <span>Attended: {sub.present} / {sub.total} classes</span>
                <span className="font-medium">
                  {sub.percentage >= ATTENDANCE_THRESHOLD ? '✓ Eligible' : '⚠ Caution'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
