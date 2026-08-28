import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SearchBar from '../../components/common/SearchBar';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import StatCard from '../../components/dashboard/StatCard';
import attendanceService from '../../services/attendanceService';
import {
  ClipboardCheck,
  CheckCircle2,
  ScanFace,
  Calendar,
  Filter,
} from 'lucide-react';

export default function AttendanceHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const response = await attendanceService.getAttendance({
        search,
        status: statusFilter,
      });
      if (response && response.data) {
        setRecords(response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [statusFilter]);

  return (
    <DashboardLayout title="Attendance History">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Attendance Session Logs</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit trail of verified classroom attendance records and biometric timestamps
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Logged Entries"
          value={records.length}
          subtitle="Historic student logs"
          icon={ClipboardCheck}
          color="blue"
        />
        <StatCard
          title="Face Recognition Ratio"
          value="95%"
          trend="Automated"
          trendType="up"
          subtitle="Biometric verified"
          icon={ScanFace}
          color="emerald"
        />
        <StatCard
          title="Manual Overrides"
          value="5%"
          subtitle="Faculty approved"
          icon={Calendar}
          color="amber"
        />
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => setSearch(val)}
            placeholder="Search by student name, ID, or subject..."
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            <option value="all">All Statuses</option>
            <option value="present">Present Only</option>
            <option value="absent">Absent Only</option>
            <option value="late">Late Only</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <AttendanceTable records={records} loading={loading} />
      </div>
    </DashboardLayout>
  );
}
