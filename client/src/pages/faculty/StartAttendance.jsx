import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import classService from '../../services/classService';
import subjectService from '../../services/subjectService';
import attendanceService from '../../services/attendanceService';
import {
  PlayCircle,
  Layers,
  BookOpen,
  GraduationCap,
  ScanFace,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export default function StartAttendance() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialClassId = searchParams.get('classId') || '';
  const initialSubjectId = searchParams.get('subjectId') || '';

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId);

  useEffect(() => {
    const loadOptions = async () => {
      setLoading(true);
      try {
        const [classesRes, subjectsRes] = await Promise.all([
          classService.getClasses(),
          subjectService.getSubjects(),
        ]);
        if (classesRes?.data) {
          setClasses(classesRes.data);
          if (!initialClassId && classesRes.data.length > 0) {
            setSelectedClassId(classesRes.data[0]._id);
          }
        }
        if (subjectsRes?.data) {
          setSubjects(subjectsRes.data);
          if (!initialSubjectId && subjectsRes.data.length > 0) {
            setSelectedSubjectId(subjectsRes.data[0]._id);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load class and subject data');
      } finally {
        setLoading(false);
      }
    };
    loadOptions();
  }, [initialClassId, initialSubjectId]);

  const selectedClass = classes.find((c) => c._id === selectedClassId);
  const selectedSubject = subjects.find((s) => s._id === selectedSubjectId);

  const handleStartSession = async () => {
    if (!selectedClassId || !selectedSubjectId) {
      setError('Please select both a class section and a course subject.');
      return;
    }

    setStarting(true);
    setError('');

    try {
      const response = await attendanceService.startSession({
        classId: selectedClassId,
        className: selectedClass?.className,
        subjectId: selectedSubjectId,
        subjectName: selectedSubject?.subjectName,
      });

      if (response && response.session) {
        navigate(`/faculty/attendance/live?sessionId=${response.session.sessionId}`, {
          state: { session: response.session },
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to initialize attendance session');
      setStarting(false);
    }
  };

  return (
    <DashboardLayout title="Initiate Attendance">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Start Attendance Session</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select the cohort class and course subject to launch the live biometric recognition scanner
          </p>
        </div>

        {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

        {loading ? (
          <Loader type="page" text="Preparing session parameters..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Selection Form (7 Cols) */}
            <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-blue-600" />
                  Select Class Section *
                </label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} ({cls.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  Select Course Subject *
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {subjects.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.subjectCode} — {sub.subjectName} ({sub.semester})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Button
                  variant="primary"
                  size="lg"
                  icon={PlayCircle}
                  loading={starting}
                  disabled={!selectedClassId || !selectedSubjectId}
                  onClick={handleStartSession}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                >
                  Launch Live Facial Attendance
                </Button>
              </div>
            </div>

            {/* Session Preview Card (5 Cols) */}
            <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-6 rounded-2xl text-white shadow-xl border border-slate-700 flex flex-col justify-between space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-emerald-400 text-xs font-bold mb-3 border border-white/10">
                  <ScanFace className="h-3.5 w-3.5" />
                  Session Summary
                </div>
                <h3 className="text-xl font-bold text-white">Live Scanner Preview</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Once launched, the camera scanner will automatically detect students in real-time.
                </p>

                <div className="mt-6 space-y-3 text-xs">
                  <div className="flex justify-between py-2 border-b border-white/10">
                    <span className="text-slate-400">Class Section:</span>
                    <span className="font-semibold text-white truncate max-w-[160px]">
                      {selectedClass?.className || '—'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/10">
                    <span className="text-slate-400">Course Subject:</span>
                    <span className="font-semibold text-white truncate max-w-[160px]">
                      {selectedSubject?.subjectName || '—'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/10">
                    <span className="text-slate-400">Expected Students:</span>
                    <span className="font-semibold text-emerald-400">
                      {selectedClass?.totalStudents || 45} Students
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-400">Biometric Verification:</span>
                    <span className="font-semibold text-blue-300">128-d Feature Matching</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>Zero duplicate records guaranteed by session constraints</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
