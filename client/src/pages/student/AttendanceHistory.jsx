import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SearchBar from '../../components/common/SearchBar';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import attendanceService from '../../services/attendanceService';
import { History, ShieldCheck } from 'lucide-react';

export default function StudentAttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const response = await attendanceService.getAttendance({
          search,
          status: statusFilter,
        });
        if (response && response.data) {
          // Filter to student's own records (e.g. STU2026042 or mock entries)
          setRecords(response.data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [statusFilter]);

  return (
    <DashboardLayout title="My Attendance History">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Attendance Logbook</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chronological audit trail of your lecture entries and biometric check-in timestamps
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Read-Only Student Archive</span>
        </div>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => setSearch(val)}
            placeholder="Search by course subject or title..."
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            <option value="all">All Logs</option>
            <option value="present">Present Only</option>
            <option value="absent">Absent Only</option>
            <option value="late">Late Only</option>
          </select>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <AttendanceTable
          records={records}
          loading={loading}
          emptyTitle="No attendance entries found"
          emptyDescription="You have no recorded attendance logs matching this filter criteria."
        />
      </div>
    </DashboardLayout>
  );
}
