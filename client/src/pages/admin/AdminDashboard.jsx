import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceChart from '../../components/dashboard/AttendanceChart';
import useAuth from '../../hooks/useAuth';
import {
  GraduationCap,
  Users,
  Layers,
  BookOpen,
  ScanFace,
  CheckCircle2,
  XCircle,
  Building2,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const sampleChartData = [
  { day: 'Mon', attendance: 88 },
  { day: 'Tue', attendance: 92 },
  { day: 'Wed', attendance: 85 },
  { day: 'Thu', attendance: 94 },
  { day: 'Fri', attendance: 90 },
];

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="System Administration">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-semibold mb-2">
            <ScanFace className="h-3.5 w-3.5" />
            Admin Control Center
          </div>
          <h2 className="text-2xl font-bold">Welcome back, {user?.name || 'Administrator'}</h2>
          <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-xl">
            Monitor institutional attendance statistics, register student face descriptors, and manage academic departments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/face-registration"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            <ScanFace className="h-4 w-4" />
            Register Face
          </Link>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value="160"
          trend="+12 this term"
          trendType="up"
          subtitle="Enrolled"
          icon={GraduationCap}
          color="blue"
        />
        <StatCard
          title="Total Faculty"
          value="24"
          trend="100% active"
          trendType="up"
          subtitle="Professors"
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Present Today"
          value="145"
          trend="90.6% rate"
          trendType="up"
          subtitle="Out of 160"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Face Registered"
          value="152 / 160"
          trend="95% coverage"
          trendType="up"
          subtitle="Biometrics"
          icon={ScanFace}
          color="amber"
        />
      </div>

      {/* Chart & Quick Action Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <div className="lg:col-span-2">
          <AttendanceChart
            title="Weekly Attendance Average"
            subtitle="Campus-wide daily presence rate"
            data={sampleChartData}
          />
        </div>

        {/* Quick Management Shortcuts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-slate-800 mb-1">Administrative Shortcuts</h4>
            <p className="text-xs text-slate-400 mb-4">Quick access to management modules</p>

            <div className="space-y-2.5">
              <Link
                to="/admin/students"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition-all border border-slate-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Manage Students</p>
                    <p className="text-[10px] text-slate-400">View roster & enrollment</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                to="/admin/departments"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition-all border border-slate-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Departments</p>
                    <p className="text-[10px] text-slate-400">Academic units & codes</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
              </Link>

              <Link
                to="/admin/reports"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-all border border-slate-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Generate Reports</p>
                    <p className="text-[10px] text-slate-400">Export attendance records</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 text-center">
            <span className="text-[11px] text-slate-400">SmartFace Management System v1.0</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
