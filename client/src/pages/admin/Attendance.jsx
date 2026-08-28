import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SearchBar from '../../components/common/SearchBar';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import Pagination from '../../components/common/Pagination';
import attendanceService from '../../services/attendanceService';
import {
  ClipboardCheck,
  CheckCircle2,
  ScanFace,
  Percent,
} from 'lucide-react';

export default function AdminAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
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
    fetchRecords();
  }, [statusFilter]);

  const filtered = records.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.student?.name?.toLowerCase().includes(q) ||
      r.student?.studentId?.toLowerCase().includes(q) ||
      r.subject?.subjectName?.toLowerCase().includes(q)
    );
  });

  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  return (
    <DashboardLayout title="Campus Attendance Records">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Campus Attendance Logs</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Central institutional repository of biometric and manual classroom check-in events
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Logged Records"
          value={records.length}
          subtitle="All academic branches"
          icon={ClipboardCheck}
          color="blue"
        />
        <StatCard
          title="Biometric Verified"
          value="95%"
          trend="Facial AI"
          trendType="up"
          subtitle="Direct face scan"
          icon={ScanFace}
          color="emerald"
        />
        <StatCard
          title="Average Compliance"
          value="89.4%"
          subtitle="Institutional average"
          icon={Percent}
          color="indigo"
        />
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by student name, ID, or subject..."
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            <option value="all">All Statuses</option>
            <option value="present">Present Only</option>
            <option value="absent">Absent Only</option>
            <option value="late">Late Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-2">
        <AttendanceTable records={paginated} loading={loading} />
        <div className="p-3 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
