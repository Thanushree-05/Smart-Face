import React from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import useAuth from '../../hooks/useAuth';
import {
  BookOpen,
  Layers,
  PlayCircle,
  ScanFace,
  CheckCircle2,
  Calendar,
  ArrowUpRight,
} from 'lucide-react';

const facultySampleData = [
  { day: 'Mon', attendance: 92 },
  { day: 'Tue', attendance: 88 },
  { day: 'Wed', attendance: 95 },
  { day: 'Thu', attendance: 90 },
  { day: 'Fri', attendance: 94 },
];

export default function FacultyDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Faculty Portal">
      {/* Faculty Welcome Hero */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-2xl p-6 text-white shadow-lg shadow-emerald-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-semibold mb-2">
            <ScanFace className="h-3.5 w-3.5" />
            Instructor Dashboard
          </div>
          <h2 className="text-2xl font-bold">Hello, {user?.name || 'Professor'}</h2>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            {user?.department || 'Department of Computer Science'} • Ready to initiate biometric attendance for assigned classes.
          </p>
        </div>

        <Link
          to="/faculty/attendance/start"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold rounded-xl shadow-sm transition-all flex-shrink-0"
        >
          <PlayCircle className="h-4 w-4 text-emerald-600" />
          Start Attendance Session
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Assigned Subjects"
          value="2"
          subtitle="CS301 & CS304"
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Active Classes"
          value="2"
          subtitle="CSE 6th A & 4th B"
          icon={Layers}
          color="indigo"
        />
        <StatCard
          title="Today's Sessions"
          value="1 Completed"
          trend="94% Present"
          trendType="up"
          subtitle="47 / 50 Present"
          icon={Calendar}
          color="emerald"
        />
        <StatCard
          title="Average Attendance"
          value="91.8%"
          trend="Consistent"
          trendType="up"
          subtitle="Monthly average"
          icon={CheckCircle2}
          color="amber"
        />
      </div>

      {/* Analytics & Quick Launch */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceChart
            title="Class Attendance Trend"
            subtitle="Recent weekly attendance across all your courses"
            data={facultySampleData}
          />
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-slate-800 mb-1">Quick Actions</h4>
            <p className="text-xs text-slate-400 mb-4">Classroom tools & logs</p>

            <div className="space-y-2.5">
              <Link
                to="/faculty/attendance/start"
                className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 text-emerald-900 hover:bg-emerald-100 transition-all border border-emerald-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <PlayCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Start Live Attendance</p>
                    <p className="text-[10px] text-emerald-700">Open webcam scanner</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                to="/faculty/attendance/history"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 transition-all border border-slate-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Past Session Records</p>
                    <p className="text-[10px] text-slate-400">View logs & timestamps</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 text-center">
            <span className="text-[11px] text-slate-400">Faculty Management Portal</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
