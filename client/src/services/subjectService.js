import api from './api';

let mockSubjects = [
  {
    _id: 'sub-1',
    subjectCode: 'CS301',
    subjectName: 'Data Structures & Algorithms',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    credits: 4,
    facultyName: 'Prof. Anita Sharma',
    isActive: true,
  },
  {
    _id: 'sub-2',
    subjectCode: 'CS304',
    subjectName: 'Machine Learning',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    credits: 4,
    facultyName: 'Prof. Anita Sharma',
    isActive: true,
  },
  {
    _id: 'sub-3',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    credits: 3,
    facultyName: 'Dr. Suresh Ranganathan',
    isActive: true,
  },
  {
    _id: 'sub-4',
    subjectCode: 'IS201',
    subjectName: 'Computer Networks',
    department: 'Information Science & Engineering',
    semester: '4th Semester',
    credits: 3,
    facultyName: 'Prof. Kavita Rao',
    isActive: true,
  },
];

const subjectService = {
  getSubjects: async (params = {}) => {
    try {
      const response = await api.get('/subjects', { params });
      return response.data;
    } catch {
      let result = [...mockSubjects];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (s) =>
            s.subjectCode.toLowerCase().includes(q) ||
            s.subjectName.toLowerCase().includes(q) ||
            s.department.toLowerCase().includes(q)
        );
      }
      if (params.department && params.department !== 'all') {
        result = result.filter((s) => s.department === params.department);
      }
      return { success: true, data: result, total: result.length };
    }
  },

  getSubjectById: async (id) => {
    try {
      const response = await api.get(`/subjects/${id}`);
      return response.data;
    } catch {
      const sub = mockSubjects.find((s) => s._id === id || s.subjectCode === id);
      return { success: !!sub, data: sub };
    }
  },

  createSubject: async (data) => {
    try {
      const response = await api.post('/subjects', data);
      return response.data;
    } catch {
      const newSubject = {
        _id: `sub-${Date.now()}`,
        subjectCode: (data.subjectCode || '').toUpperCase(),
        subjectName: data.subjectName,
        department: data.department || 'Computer Science & Engineering',
        semester: data.semester || '1st Semester',
        credits: Number(data.credits) || 3,
        facultyName: data.facultyName || 'Unassigned',
        isActive: true,
      };
      mockSubjects = [newSubject, ...mockSubjects];
      return { success: true, message: 'Subject created successfully', data: newSubject };
    }
  },

  updateSubject: async (id, updateData) => {
    try {
      const response = await api.put(`/subjects/${id}`, updateData);
      return response.data;
    } catch {
      mockSubjects = mockSubjects.map((s) =>
        s._id === id || s.subjectCode === id ? { ...s, ...updateData } : s
      );
      const updated = mockSubjects.find((s) => s._id === id || s.subjectCode === id);
      return { success: true, message: 'Subject updated successfully', data: updated };
    }
  },

  deleteSubject: async (id) => {
    try {
      const response = await api.delete(`/subjects/${id}`);
      return response.data;
    } catch {
      mockSubjects = mockSubjects.filter((s) => s._id !== id && s.subjectCode !== id);
      return { success: true, message: 'Subject removed successfully' };
    }
  },
};

export default subjectService;
