import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import classService from '../../services/classService';
import { Layers, GraduationCap, PlayCircle, BookOpen } from 'lucide-react';

export default function MyClasses() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await classService.getClasses();
        if (response && response.data) {
          setClasses(response.data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  const handleStartForClass = (classId) => {
    navigate(`/faculty/attendance/start?classId=${classId}`);
  };

  return (
    <DashboardLayout title="My Assigned Classes">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Teaching Class Sections</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active classroom sections assigned to your teaching timetable
          </p>
        </div>
      </div>

      {/* Class Roster Grid */}
      {loading ? (
        <Loader type="page" text="Loading assigned classes..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {classes.map((cls) => (
            <div
              key={cls._id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-base border border-indigo-100">
                    <Layers className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{cls.className}</h3>
                    <p className="text-xs text-slate-500">{cls.department} • {cls.semester}</p>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Curriculum Subjects
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(cls.subjects || []).map((sub, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <GraduationCap className="h-4 w-4 text-blue-600" />
                  <span>{cls.totalStudents || 45} Students Enrolled</span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  icon={PlayCircle}
                  onClick={() => handleStartForClass(cls._id)}
                >
                  Start Session
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
