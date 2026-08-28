import api from './api';

let mockDepartments = [
  {
    _id: 'dept-1',
    name: 'Computer Science & Engineering',
    code: 'CSE',
    description: 'Department of Computer Science, Software Engineering, AI & Machine Learning',
    totalFaculty: 12,
    totalStudents: 80,
    isActive: true,
  },
  {
    _id: 'dept-2',
    name: 'Information Science & Engineering',
    code: 'ISE',
    description: 'Department of Information Technology, Data Science, and Cloud Systems',
    totalFaculty: 6,
    totalStudents: 45,
    isActive: true,
  },
  {
    _id: 'dept-3',
    name: 'Electronics & Communication',
    code: 'ECE',
    description: 'Department of Electronics, VLSI, Embedded Systems, and IoT',
    totalFaculty: 6,
    totalStudents: 35,
    isActive: true,
  },
];

const departmentService = {
  getDepartments: async (params = {}) => {
    try {
      const response = await api.get('/departments', { params });
      return response.data;
    } catch {
      let result = [...mockDepartments];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.code.toLowerCase().includes(q) ||
            d.description.toLowerCase().includes(q)
        );
      }
      return { success: true, data: result, total: result.length };
    }
  },

  getDepartmentById: async (id) => {
    try {
      const response = await api.get(`/departments/${id}`);
      return response.data;
    } catch {
      const dept = mockDepartments.find((d) => d._id === id || d.code === id);
      return { success: !!dept, data: dept };
    }
  },

  createDepartment: async (data) => {
    try {
      const response = await api.post('/departments', data);
      return response.data;
    } catch {
      const newDept = {
        _id: `dept-${Date.now()}`,
        name: data.name,
        code: (data.code || '').toUpperCase(),
        description: data.description || '',
        totalFaculty: 0,
        totalStudents: 0,
        isActive: true,
      };
      mockDepartments = [newDept, ...mockDepartments];
      return { success: true, message: 'Department created successfully', data: newDept };
    }
  },

  updateDepartment: async (id, updateData) => {
    try {
      const response = await api.put(`/departments/${id}`, updateData);
      return response.data;
    } catch {
      mockDepartments = mockDepartments.map((d) =>
        d._id === id || d.code === id ? { ...d, ...updateData } : d
      );
      const updated = mockDepartments.find((d) => d._id === id || d.code === id);
      return { success: true, message: 'Department updated successfully', data: updated };
    }
  },

  deleteDepartment: async (id) => {
    try {
      const response = await api.delete(`/departments/${id}`);
      return response.data;
    } catch {
      mockDepartments = mockDepartments.filter((d) => d._id !== id && d.code !== id);
      return { success: true, message: 'Department removed successfully' };
    }
  },
};

export default departmentService;
