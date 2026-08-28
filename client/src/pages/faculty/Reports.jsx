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
  CheckCircle2,
  XCircle,
  Percent,
} from 'lucide-react';

export default function FacultyReports() {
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

  const fetchFacultyReports = async () => {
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
    fetchFacultyReports();
  }, [filters.status]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          rec.student?.name?.toLowerCase().includes(q) ||
          rec.student?.studentId?.toLowerCase().includes(q) ||
          rec.subject?.subjectName?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (filters.status !== 'all' && rec.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [records, filters]);

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;

  const totalCount = filteredRecords.length;
  const presentCount = filteredRecords.filter((r) => r.status === 'present').length;
  const absentCount = filteredRecords.filter((r) => r.status === 'absent').length;
  const presenceRate = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : '100.0';

  const handleExportCsv = () => {
    const headers = [
      { label: 'Student ID', key: 'student.studentId' },
      { label: 'Student Name', key: 'student.name' },
      { label: 'Subject', key: 'subject.subjectName' },
      { label: 'Class', key: 'class.className' },
      { label: 'Date', key: 'date', formatter: (item) => formatDate(item.date) },
      { label: 'Time', key: 'time' },
      { label: 'Status', key: 'status' },
      { label: 'Method', key: 'method' },
      {
        label: 'Confidence',
        key: 'recognitionConfidence',
        formatter: (item) => (item.recognitionConfidence ? `${(item.recognitionConfidence * 100).toFixed(0)}%` : 'N/A'),
      },
    ];

    const filename = `course_attendance_report_${new Date().toISOString().slice(0, 10)}.csv`;
    exportToCsv(filteredRecords, headers, filename);
  };

  return (
    <DashboardLayout title="Faculty Course Reports">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Teaching Course Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Analyze attendance percentages across your assigned subject courses and export CSV rosters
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
          title="Teaching Records"
          value={totalCount}
          subtitle="Filtered check-ins"
          icon={FileText}
          color="blue"
        />
        <StatCard
          title="Average Presence"
          value={`${presenceRate}%`}
          trend="High rate"
          trendType="up"
          subtitle="Course attendance"
          icon={Percent}
          color="emerald"
        />
        <StatCard
          title="Total Present"
          value={presentCount}
          subtitle="Attended lectures"
          icon={CheckCircle2}
          color="indigo"
        />
        <StatCard
          title="Total Absent"
          value={absentCount}
          subtitle="Missed lectures"
          icon={XCircle}
          color="rose"
        />
      </div>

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

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-2">
        <AttendanceTable
          records={paginatedRecords}
          loading={loading}
          emptyTitle="No course records found"
          emptyDescription="No attendance entries found for the selected course filter parameters."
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
