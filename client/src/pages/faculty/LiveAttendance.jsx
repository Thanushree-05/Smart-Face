import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import FaceCamera from '../../components/face/FaceCamera';
import RecognitionStatus from '../../components/face/RecognitionStatus';
import useFaceRecognition from '../../hooks/useFaceRecognition';
import attendanceService from '../../services/attendanceService';
import studentService from '../../services/studentService';
import {
  ScanFace,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  AlertCircle,
  Sparkles,
  StopCircle,
  UserCheck,
  ShieldCheck,
  Radio,
} from 'lucide-react';

export default function LiveAttendance() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId') || `sess-${Date.now()}`;

  // Session metadata from route state or defaults
  const [session, setSession] = useState(
    location.state?.session || {
      sessionId,
      subjectName: 'CS301 - Data Structures & Algorithms',
      className: 'CSE 6th Sem - Section A',
      totalStudents: 45,
      date: new Date().toISOString(),
      startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  );

  // Enrolled class students with face descriptors
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(true);

  // Live Attendance Session State
  const [markedRecords, setMarkedRecords] = useState([]);
  const markedStudentIds = useRef(new Set());
  const [latestMarked, setLatestMarked] = useState(null);

  // Recognition Engine Hook
  const {
    modelsLoaded,
    loadingModels,
    detectionState,
    extractFaceDescriptor,
    compareDescriptors,
  } = useFaceRecognition();

  const webcamRef = useRef(null);
  const isProcessingFrame = useRef(false);
  const [recognitionFeedback, setRecognitionFeedback] = useState({
    state: 'NO_FACE',
    studentName: '',
    confidence: 0,
    message: '',
  });

  // Modals
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Manual mark select state
  const [manualStudentId, setManualStudentId] = useState('');

  // 1. Fetch authorized face descriptors for the active session's class
  useEffect(() => {
    const fetchSessionData = async () => {
      setLoadingRoster(true);
      try {
        const response = await attendanceService.getSessionFaceData(sessionId);
        if (response && response.students) {
          setEnrolledStudents(response.students);
        }
      } catch (err) {
        console.error('Failed to load session face data:', err);
      } finally {
        setLoadingRoster(false);
      }
    };
    fetchSessionData();
  }, [sessionId]);

  // 2. Mark attendance helper
  const handleMarkStudent = useCallback(
    async (student, confidence = 0.94, method = 'face-recognition') => {
      if (!student || markedStudentIds.current.has(student.studentId)) {
        setRecognitionFeedback({
          state: 'ALREADY_MARKED',
          studentName: student?.name,
          confidence,
          message: 'Attendance already recorded for this session',
        });
        return;
      }

      // Add to local Set immediately for client-side duplicate prevention
      markedStudentIds.current.add(student.studentId);

      try {
        const response = await attendanceService.markAttendance({
          sessionId,
          studentId: student.studentId,
          studentName: student.name,
          recognitionConfidence: confidence,
          method,
        });

        if (response && response.record) {
          setMarkedRecords((prev) => [response.record, ...prev]);
          setLatestMarked({
            name: student.name,
            studentId: student.studentId,
            time: response.record.time || 'Just now',
            confidence,
          });

          setRecognitionFeedback({
            state: 'RECOGNIZED',
            studentName: student.name,
            confidence,
            message: `✓ Attendance Marked for ${student.name}`,
          });

          // Reset feedback to normal after 3 seconds
          setTimeout(() => {
            setRecognitionFeedback((prev) =>
              prev.state === 'RECOGNIZED' ? { state: 'FACE_DETECTED', studentName: '', confidence: 0, message: '' } : prev
            );
          }, 3000);
        }
      } catch (err) {
        console.error('Error marking attendance:', err);
        markedStudentIds.current.delete(student.studentId); // Revert on failure
      }
    },
    [sessionId]
  );

  // 3. Live Continuous Recognition Detection Loop (Runs every 400ms)
  useEffect(() => {
    if (!modelsLoaded || enrolledStudents.length === 0) return;

    const interval = setInterval(async () => {
      if (isProcessingFrame.current) return;
      if (!webcamRef.current || !webcamRef.current.video) return;

      const video = webcamRef.current.video;
      if (video.readyState < 2) return;

      isProcessingFrame.current = true;

      try {
        const result = await extractFaceDescriptor(video);

        if (result.state === 'NO_FACE') {
          setRecognitionFeedback({ state: 'NO_FACE', studentName: '', confidence: 0, message: '' });
        } else if (result.state === 'MULTIPLE_FACES') {
          setRecognitionFeedback({ state: 'MULTIPLE_FACES', studentName: '', confidence: 0, message: '' });
        } else if (result.state === 'FACE_DETECTED' && result.descriptor) {
          // Compare live descriptor against all enrolled students in the class
          let bestMatch = null;
          let highestConfidence = 0;

          for (const student of enrolledStudents) {
            if (student.faceDescriptor) {
              const comparison = compareDescriptors(result.descriptor, student.faceDescriptor, 0.52);
              if (comparison.match && comparison.confidence > highestConfidence) {
                highestConfidence = comparison.confidence;
                bestMatch = student;
              }
            }
          }

          if (bestMatch) {
            handleMarkStudent(bestMatch, highestConfidence, 'face-recognition');
          } else {
            setRecognitionFeedback({
              state: 'UNKNOWN',
              studentName: '',
              confidence: 0,
              message: 'Face not matched with enrolled class roster',
            });
          }
        }
      } catch (err) {
        console.error('Recognition loop frame error:', err);
      } finally {
        isProcessingFrame.current = false;
      }
    }, 400);

    return () => clearInterval(interval);
  }, [modelsLoaded, enrolledStudents, extractFaceDescriptor, compareDescriptors, handleMarkStudent]);

  // 4. Quick Simulation Test: Rotate through enrolled students
  const handleSimulateDetection = () => {
    if (enrolledStudents.length === 0) return;
    // Find next unmarked student
    const unmarked = enrolledStudents.filter((s) => !markedStudentIds.current.has(s.studentId));
    if (unmarked.length > 0) {
      handleMarkStudent(unmarked[0], 0.96, 'face-recognition');
    } else {
      setRecognitionFeedback({
        state: 'ALREADY_MARKED',
        studentName: 'All students',
        confidence: 1,
        message: 'All enrolled class students are already marked present!',
      });
    }
  };

  // 5. Manual Override Action
  const handleManualMark = () => {
    if (!manualStudentId) return;
    const student = enrolledStudents.find((s) => s.studentId === manualStudentId);
    if (student) {
      handleMarkStudent(student, 1.0, 'manual');
      setManualStudentId('');
    }
  };

  // 6. Complete Session
  const handleCompleteSession = async () => {
    setIsActionLoading(true);
    try {
      await attendanceService.completeSession(sessionId);
      navigate('/faculty/attendance/history', { replace: true });
    } finally {
      setIsActionLoading(false);
    }
  };

  // 7. Cancel Session
  const handleCancelSession = async () => {
    setIsActionLoading(true);
    try {
      await attendanceService.cancelSession(sessionId);
      navigate('/faculty/dashboard', { replace: true });
    } finally {
      setIsActionLoading(false);
    }
  };

  const presentCount = markedRecords.length;
  const absentCount = Math.max(0, (session.totalStudents || 45) - presentCount);

  return (
    <DashboardLayout title="Live Attendance Scanner">
      {/* Active Session Status Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-5 text-white shadow-xl border border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                Live Active Session
              </span>
              <span className="text-xs text-slate-400 font-mono">ID: {sessionId.slice(-8)}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
              {session.subjectName}
            </h2>
            <p className="text-xs text-slate-300">
              {session.className} • Started at {session.startTime}
            </p>
          </div>
        </div>

        {/* Counter Stats & Session Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-center">
            <span className="text-emerald-400 text-lg font-bold">{presentCount}</span>
            <span className="text-[10px] text-slate-300 uppercase block font-semibold">Present</span>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-center">
            <span className="text-rose-400 text-lg font-bold">{absentCount}</span>
            <span className="text-[10px] text-slate-300 uppercase block font-semibold">Absent</span>
          </div>

          <Button
            variant="danger"
            size="sm"
            icon={StopCircle}
            onClick={() => setIsCompleteModalOpen(true)}
            className="shadow-rose-500/20"
          >
            End Session
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Scanner (7 Cols) + Right Live Roster (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live AI Video Feed */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ScanFace className="h-4 w-4 text-blue-600" />
              Automated Facial Recognition Camera
            </h3>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Continuous Scanner
            </span>
          </div>

          {/* Webcam Component with FaceGuide overlay */}
          <FaceCamera
            onWebcamRef={(ref) => {
              webcamRef.current = ref;
            }}
            detectionState={recognitionFeedback.state}
            scanning={recognitionFeedback.state === 'RECOGNIZING' || recognitionFeedback.state === 'FACE_DETECTED'}
          />

          {/* Feedback Chip & Simulation Trigger */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <RecognitionStatus
              state={recognitionFeedback.state}
              studentName={recognitionFeedback.studentName}
              confidence={recognitionFeedback.confidence}
              message={recognitionFeedback.message}
            />

            <button
              type="button"
              onClick={handleSimulateDetection}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 p-1"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Simulate Student Recognition
            </button>
          </div>

          {/* Recent Detection Toast Banner */}
          {latestMarked && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <p className="font-bold text-slate-900">{latestMarked.name} marked Present</p>
                  <p className="text-[11px] text-emerald-700 font-mono">
                    Time: {latestMarked.time} • Confidence: {(latestMarked.confidence * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
              <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Verified
              </span>
            </div>
          )}
        </div>

        {/* Right Column: Real-Time Attendance Log (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Manual Attendance Override Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-slate-500" />
              Manual Fallback Marking
            </h4>
            <div className="flex gap-2">
              <select
                value={manualStudentId}
                onChange={(e) => setManualStudentId(e.target.value)}
                className="flex-1 py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-blue-500 focus:bg-white"
              >
                <option value="">Select student to mark manually...</option>
                {enrolledStudents
                  .filter((s) => !markedStudentIds.current.has(s.studentId))
                  .map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.name} ({s.studentId})
                    </option>
                  ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                disabled={!manualStudentId}
                onClick={handleManualMark}
              >
                Mark
              </Button>
            </div>
          </div>

          {/* Real-Time Verified Feed */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Verified Attendance Feed ({markedRecords.length})
              </h4>
              <span className="text-[11px] text-slate-400 font-medium">Auto-Synced</span>
            </div>

            {markedRecords.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <ScanFace className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-semibold text-slate-600">No students recorded yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Students will appear here as they are recognized by the camera
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-1 space-y-1">
                {markedRecords.map((rec) => (
                  <div
                    key={rec._id}
                    className="py-2.5 flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg px-2 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                        {rec.student?.name?.charAt(0) || 'S'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{rec.student?.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          ID: {rec.student?.studentId}
                        </p>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" />
                        {rec.time}
                      </span>
                      <span className="block text-[10px] text-slate-400 capitalize">
                        {rec.method === 'face-recognition' ? 'Biometric AI' : 'Manual'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cancel Session Button */}
          <div className="text-center">
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="text-xs font-semibold text-rose-500 hover:text-rose-700 transition-colors"
            >
              Cancel & Discard Current Session
            </button>
          </div>
        </div>
      </div>

      {/* Complete Session Modal */}
      <Modal
        isOpen={isCompleteModalOpen}
        onClose={() => setIsCompleteModalOpen(false)}
        title="Complete Attendance Session"
        description="Are you ready to finalize this attendance session?"
      >
        <div className="bg-slate-50 p-4 rounded-xl text-xs text-slate-700 space-y-2 mb-6">
          <div className="flex justify-between">
            <span>Total Enrolled Class:</span>
            <span className="font-bold">{session.totalStudents || 45}</span>
          </div>
          <div className="flex justify-between text-emerald-700">
            <span>Total Present:</span>
            <span className="font-bold">{presentCount}</span>
          </div>
          <div className="flex justify-between text-rose-700">
            <span>Total Absent:</span>
            <span className="font-bold">{absentCount}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setIsCompleteModalOpen(false)}>
            Resume Scanning
          </Button>
          <Button
            variant="success"
            size="sm"
            loading={isActionLoading}
            onClick={handleCompleteSession}
          >
            Submit & Save Records
          </Button>
        </div>
      </Modal>

      {/* Cancel Session Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Attendance Session"
        description="Are you sure you want to cancel this session?"
      >
        <p className="text-xs text-slate-600 mb-6">
          Cancelling will discard the currently active session. Recorded attendance marks will be voided.
        </p>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
            Keep Session
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={isActionLoading}
            onClick={handleCancelSession}
          >
            Confirm Cancellation
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
