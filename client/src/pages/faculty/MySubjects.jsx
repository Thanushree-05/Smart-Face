import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import subjectService from '../../services/subjectService';
import { BookOpen, PlayCircle, Clock } from 'lucide-react';

export default function MySubjects() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await subjectService.getSubjects();
        if (response && response.data) {
          setSubjects(response.data.slice(0, 2)); // Faculty teaching subset
        }
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  return (
    <DashboardLayout title="My Assigned Subjects">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Teaching Curriculum</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Subject courses assigned to your department teaching workload
          </p>
        </div>
      </div>

      {loading ? (
        <Loader type="page" text="Loading subjects..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {subjects.map((sub) => (
            <div
              key={sub._id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold font-mono text-sm border border-blue-100">
                    {sub.subjectCode}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{sub.subjectName}</h3>
                    <p className="text-xs text-slate-400 font-mono">{sub.subjectCode} • {sub.credits} Credits</p>
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
                  <p><span className="text-slate-400">Department:</span> {sub.department}</p>
                  <p><span className="text-slate-400">Semester:</span> {sub.semester}</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Weekly Lecture Roster
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  icon={PlayCircle}
                  onClick={() => navigate(`/faculty/attendance/start?subjectId=${sub._id}`)}
                >
                  Launch Attendance
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
