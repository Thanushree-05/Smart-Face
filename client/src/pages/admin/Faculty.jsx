import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import facultyService from '../../services/facultyService';
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Layers,
  CheckCircle2,
} from 'lucide-react';

const DEPARTMENTS = [
  'All Departments',
  'Computer Science & Engineering',
  'Information Science & Engineering',
  'Electronics & Communication',
];

export default function Faculty() {
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentFaculty, setCurrentFaculty] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    facultyId: '',
    name: '',
    email: '',
    phone: '',
    department: 'Computer Science & Engineering',
    subjectsInput: '',
    classesInput: '',
  });

  const fetchFaculty = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await facultyService.getFaculty({
        search,
        department: selectedDept === 'All Departments' ? undefined : selectedDept,
      });
      if (response && response.data) {
        setFacultyList(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch faculty members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [selectedDept]);

  const filteredFaculty = useMemo(() => {
    return facultyList.filter((f) => {
      const q = search.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.facultyId.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q)
      );
    });
  }, [facultyList, search]);

  const paginatedFaculty = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredFaculty.slice(start, start + pageSize);
  }, [filteredFaculty, currentPage]);

  const totalPages = Math.ceil(filteredFaculty.length / pageSize) || 1;

  const handleOpenCreate = () => {
    setCurrentFaculty(null);
    setFormData({
      facultyId: `FAC${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      email: '',
      phone: '',
      department: 'Computer Science & Engineering',
      subjectsInput: 'CS301 - Data Structures, CS304 - Machine Learning',
      classesInput: 'CSE 6th Sem - Sec A',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (faculty) => {
    setCurrentFaculty(faculty);
    setFormData({
      facultyId: faculty.facultyId,
      name: faculty.name,
      email: faculty.email,
      phone: faculty.phone || '',
      department: faculty.department || 'Computer Science & Engineering',
      subjectsInput: (faculty.subjects || []).join(', '),
      classesInput: (faculty.assignedClasses || []).join(', '),
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenDelete = (faculty) => {
    setCurrentFaculty(faculty);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.facultyId.trim()) {
      setFormError('Please fill in required fields (Name, Email, Faculty ID)');
      return;
    }

    const payload = {
      ...formData,
      subjects: formData.subjectsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      assignedClasses: formData.classesInput
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
    };

    setFormSubmitting(true);
    try {
      if (currentFaculty) {
        await facultyService.updateFaculty(currentFaculty._id, payload);
      } else {
        await facultyService.createFaculty(payload);
      }
      setIsFormModalOpen(false);
      fetchFaculty();
    } catch (err) {
      setFormError(err.message || 'Failed to save faculty');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!currentFaculty) return;
    setFormSubmitting(true);
    try {
      await facultyService.deleteFaculty(currentFaculty._id);
      setIsDeleteModalOpen(false);
      fetchFaculty();
    } catch (err) {
      setError(err.message || 'Failed to delete faculty');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Faculty Management">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Faculty Members</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage teaching faculty, assigned course subjects, and class sections
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={handleOpenCreate}>
          Add Faculty Member
        </Button>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchFaculty} onDismiss={() => setError(null)} />}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="sm:col-span-8">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by faculty name, ID, or email..."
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
          <Loader type="page" text="Loading faculty members..." />
        ) : paginatedFaculty.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No faculty members found"
            description="Add professors and assign them to departments and subjects."
            actionText="Add Faculty"
            onAction={handleOpenCreate}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-4 sm:px-6">Faculty Profile</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Assigned Courses</th>
                    <th className="py-3.5 px-4">Classes</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                  {paginatedFaculty.map((faculty) => (
                    <tr key={faculty._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {faculty.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{faculty.name}</p>
                            <p className="text-xs text-slate-400 font-mono">{faculty.facultyId} • {faculty.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-800">{faculty.department}</p>
                        <p className="text-xs text-slate-400">{faculty.phone || '—'}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {(faculty.subjects || []).map((sub, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-medium border border-blue-200">
                              {sub}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {(faculty.assignedClasses || []).map((cls, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-medium border border-indigo-200">
                              {cls}
                            </span>
                          ))}
                        </div>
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
                            onClick={() => handleOpenEdit(faculty)}
                            title="Edit Faculty"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenDelete(faculty)}
                            title="Delete Faculty"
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
                totalItems={filteredFaculty.length}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Faculty Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={currentFaculty ? 'Edit Faculty Profile' : 'Add New Faculty Member'}
        description="Configure faculty credentials, department, and teaching assignments"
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
                Faculty ID *
              </label>
              <input
                type="text"
                value={formData.facultyId}
                onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                required
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Prof. Anita Sharma"
                required
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="faculty@college.edu"
                required
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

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
              Assigned Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={formData.subjectsInput}
              onChange={(e) => setFormData({ ...formData, subjectsInput: e.target.value })}
              placeholder="e.g. CS301 - Data Structures, CS304 - Machine Learning"
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">
              Assigned Classes (comma-separated)
            </label>
            <input
              type="text"
              value={formData.classesInput}
              onChange={(e) => setFormData({ ...formData, classesInput: e.target.value })}
              placeholder="e.g. CSE 6th Sem - Sec A, CSE 4th Sem - Sec B"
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
              {currentFaculty ? 'Save Changes' : 'Create Faculty'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Faculty Removal"
        description="Are you sure you want to deactivate this faculty member?"
      >
        <p className="text-xs text-slate-600 mb-6">
          This will remove <strong>{currentFaculty?.name}</strong> ({currentFaculty?.facultyId}) from active teaching rosters.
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
            Delete Faculty
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
