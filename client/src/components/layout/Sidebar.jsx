import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  Layers,
  ScanFace,
  ClipboardCheck,
  FileText,
  PlayCircle,
  History,
  User,
  LogOut,
  X,
  ShieldAlert,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { user, role, logout, isMockSession } = useAuth();
  const navigate = useNavigate();

  // Define navigation items grouped by role
  const menuConfig = {
    admin: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Students', path: '/admin/students', icon: GraduationCap },
      { label: 'Faculty', path: '/admin/faculty', icon: Users },
      { label: 'Departments', path: '/admin/departments', icon: Building2 },
      { label: 'Subjects', path: '/admin/subjects', icon: BookOpen },
      { label: 'Classes', path: '/admin/classes', icon: Layers },
      { label: 'Face Registration', path: '/admin/face-registration', icon: ScanFace },
      { label: 'Attendance Records', path: '/admin/attendance', icon: ClipboardCheck },
      { label: 'Reports & Analytics', path: '/admin/reports', icon: FileText },
    ],
    faculty: [
      { label: 'Dashboard', path: '/faculty/dashboard', icon: LayoutDashboard },
      { label: 'My Classes', path: '/faculty/classes', icon: Layers },
      { label: 'My Subjects', path: '/faculty/subjects', icon: BookOpen },
      { label: 'Start Attendance', path: '/faculty/attendance/start', icon: PlayCircle },
      { label: 'Live Attendance', path: '/faculty/attendance/live', icon: ScanFace },
      { label: 'Attendance History', path: '/faculty/attendance/history', icon: History },
      { label: 'Reports', path: '/faculty/reports', icon: FileText },
    ],
    student: [
      { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
      { label: 'My Attendance', path: '/student/attendance', icon: ClipboardCheck },
      { label: 'Attendance History', path: '/student/attendance/history', icon: History },
      { label: 'My Profile', path: '/student/profile', icon: User },
    ],
  };

  const navItems = menuConfig[role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 flex flex-col z-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 flex-shrink-0">
              <ScanFace className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-none">SmartFace</h1>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                {role || 'Portal'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mock/Demo Banner Badge if running in demo mode */}
        {isMockSession && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 flex items-center gap-2 text-amber-800 text-[11px] font-medium">
            <ShieldAlert className="h-3.5 w-3.5 flex-shrink-0 text-amber-600" />
            <span className="truncate">Demo preview mode active</span>
          </div>
        )}

        {/* Navigation Menu Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
            Navigation Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/25 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User Card & Logout Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{user?.name || 'User'}</p>
                <p className="text-[10px] text-slate-400 capitalize truncate">{role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
