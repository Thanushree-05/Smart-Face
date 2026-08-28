import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import StatCard from '../../components/dashboard/StatCard';
import AttendanceFilters from '../../components/attendance/AttendanceFilters';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import Pagination from '../../components/common/Pagination';
import attendanceService from '../../services/attendanceService';
import { exportToCsv } from '../../utils/exportCsv';
import { formatDate } from '../../utils/formatDate';
import {
  FileText,
  Download,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Percent,
  Layers,
} from 'lucide-react';

export default function AdminReports() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const initialFilters = {
    search: '',
    department: 'All Departments',
    semester: 'All Semesters',
    status: 'all',
    startDate: '',
    endDate: '',
  };

  const [filters, setFilters] = useState(initialFilters);

  // Fetch Attendance Records
  const fetchReportData = async () => {
    setLoading(true);
    try {
      const response = await attendanceService.getAttendance({
        search: filters.search,
        status: filters.status,
      });
      if (response && response.data) {
        setRecords(response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [filters.status]);

  // Client-side filtering logic
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      // Search
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          rec.student?.name?.toLowerCase().includes(q) ||
          rec.student?.studentId?.toLowerCase().includes(q) ||
          rec.subject?.subjectName?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      // Status
      if (filters.status !== 'all' && rec.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [records, filters]);

  // Paginated records
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;

  // KPI Metrics Calculation
  const totalCount = filteredRecords.length;
  const presentCount = filteredRecords.filter((r) => r.status === 'present').length;
  const absentCount = filteredRecords.filter((r) => r.status === 'absent').length;
  const presenceRate = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : '100.0';

  // Handle Export to CSV
  const handleExportCsv = () => {
    const headers = [
      { label: 'Student ID', key: 'student.studentId' },
      { label: 'Student Name', key: 'student.name' },
      { label: 'Subject Name', key: 'subject.subjectName' },
      { label: 'Subject Code', key: 'subject.subjectCode' },
      { label: 'Class Cohort', key: 'class.className' },
      { label: 'Date', key: 'date', formatter: (item) => formatDate(item.date) },
      { label: 'Time', key: 'time' },
      { label: 'Attendance Status', key: 'status' },
      { label: 'Verification Method', key: 'method' },
      {
        label: 'AI Confidence Score',
        key: 'recognitionConfidence',
        formatter: (item) => (item.recognitionConfidence ? `${(item.recognitionConfidence * 100).toFixed(0)}%` : 'N/A'),
      },
    ];

    const filename = `institutional_attendance_report_${new Date().toISOString().slice(0, 10)}.csv`;
    exportToCsv(filteredRecords, headers, filename);
  };

  return (
    <DashboardLayout title="Attendance Reports">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Institutional Attendance Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Query campus-wide attendance logs, filter across departments, and export formatted CSV reports
          </p>
        </div>

        <Button
          variant="primary"
          icon={Download}
          onClick={handleExportCsv}
          disabled={filteredRecords.length === 0}
          className="bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
        >
          Export CSV Report
        </Button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Filtered Records"
          value={totalCount}
          subtitle="Matching entries"
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Average Presence"
          value={`${presenceRate}%`}
          trend="Overall rate"
          trendType="up"
          subtitle="Selected filter set"
          icon={Percent}
          color="emerald"
        />
        <StatCard
          title="Present Marked"
          value={presentCount}
          subtitle="Verified check-ins"
          icon={CheckCircle2}
          color="indigo"
        />
        <StatCard
          title="Absent Logs"
          value={absentCount}
          subtitle="Unexcused leaves"
          icon={XCircle}
          color="rose"
        />
      </div>

      {/* Multi-Criteria Filters */}
      <AttendanceFilters
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
        onReset={() => {
          setFilters(initialFilters);
          setCurrentPage(1);
        }}
      />

      {/* Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-2">
        <AttendanceTable
          records={paginatedRecords}
          loading={loading}
          emptyTitle="No report entries found"
          emptyDescription="No attendance logs matched your filter parameters. Try expanding your date range."
        />

        <div className="p-3 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredRecords.length}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
