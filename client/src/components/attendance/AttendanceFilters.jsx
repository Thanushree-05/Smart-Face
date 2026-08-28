import React from 'react';
import SearchBar from '../common/SearchBar';
import Button from '../common/Button';
import { Filter, RotateCcw, Calendar } from 'lucide-react';

const DEPARTMENTS = [
  'All Departments',
  'Computer Science & Engineering',
  'Information Science & Engineering',
  'Electronics & Communication',
];

const SEMESTERS = [
  'All Semesters',
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'present', label: 'Present' },
  { value: 'absent', label: 'Absent' },
  { value: 'late', label: 'Late' },
];

/**
 * Reusable Multi-Criteria Filter Bar Component for Attendance Reports
 */
export default function AttendanceFilters({
  filters,
  onFilterChange,
  onReset,
  className = '',
}) {
  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <div className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-blue-600" />
          Filter Report Parameters
        </h4>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Filters
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Search Student / ID
          </label>
          <SearchBar
            value={filters.search || ''}
            onChange={(val) => handleChange('search', val)}
            placeholder="Name, ID, Roll..."
          />
        </div>

        {/* Department */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Department
          </label>
          <select
            value={filters.department || 'All Departments'}
            onChange={(e) => handleChange('department', e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Semester */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Semester
          </label>
          <select
            value={filters.semester || 'All Semesters'}
            onChange={(e) => handleChange('semester', e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>{sem}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
            Attendance Status
          </label>
          <select
            value={filters.status || 'all'}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st.value} value={st.value}>{st.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Range Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" /> Start Date
          </label>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) => handleChange('startDate', e.target.value)}
            className="w-full py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" /> End Date
          </label>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) => handleChange('endDate', e.target.value)}
            className="w-full py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
      </div>
    </div>
  );
}
