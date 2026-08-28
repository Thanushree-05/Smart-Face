import api from './api';

let mockFaculty = [
  {
    _id: 'fac-1',
    facultyId: 'FAC101',
    name: 'Prof. Anita Sharma',
    email: 'faculty@example.com',
    phone: '+91 98765 22001',
    department: 'Computer Science & Engineering',
    subjects: ['CS301 - Data Structures', 'CS304 - Machine Learning'],
    assignedClasses: ['CSE 6th Sem - Sec A', 'CSE 4th Sem - Sec B'],
    isActive: true,
  },
  {
    _id: 'fac-2',
    facultyId: 'FAC102',
    name: 'Dr. Suresh Ranganathan',
    email: 'suresh.r@example.com',
    phone: '+91 98765 22002',
    department: 'Computer Science & Engineering',
    subjects: ['CS302 - Database Systems'],
    assignedClasses: ['CSE 6th Sem - Sec A'],
    isActive: true,
  },
  {
    _id: 'fac-3',
    facultyId: 'FAC103',
    name: 'Prof. Kavita Rao',
    email: 'kavita.r@example.com',
    phone: '+91 98765 22003',
    department: 'Information Science & Engineering',
    subjects: ['IS201 - Computer Networks'],
    assignedClasses: ['ISE 4th Sem - Sec A'],
    isActive: true,
  },
  {
    _id: 'fac-4',
    facultyId: 'FAC104',
    name: 'Dr. Vikram Malhotra',
    email: 'vikram.m@example.com',
    phone: '+91 98765 22004',
    department: 'Electronics & Communication',
    subjects: ['EC301 - Digital Signal Processing'],
    assignedClasses: ['ECE 6th Sem - Sec A'],
    isActive: true,
  },
];

const facultyService = {
  getFaculty: async (params = {}) => {
    try {
      const response = await api.get('/faculty', { params });
      return response.data;
    } catch {
      let result = [...mockFaculty];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.facultyId.toLowerCase().includes(q) ||
            f.email.toLowerCase().includes(q)
        );
      }
      if (params.department && params.department !== 'all') {
        result = result.filter((f) => f.department === params.department);
      }
      return { success: true, data: result, total: result.length };
    }
  },

  getFacultyById: async (id) => {
    try {
      const response = await api.get(`/faculty/${id}`);
      return response.data;
    } catch {
      const faculty = mockFaculty.find((f) => f._id === id || f.facultyId === id);
      return { success: !!faculty, data: faculty };
    }
  },

  createFaculty: async (data) => {
    try {
      const response = await api.post('/faculty', data);
      return response.data;
    } catch {
      const newFaculty = {
        _id: `fac-${Date.now()}`,
        facultyId: data.facultyId || `FAC${Date.now().toString().slice(-4)}`,
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        department: data.department || 'Computer Science & Engineering',
        subjects: data.subjects || [],
        assignedClasses: data.assignedClasses || [],
        isActive: true,
      };
      mockFaculty = [newFaculty, ...mockFaculty];
      return { success: true, message: 'Faculty created successfully', data: newFaculty };
    }
  },

  updateFaculty: async (id, updateData) => {
    try {
      const response = await api.put(`/faculty/${id}`, updateData);
      return response.data;
    } catch {
      mockFaculty = mockFaculty.map((f) =>
        f._id === id || f.facultyId === id ? { ...f, ...updateData } : f
      );
      const updated = mockFaculty.find((f) => f._id === id || f.facultyId === id);
      return { success: true, message: 'Faculty updated successfully', data: updated };
    }
  },

  deleteFaculty: async (id) => {
    try {
      const response = await api.delete(`/faculty/${id}`);
      return response.data;
    } catch {
      mockFaculty = mockFaculty.filter((f) => f._id !== id && f.facultyId !== id);
      return { success: true, message: 'Faculty member removed successfully' };
    }
  },
};

export default facultyService;
