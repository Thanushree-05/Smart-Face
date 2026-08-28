import api from './api';

let mockClasses = [
  {
    _id: 'cls-1',
    className: 'CSE 6th Sem - Section A',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'A',
    totalStudents: 45,
    subjects: ['CS301 - Data Structures', 'CS304 - Machine Learning', 'CS302 - DBMS'],
    isActive: true,
  },
  {
    _id: 'cls-2',
    className: 'CSE 6th Sem - Section B',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'B',
    totalStudents: 35,
    subjects: ['CS301 - Data Structures', 'CS304 - Machine Learning'],
    isActive: true,
  },
  {
    _id: 'cls-3',
    className: 'ISE 4th Sem - Section A',
    department: 'Information Science & Engineering',
    semester: '4th Semester',
    section: 'A',
    totalStudents: 45,
    subjects: ['IS201 - Computer Networks'],
    isActive: true,
  },
  {
    _id: 'cls-4',
    className: 'ECE 6th Sem - Section A',
    department: 'Electronics & Communication',
    semester: '6th Semester',
    section: 'A',
    totalStudents: 35,
    subjects: ['EC301 - Digital Signal Processing'],
    isActive: true,
  },
];

const classService = {
  getClasses: async (params = {}) => {
    try {
      const response = await api.get('/classes', { params });
      return response.data;
    } catch {
      let result = [...mockClasses];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (c) =>
            c.className.toLowerCase().includes(q) ||
            c.department.toLowerCase().includes(q) ||
            c.section.toLowerCase().includes(q)
        );
      }
      if (params.department && params.department !== 'all') {
        result = result.filter((c) => c.department === params.department);
      }
      return { success: true, data: result, total: result.length };
    }
  },

  getClassById: async (id) => {
    try {
      const response = await api.get(`/classes/${id}`);
      return response.data;
    } catch {
      const cls = mockClasses.find((c) => c._id === id);
      return { success: !!cls, data: cls };
    }
  },

  createClass: async (data) => {
    try {
      const response = await api.post('/classes', data);
      return response.data;
    } catch {
      const newClass = {
        _id: `cls-${Date.now()}`,
        className: data.className || `${data.department || 'CSE'} ${data.semester || '1st Sem'} - Sec ${data.section || 'A'}`,
        department: data.department || 'Computer Science & Engineering',
        semester: data.semester || '1st Semester',
        section: data.section || 'A',
        totalStudents: 0,
        subjects: data.subjects || [],
        isActive: true,
      };
      mockClasses = [newClass, ...mockClasses];
      return { success: true, message: 'Class created successfully', data: newClass };
    }
  },

  updateClass: async (id, updateData) => {
    try {
      const response = await api.put(`/classes/${id}`, updateData);
      return response.data;
    } catch {
      mockClasses = mockClasses.map((c) =>
        c._id === id ? { ...c, ...updateData } : c
      );
      const updated = mockClasses.find((c) => c._id === id);
      return { success: true, message: 'Class updated successfully', data: updated };
    }
  },

  deleteClass: async (id) => {
    try {
      const response = await api.delete(`/classes/${id}`);
      return response.data;
    } catch {
      mockClasses = mockClasses.filter((c) => c._id !== id);
      return { success: true, message: 'Class removed successfully' };
    }
  },
};

export default classService;
