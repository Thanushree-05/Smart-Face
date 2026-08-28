import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import classService from '../../services/classService';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Users,
  BookOpen,
  GraduationCap,
} from 'lucide-react';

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

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentClass, setCurrentClass] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    className: '',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'A',
    subjectsInput: 'CS301 - Data Structures, CS304 - Machine Learning',
  });

  const fetchClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await classService.getClasses({
        search,
        department: selectedDept === 'All Departments' ? undefined : selectedDept,
      });
      if (response && response.data) {
        setClasses(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [selectedDept]);

  const filteredClasses = useMemo(() => {
    return classes.filter((c) => {
      const q = search.toLowerCase();
      return (
        c.className.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.section.toLowerCase().includes(q)
      );
    });
  }, [classes, search]);

  const paginatedClasses = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredClasses.slice(start, start + pageSize);
  }, [filteredClasses, currentPage]);

  const totalPages = Math.ceil(filteredClasses.length / pageSize) || 1;

  const handleOpenCreate = () => {
    setCurrentClass(null);
    setFormData({
      className: 'CSE 6th Sem - Section A',
      department: 'Computer Science & Engineering',
      semester: '6th Semester',
      section: 'A',
      subjectsInput: 'CS301 - Data Structures, CS304 - Machine Learning, CS302 - DBMS',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (cls) => {
    setCurrentClass(cls);
    setFormData({
      className: cls.className,
      department: cls.department || 'Computer Science & Engineering',
      semester: cls.semester || '6th Semester',
      section: cls.section || 'A',
      subjectsInput: (cls.subjects || []).join(', '),
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenDelete = (cls) => {
    setCurrentClass(cls);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.className.trim()) {
      setFormError('Please enter Class Name');
      return;
    }

    const payload = {
      ...formData,
      subjects: formData.subjectsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setFormSubmitting(true);
    try {
      if (currentClass) {
        await classService.updateClass(currentClass._id, payload);
      } else {
        await classService.createClass(payload);
      }
      setIsFormModalOpen(false);
      fetchClasses();
    } catch (err) {
      setFormError(err.message || 'Failed to save class');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!currentClass) return;
    setFormSubmitting(true);
    try {
      await classService.deleteClass(currentClass._id);
      setIsDeleteModalOpen(false);
      fetchClasses();
    } catch (err) {
      setError(err.message || 'Failed to delete class');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Class Management">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Classrooms & Cohorts</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize academic batches, student rosters, and curriculum schedules
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Add Class Section
        </Button>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchClasses} onDismiss={() => setError(null)} />}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by class name, branch, or section..."
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={selectedDept}
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Class Cards Grid */}
      {loading ? (
        <Loader type="page" text="Loading classes..." />
      ) : paginatedClasses.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No classes found"
          description="Create cohort classes (e.g. CSE 6th Sem Sec A) and link enrolled subjects."
          actionText="Add Class"
          onAction={handleOpenCreate}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {paginatedClasses.map((cls) => (
              <div
                key={cls._id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shadow-xs border border-blue-100">
                        <Layers className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">{cls.className}</h3>
                        <p className="text-xs text-slate-400">
                          {cls.department} • {cls.semester}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(cls)}
                        title="Edit Class"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(cls)}
                        title="Delete Class"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Enrolled Course Subjects
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(cls.subjects || []).map((sub, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold text-slate-700">{cls.totalStudents || 45} Students</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active Cohort
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredClasses.length}
              onPageChange={(page) => setCurrentPage(page)}
            />
          </div>
        </div>
      )}

      {/* Add / Edit Class Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={currentClass ? 'Edit Class Section' : 'Add New Class Section'}
        description="Configure cohort section, branch, and enrolled curriculum subjects"
      >
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {formError}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Class Name / Title *
            </label>
            <input
              type="text"
              value={formData.className}
              onChange={(e) => setFormData({ ...formData, className: e.target.value })}
              placeholder="e.g. CSE 6th Sem - Section A"
              required
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Department
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              >
                {DEPARTMENTS.filter((d) => d !== 'All Departments').map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Semester
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              >
                {SEMESTERS.filter((s) => s !== 'All Semesters').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Section
              </label>
              <select
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Enrolled Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={formData.subjectsInput}
              onChange={(e) => setFormData({ ...formData, subjectsInput: e.target.value })}
              placeholder="e.g. CS301 - Data Structures, CS304 - Machine Learning, CS302 - DBMS"
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFormModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={formSubmitting}
            >
              {currentClass ? 'Save Changes' : 'Create Class'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Class Deletion"
        description="Are you sure you want to remove this classroom cohort?"
      >
        <p className="text-xs text-slate-600 mb-6">
          This will delete <strong>{currentClass?.className}</strong> and unassign linked roster batches.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDeleteModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={formSubmitting}
            onClick={handleDeleteConfirm}
          >
            Delete Class
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
