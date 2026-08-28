import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Loader2 } from 'lucide-react';

/**
 * Role-Based Protected Route Component
 * @param {{ children: React.ReactNode, allowedRoles?: string[] }} props
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, role, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Show clean loading spinner while checking auth session
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-600">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-3" />
        <p className="text-sm font-medium text-slate-500">Verifying authentication...</p>
      </div>
    );
  }

  // If user is not logged in, redirect to login page
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If specific roles are required and user's role is not authorized
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Redirect to the user's authorized role dashboard
    const roleRoutes = {
      admin: '/admin/dashboard',
      faculty: '/faculty/dashboard',
      student: '/student/dashboard',
    };
    const defaultRedirect = roleRoutes[role] || '/login';
    return <Navigate to={defaultRedirect} replace />;
  }

  return children;
};

// Convenient role-specific route wrappers
export const AdminRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin']}>{children}</ProtectedRoute>
);

export const FacultyRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['faculty']}>{children}</ProtectedRoute>
);

export const StudentRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['student']}>{children}</ProtectedRoute>
);

export default ProtectedRoute;
