import api from './api';

// Pre-defined mock profiles for offline preview / testing mode
export const MOCK_USERS = {
  admin: {
    _id: 'mock-admin-01',
    name: 'Dr. Rajesh Kumar',
    email: 'admin@example.com',
    role: 'admin',
    phone: '+91 98765 43210',
    department: 'Administration',
    profileImage: null,
  },
  faculty: {
    _id: 'mock-faculty-01',
    name: 'Prof. Anita Sharma',
    email: 'faculty@example.com',
    role: 'faculty',
    phone: '+91 98765 43211',
    department: 'Computer Science & Engineering',
    subjects: ['CS301 - Data Structures', 'CS304 - Machine Learning'],
    assignedClasses: ['CSE 6th Sem - Sec A', 'CSE 4th Sem - Sec B'],
    profileImage: null,
  },
  student: {
    _id: 'mock-student-01',
    name: 'Rahul Varma',
    email: 'student@example.com',
    role: 'student',
    studentId: 'STU2026042',
    rollNumber: '2026-CSE-042',
    department: 'Computer Science & Engineering',
    semester: '6th Semester',
    section: 'A',
    faceRegistered: true,
    profileImage: null,
  },
};

const authService = {
  /**
   * Login user via API with fallback to mock authentication if server is offline
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<{ user: Object, token: string }>}
   */
  login: async (email, password) => {
    try {
      // Attempt live backend authentication
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return {
          user: response.data.user,
          token: response.data.token,
          isMock: false,
        };
      }
      throw new Error('Invalid response structure from authentication server.');
    } catch (error) {
      // If live server failed and matching demo credentials were used, allow demo preview
      const normalizedEmail = email.toLowerCase().trim();
      const mockRole = Object.keys(MOCK_USERS).find(
        (key) => MOCK_USERS[key].email.toLowerCase() === normalizedEmail
      );

      if (mockRole && (password === 'Admin@123' || password === 'Password@123' || password === '123456')) {
        const mockUser = MOCK_USERS[mockRole];
        const mockToken = `mock-jwt-token-${mockRole}-${Date.now()}`;
        
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        
        return {
          user: mockUser,
          token: mockToken,
          isMock: true,
        };
      }

      // Re-throw server error if not matching demo fallback
      throw error;
    }
  },

  /**
   * Fast Demo Login bypass for quick frontend testing
   * @param {'admin'|'faculty'|'student'} role 
   */
  demoLogin: async (role = 'admin') => {
    const mockUser = MOCK_USERS[role] || MOCK_USERS.admin;
    const mockToken = `mock-jwt-token-${role}-${Date.now()}`;

    localStorage.setItem('token', mockToken);
    localStorage.setItem('user', JSON.stringify(mockUser));

    return {
      user: mockUser,
      token: mockToken,
      isMock: true,
    };
  },

  /**
   * Logout user and clear tokens
   */
  logout: async () => {
    try {
      // Call backend logout endpoint if session-based
      await api.post('/auth/logout').catch(() => {});
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  /**
   * Fetch current authenticated profile
   */
  getCurrentUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;

    // Check if running in mock token mode
    if (token.startsWith('mock-jwt-token-')) {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    }

    try {
      const response = await api.get('/auth/me');
      if (response.data && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        return response.data.user;
      }
      return null;
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
  },
};

export default authService;
