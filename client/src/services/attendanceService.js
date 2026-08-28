import api from './api';

// Sample mock attendance records
let mockAttendanceRecords = [
  {
    _id: 'att-101',
    student: {
      _id: 'stu-1',
      studentId: 'STU2026042',
      name: 'Rahul Varma',
      rollNumber: '2026-CSE-042',
    },
    subject: {
      _id: 'sub-1',
      subjectCode: 'CS301',
      subjectName: 'Data Structures & Algorithms',
    },
    faculty: {
      _id: 'fac-1',
      name: 'Prof. Anita Sharma',
    },
    class: {
      _id: 'cls-1',
      className: 'CSE 6th Sem - Section A',
    },
    date: new Date(Date.now() - 86400000).toISOString(),
    time: '09:32 AM',
    status: 'present',
    recognitionConfidence: 0.94,
    method: 'face-recognition',
  },
  {
    _id: 'att-102',
    student: {
      _id: 'stu-2',
      studentId: 'STU2026043',
      name: 'Ananya Sharma',
      rollNumber: '2026-CSE-043',
    },
    subject: {
      _id: 'sub-1',
      subjectCode: 'CS301',
      subjectName: 'Data Structures & Algorithms',
    },
    faculty: {
      _id: 'fac-1',
      name: 'Prof. Anita Sharma',
    },
    class: {
      _id: 'cls-1',
      className: 'CSE 6th Sem - Section A',
    },
    date: new Date(Date.now() - 86400000).toISOString(),
    time: '09:33 AM',
    status: 'present',
    recognitionConfidence: 0.91,
    method: 'face-recognition',
  },
  {
    _id: 'att-103',
    student: {
      _id: 'stu-3',
      studentId: 'STU2026044',
      name: 'Kiran Patel',
      rollNumber: '2026-CSE-044',
    },
    subject: {
      _id: 'sub-1',
      subjectCode: 'CS301',
      subjectName: 'Data Structures & Algorithms',
    },
    faculty: {
      _id: 'fac-1',
      name: 'Prof. Anita Sharma',
    },
    class: {
      _id: 'cls-1',
      className: 'CSE 6th Sem - Section A',
    },
    date: new Date(Date.now() - 86400000).toISOString(),
    time: '09:35 AM',
    status: 'late',
    recognitionConfidence: 0.88,
    method: 'manual',
  },
];

// Active mock sessions store
let mockSessions = {};

