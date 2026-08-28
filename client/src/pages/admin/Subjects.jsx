import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import subjectService from '../../services/subjectService';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Users,
  Layers,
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

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    subjectCode: '',
    subjectName: '',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    credits: 3,
    facultyName: 'Prof. Anita Sharma',
  });

  const fetchSubjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await subjectService.getSubjects({
        search,
        department: selectedDept === 'All Departments' ? undefined : selectedDept,
      });
      if (response && response.data) {
        setSubjects(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, [selectedDept]);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const q = search.toLowerCase();
      return (
        s.subjectCode.toLowerCase().includes(q) ||
        s.subjectName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
      );
    });
  }, [subjects, search]);

  const paginatedSubjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSubjects.slice(start, start + pageSize);
  }, [filteredSubjects, currentPage]);

  const totalPages = Math.ceil(filteredSubjects.length / pageSize) || 1;

  const handleOpenCreate = () => {
    setCurrentSubject(null);
    setFormData({
      subjectCode: `CS${Math.floor(300 + Math.random() * 90)}`,
      subjectName: '',
      department: 'Computer Science & Engineering',
      semester: '6th Semester',
      credits: 4,
      facultyName: 'Prof. Anita Sharma',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (subject) => {
    setCurrentSubject(subject);
    setFormData({
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      department: subject.department || 'Computer Science & Engineering',
      semester: subject.semester || '6th Semester',
      credits: subject.credits || 3,
      facultyName: subject.facultyName || 'Unassigned',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenDelete = (subject) => {
    setCurrentSubject(subject);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.subjectCode.trim() || !formData.subjectName.trim()) {
      setFormError('Please provide Subject Code and Subject Name');
      return;
    }

    setFormSubmitting(true);
    try {
      if (currentSubject) {
        await subjectService.updateSubject(currentSubject._id, formData);
      } else {
        await subjectService.createSubject(formData);
      }
      setIsFormModalOpen(false);
      fetchSubjects();
    } catch (err) {
      setFormError(err.message || 'Failed to save subject');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!currentSubject) return;
    setFormSubmitting(true);
    try {
      await subjectService.deleteSubject(currentSubject._id);
      setIsDeleteModalOpen(false);
      fetchSubjects();
    } catch (err) {
      setError(err.message || 'Failed to delete subject');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Subject Management">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Academic Subjects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure course curriculums, credit values, and faculty instructors
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Add New Subject
        </Button>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchSubjects} onDismiss={() => setError(null)} />}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by subject code, title, or department..."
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <Loader type="page" text="Loading subjects..." />
        ) : paginatedSubjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects found"
            description="Create course subjects and link them to respective branches."
            actionText="Add Subject"
            onAction={handleOpenCreate}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 sm:px-6">Subject Code & Name</th>
                    <th className="py-3.5 px-4">Department & Term</th>
                    <th className="py-3.5 px-4">Credits</th>
                    <th className="py-3.5 px-4">Faculty In-Charge</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                  {paginatedSubjects.map((subject) => (
                    <tr key={subject._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center font-mono border border-blue-100 flex-shrink-0">
                            {subject.subjectCode}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{subject.subjectName}</p>
                            <p className="text-xs text-slate-400 font-mono">{subject.subjectCode}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-800">{subject.department}</p>
                        <p className="text-xs text-slate-400">{subject.semester}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                          {subject.credits} Credits
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="text-slate-800 font-medium">{subject.facultyName || 'Unassigned'}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </td>

                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(subject)}
                            title="Edit Subject"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(subject)}
                            title="Delete Subject"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-4 py-2">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredSubjects.length}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Subject Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={currentSubject ? 'Edit Subject' : 'Add New Subject'}
        description="Specify course information, credits, and faculty instructor"
      >
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {formError}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                value={formData.subjectCode}
                onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value.toUpperCase() })}
                placeholder="e.g. CS301"
                required
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 uppercase font-mono focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Credits (1 - 6)
              </label>
              <input
                type="number"
                min="1"
                max="6"
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                required
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Subject Name / Title *
            </label>
            <input
              type="text"
              value={formData.subjectName}
              onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
              placeholder="e.g. Machine Learning & Neural Networks"
              required
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Faculty In-Charge
            </label>
            <input
              type="text"
              value={formData.facultyName}
              onChange={(e) => setFormData({ ...formData, facultyName: e.target.value })}
              placeholder="e.g. Prof. Anita Sharma"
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
              {currentSubject ? 'Save Changes' : 'Create Subject'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Subject Deletion"
        description="Are you sure you want to remove this course subject?"
      >
        <p className="text-xs text-slate-600 mb-6">
          This will permanently remove <strong>{currentSubject?.subjectName}</strong> ({currentSubject?.subjectCode}) from the curriculum.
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
            Delete Subject
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
