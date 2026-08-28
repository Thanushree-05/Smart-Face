import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import useAuth from './hooks/useAuth';
import ToastContainer from './components/common/ToastContainer';
import { AdminRoute, FacultyRoute, StudentRoute } from './routes/ProtectedRoute';

// Public Pages
import Login from './pages/auth/Login';
import NotFound from './pages/NotFound';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Students from './pages/admin/Students';
import Faculty from './pages/admin/Faculty';
import Departments from './pages/admin/Departments';
import Subjects from './pages/admin/Subjects';
import Classes from './pages/admin/Classes';
import FaceRegistration from './pages/admin/FaceRegistration';
import AdminAttendance from './pages/admin/Attendance';
import AdminReports from './pages/admin/Reports';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import MyClasses from './pages/faculty/MyClasses';
import MySubjects from './pages/faculty/MySubjects';
import StartAttendance from './pages/faculty/StartAttendance';
import LiveAttendance from './pages/faculty/LiveAttendance';
import AttendanceHistory from './pages/faculty/AttendanceHistory';
import FacultyReports from './pages/faculty/Reports';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyAttendance from './pages/student/MyAttendance';
import StudentAttendanceHistory from './pages/student/AttendanceHistory';
import StudentProfile from './pages/student/Profile';

/**
 * Root Index Redirector based on auth state & user role
 */
function RootRedirect() {
  const { user, role, isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'faculty') return <Navigate to="/faculty/dashboard" replace />;
  if (role === 'student') return <Navigate to="/student/dashboard" replace />;

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ToastContainer />
        <Routes>
          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public Auth */}
          <Route path="/login" element={<Login />} />

          {/* Protected Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/students" element={<AdminRoute><Students /></AdminRoute>} />
          <Route path="/admin/faculty" element={<AdminRoute><Faculty /></AdminRoute>} />
          <Route path="/admin/departments" element={<AdminRoute><Departments /></AdminRoute>} />
          <Route path="/admin/subjects" element={<AdminRoute><Subjects /></AdminRoute>} />
          <Route path="/admin/classes" element={<AdminRoute><Classes /></AdminRoute>} />
          <Route path="/admin/face-registration" element={<AdminRoute><FaceRegistration /></AdminRoute>} />
          <Route path="/admin/attendance" element={<AdminRoute><AdminAttendance /></AdminRoute>} />
          <Route path="/admin/reports" element={<AdminRoute><AdminReports /></AdminRoute>} />

          {/* Protected Faculty Routes */}
          <Route path="/faculty/dashboard" element={<FacultyRoute><FacultyDashboard /></FacultyRoute>} />
          <Route path="/faculty/classes" element={<FacultyRoute><MyClasses /></FacultyRoute>} />
          <Route path="/faculty/subjects" element={<FacultyRoute><MySubjects /></FacultyRoute>} />
          <Route path="/faculty/attendance/start" element={<FacultyRoute><StartAttendance /></FacultyRoute>} />
          <Route path="/faculty/attendance/live" element={<FacultyRoute><LiveAttendance /></FacultyRoute>} />
          <Route path="/faculty/attendance/history" element={<FacultyRoute><AttendanceHistory /></FacultyRoute>} />
          <Route path="/faculty/reports" element={<FacultyRoute><FacultyReports /></FacultyRoute>} />

          {/* Protected Student Routes */}
          <Route path="/student/dashboard" element={<StudentRoute><StudentDashboard /></StudentRoute>} />
          <Route path="/student/attendance" element={<StudentRoute><MyAttendance /></StudentRoute>} />
          <Route path="/student/attendance/history" element={<StudentRoute><StudentAttendanceHistory /></StudentRoute>} />
          <Route path="/student/profile" element={<StudentRoute><StudentProfile /></StudentRoute>} />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