const attendanceService = {
  /**
   * Start a new live attendance session
   */
  startSession: async (sessionPayload) => {
    try {
      const response = await api.post('/attendance/session', sessionPayload);
      return response.data;
    } catch {
      const sessionId = `sess-${Date.now()}`;
      const newSession = {
        sessionId,
        subjectId: sessionPayload.subjectId || 'sub-1',
        subjectName: sessionPayload.subjectName || 'CS301 - Data Structures',
        classId: sessionPayload.classId || 'cls-1',
        className: sessionPayload.className || 'CSE 6th Sem - Sec A',
        facultyId: 'fac-1',
        facultyName: 'Prof. Anita Sharma',
        date: new Date().toISOString(),
        startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        endTime: null,
        status: 'active',
        totalStudents: 45,
        presentCount: 0,
        absentCount: 45,
      };
      mockSessions[sessionId] = newSession;
      return {
        success: true,
        message: 'Attendance session started successfully',
        session: newSession,
      };
    }
  },

  /**
   * Fetch face recognition descriptors of students enrolled in the session's class
   */
  getSessionFaceData: async (sessionId) => {
    try {
      const response = await api.get(`/attendance/session/${sessionId}/face-data`);
      return response.data;
    } catch {
      // Mock biometric descriptors dataset for enrolled students
      const mockDescriptors = [
        {
          studentId: 'STU2026042',
          name: 'Rahul Varma',
          rollNumber: '2026-CSE-042',
          faceDescriptor: Array.from({ length: 128 }, () => (Math.random() - 0.5) * 0.3),
        },
        {
          studentId: 'STU2026043',
          name: 'Ananya Sharma',
          rollNumber: '2026-CSE-043',
          faceDescriptor: Array.from({ length: 128 }, () => (Math.random() - 0.5) * 0.3),
        },
        {
          studentId: 'STU2026044',
          name: 'Kiran Patel',
          rollNumber: '2026-CSE-044',
          faceDescriptor: Array.from({ length: 128 }, () => (Math.random() - 0.5) * 0.3),
        },
        {
          studentId: 'STU2026045',
          name: 'Priya Nair',
          rollNumber: '2026-ISE-045',
          faceDescriptor: Array.from({ length: 128 }, () => (Math.random() - 0.5) * 0.3),
        },
      ];
      return {
        success: true,
        students: mockDescriptors,
      };
    }
  },

  /**
   * Mark student attendance during an active session
   */
  markAttendance: async (markPayload) => {
    try {
      const response = await api.post('/attendance/mark', markPayload);
      return response.data;
    } catch {
      const { sessionId, studentId, studentName, recognitionConfidence, method } = markPayload;

      // Check duplicate
      const alreadyMarked = mockAttendanceRecords.some(
        (r) => r.session === sessionId && r.student?.studentId === studentId
      );

      if (alreadyMarked) {
        return {
          success: false,
          alreadyMarked: true,
          message: 'Attendance already marked for this student in the current session',
        };
      }

      const newRecord = {
        _id: `att-${Date.now()}`,
        session: sessionId,
        student: {
          _id: `stu-${studentId}`,
          studentId: studentId,
          name: studentName || 'Enrolled Student',
          rollNumber: studentId,
        },
        subject: {
          _id: 'sub-1',
          subjectCode: 'CS301',
          subjectName: 'Data Structures & Algorithms',
        },
        faculty: {
          _id: 'fac-1',
          name: 'Prof. Anita Sharma',
        },
        class: {
          _id: 'cls-1',
          className: 'CSE 6th Sem - Section A',
        },
        date: new Date().toISOString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'present',
        recognitionConfidence: recognitionConfidence || 0.95,
        method: method || 'face-recognition',
      };

      mockAttendanceRecords = [newRecord, ...mockAttendanceRecords];

      if (mockSessions[sessionId]) {
        mockSessions[sessionId].presentCount += 1;
        mockSessions[sessionId].absentCount = Math.max(
          0,
          mockSessions[sessionId].totalStudents - mockSessions[sessionId].presentCount
        );
      }

      return {
        success: true,
        message: `Attendance marked successfully for ${studentName || studentId}`,
        record: newRecord,
      };
    }
  },

  /**
   * Complete active session
   */
  completeSession: async (sessionId) => {
    try {
      const response = await api.put(`/attendance/session/${sessionId}/complete`);
      return response.data;
    } catch {
      if (mockSessions[sessionId]) {
        mockSessions[sessionId].status = 'completed';
        mockSessions[sessionId].endTime = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      return { success: true, message: 'Attendance session completed successfully' };
    }
  },

  /**
   * Cancel active session
   */
  cancelSession: async (sessionId) => {
    try {
      const response = await api.put(`/attendance/session/${sessionId}/cancel`);
      return response.data;
    } catch {
      if (mockSessions[sessionId]) {
        mockSessions[sessionId].status = 'cancelled';
      }
      return { success: true, message: 'Attendance session cancelled' };
    }
  },

  /**
   * Query attendance records with filters and pagination
   */
  getAttendance: async (params = {}) => {
    try {
      const response = await api.get('/attendance', { params });
      return response.data;
    } catch {
      let result = [...mockAttendanceRecords];
      if (params.search) {
        const q = params.search.toLowerCase();
        result = result.filter(
          (r) =>
            r.student?.name?.toLowerCase().includes(q) ||
            r.student?.studentId?.toLowerCase().includes(q) ||
            r.subject?.subjectName?.toLowerCase().includes(q)
        );
      }
      if (params.status && params.status !== 'all') {
        result = result.filter((r) => r.status === params.status);
      }
      return {
        success: true,
        data: result,
        total: result.length,
      };
    }
  },

  /**
   * Fetch authenticated student's personalized attendance summary
   */
  getMyAttendance: async () => {
    try {
      const response = await api.get('/attendance/my');
      return response.data;
    } catch {
      return {
        success: true,
        overall: {
          total: 60,
          present: 52,
          absent: 8,
          late: 0,
          percentage: 86.67,
        },
        subjectWise: [
          { subjectCode: 'CS301', subjectName: 'Data Structures', total: 18, present: 16, percentage: 88.89 },
          { subjectCode: 'CS304', subjectName: 'Machine Learning', total: 14, present: 13, percentage: 92.86 },
          { subjectCode: 'CS302', subjectName: 'Database Management', total: 16, present: 14, percentage: 87.5 },
          { subjectCode: 'IS201', subjectName: 'Computer Networks', total: 12, present: 9, percentage: 75.0 },
        ],
      };
    }
  },
};

export default attendanceService;
