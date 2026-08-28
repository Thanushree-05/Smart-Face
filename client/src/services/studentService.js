import api from './api';

// Initial Mock Students Dataset for development and offline preview
let mockStudents = [
  {
    _id: 'stu-1',
    studentId: 'STU2026042',
    name: 'Rahul Varma',
    email: 'student@example.com',
    phone: '+91 98765 11001',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'A',
    rollNumber: '2026-CSE-042',
    faceRegistered: true,
    isActive: true,
    attendanceRate: 87.5,
  },
  {
    _id: 'stu-2',
    studentId: 'STU2026043',
    name: 'Ananya Sharma',
    email: 'ananya.s@example.com',
    phone: '+91 98765 11002',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'A',
    rollNumber: '2026-CSE-043',
    faceRegistered: true,
    isActive: true,
    attendanceRate: 94.2,
  },
  {
    _id: 'stu-3',
    studentId: 'STU2026044',
    name: 'Kiran Patel',
    email: 'kiran.p@example.com',
    phone: '+91 98765 11003',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'B',
    rollNumber: '2026-CSE-044',
    faceRegistered: false,
    isActive: true,
    attendanceRate: 68.0,
  },
  {
    _id: 'stu-4',
    studentId: 'STU2026045',
    name: 'Priya Nair',
    email: 'priya.n@example.com',
    phone: '+91 98765 11004',
    department: 'Information Science & Engineering',
    semester: '4th Semester',
    section: 'A',
    rollNumber: '2026-ISE-045',
    faceRegistered: true,
    isActive: true,
    attendanceRate: 91.0,
  },
  {
    _id: 'stu-5',
    studentId: 'STU2026046',
    name: 'Rohan Mehta',
    email: 'rohan.m@example.com',
    phone: '+91 98765 11005',
    department: 'Electronics & Communication',
    semester: '6th Semester',
    section: 'A',
    rollNumber: '2026-ECE-046',
    faceRegistered: true,
    isActive: true,
    attendanceRate: 82.5,
  },
];

const studentService = {
  /**
   * Fetch all students with optional filters
   */
  getStudents: async (params = {}) => {
    try {
      const response = await api.get('/students', { params });
      return response.data;
    } catch {
      // Mock Fallback
      let result = [...mockStudents];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q) ||
            s.rollNumber.toLowerCase().includes(q)
        );
      }
      if (params.department && params.department !== 'all') {
        result = result.filter((s) => s.department === params.department);
      }
      if (params.semester && params.semester !== 'all') {
        result = result.filter((s) => s.semester === params.semester);
      }
      return {
        success: true,
        data: result,
        total: result.length,
      };
    }
  },

  /**
   * Fetch a single student by ID
   */
  getStudentById: async (id) => {
    try {
      const response = await api.get(`/students/${id}`);
      return response.data;
    } catch {
      const student = mockStudents.find((s) => s._id === id || s.studentId === id);
      return { success: !!student, data: student };
    }
  },

  /**
   * Create a new student
   */
  createStudent: async (studentData) => {
    try {
      const response = await api.post('/students', studentData);
      return response.data;
    } catch {
      const newStudent = {
        _id: `stu-${Date.now()}`,
        studentId: studentData.studentId || `STU${Date.now().toString().slice(-6)}`,
        name: studentData.name,
        email: studentData.email,
        phone: studentData.phone || '',
        department: studentData.department || 'Computer Science & Engineering',
        semester: studentData.semester || '1st Semester',
        section: studentData.section || 'A',
        rollNumber: studentData.rollNumber || studentData.studentId,
        faceRegistered: false,
        isActive: true,
        attendanceRate: 100,
      };
      mockStudents = [newStudent, ...mockStudents];
      return { success: true, message: 'Student created successfully', data: newStudent };
    }
  },

  /**
   * Update student details
   */
  updateStudent: async (id, updateData) => {
    try {
      const response = await api.put(`/students/${id}`, updateData);
      return response.data;
    } catch {
      mockStudents = mockStudents.map((s) =>
        s._id === id || s.studentId === id ? { ...s, ...updateData } : s
      );
      const updated = mockStudents.find((s) => s._id === id || s.studentId === id);
      return { success: true, message: 'Student updated successfully', data: updated };
    }
  },

  /**
   * Delete student
   */
  deleteStudent: async (id) => {
    try {
      const response = await api.delete(`/students/${id}`);
      return response.data;
    } catch {
      mockStudents = mockStudents.filter((s) => s._id !== id && s.studentId !== id);
      return { success: true, message: 'Student removed successfully' };
    }
  },

  /**
   * Register face descriptor for student
   */
  registerFace: async (id, descriptor) => {
    try {
      const response = await api.post(`/students/${id}/register-face`, {
        faceDescriptor: descriptor,
      });
      return response.data;
    } catch {
      mockStudents = mockStudents.map((s) =>
        s._id === id || s.studentId === id ? { ...s, faceRegistered: true } : s
      );
      return { success: true, message: 'Face registered successfully' };
    }
  },

  /**
   * Delete face descriptor for student
   */
  deleteFace: async (id) => {
    try {
      const response = await api.delete(`/students/${id}/face`);
      return response.data;
    } catch {
      mockStudents = mockStudents.map((s) =>
        s._id === id || s.studentId === id ? { ...s, faceRegistered: false } : s
      );
      return { success: true, message: 'Face data removed successfully' };
    }
  },
};

export default studentService;
