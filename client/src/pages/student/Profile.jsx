import React from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import useAuth from '../../hooks/useAuth';
import {
  User,
  GraduationCap,
  Mail,
  Phone,
  Building2,
  Layers,
  ScanFace,
  ShieldCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function StudentProfile() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Student Profile">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Card Header */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-700 text-white font-bold text-3xl flex items-center justify-center shadow-xl shadow-blue-500/20 ring-4 ring-blue-50">
            {user?.name?.charAt(0) || 'S'}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{user?.name || 'Rahul Varma'}</h2>
                <p className="text-xs text-slate-400 font-mono">Student ID: {user?.studentId || 'STU2026042'}</p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200 self-center sm:self-auto">
                <GraduationCap className="h-4 w-4" />
                Verified Student
              </span>
            </div>

            <p className="text-xs text-slate-600">
              {user?.department || 'Department of Computer Science & Engineering'} • {user?.semester || '6th Semester'} (Section {user?.section || 'A'})
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Academic & Contact Details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <User className="h-4 w-4 text-blue-600" />
              Academic & Contact Record
            </h3>

            <div className="divide-y divide-slate-100 text-xs space-y-3 pt-1">
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email Address
                </span>
                <span className="font-semibold text-slate-800">{user?.email || 'student@example.com'}</span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> Contact Phone
                </span>
                <span className="font-semibold text-slate-800">{user?.phone || '+91 98765 11001'}</span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> Department
                </span>
                <span className="font-semibold text-slate-800">{user?.department || 'Computer Science'}</span>
              </div>

              <div className="flex items-center justify-between pt-3">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5" /> Roll Number
                </span>
                <span className="font-semibold text-slate-800 font-mono">{user?.rollNumber || '2026-CSE-042'}</span>
              </div>
            </div>
          </div>

          {/* Biometric Status & Security Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <ScanFace className="h-4 w-4 text-emerald-600" />
                Biometric Face Status
              </h3>

              <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-xs font-bold">Face Recognition Active</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  Your facial feature vector has been enrolled in the institutional attendance database.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Biometric Data Security
              </div>
              <p>
                Facial descriptors are stored purely as irreversible 128-dimensional mathematical coordinates. Raw photographs are never stored on attendance servers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
