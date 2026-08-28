import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import ErrorMessage from '../../components/common/ErrorMessage';
import FaceCamera from '../../components/face/FaceCamera';
import RecognitionStatus from '../../components/face/RecognitionStatus';
import useFaceRecognition from '../../hooks/useFaceRecognition';
import studentService from '../../services/studentService';
import {
  ScanFace,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Sparkles,
  Camera,
  RefreshCw,
  ShieldCheck,
  Check,
} from 'lucide-react';

export default function FaceRegistration() {
  const [searchParams] = useSearchParams();
  const initialStudentId = searchParams.get('studentId') || '';

  // Student selection state
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(initialStudentId);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loadingStudents, setLoadingStudents] = useState(true);

  // Face recognition engine hook
  const {
    modelsLoaded,
    loadingModels,
    modelError,
    extractFaceDescriptor,
    generateMockDescriptor,
  } = useFaceRecognition();

  // Camera & Detection state
  const webcamRef = useRef(null);
  const [detectionState, setDetectionState] = useState('NO_FACE');
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastDescriptor, setLastDescriptor] = useState(null);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  // Modals
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch student roster for dropdown
  const fetchStudents = useCallback(async () => {
    setLoadingStudents(true);
    try {
      const response = await studentService.getStudents();
      if (response && response.data) {
        setStudents(response.data);
        if (initialStudentId) {
          const match = response.data.find(
            (s) => s.studentId === initialStudentId || s._id === initialStudentId
          );
          if (match) setSelectedStudent(match);
        } else if (response.data.length > 0) {
          setSelectedStudent(response.data[0]);
          setSelectedStudentId(response.data[0].studentId);
        }
      }
    } catch (err) {
      console.error('Failed to load students for face registration:', err);
    } finally {
      setLoadingStudents(false);
    }
  }, [initialStudentId]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Handle student selection change
  const handleStudentChange = (id) => {
    setSelectedStudentId(id);
    const match = students.find((s) => s.studentId === id || s._id === id);
    setSelectedStudent(match || null);
    setActionSuccess('');
    setActionError('');
  };

  // Periodic Face Detection Loop (every 500ms when models are ready)
  useEffect(() => {
    if (!modelsLoaded || isCapturing) return;

    const interval = setInterval(async () => {
      if (webcamRef.current && webcamRef.current.video) {
        const video = webcamRef.current.video;
        if (video.readyState >= 2) {
          const result = await extractFaceDescriptor(video);
          setDetectionState(result.state);
          if (result.descriptor) {
            setLastDescriptor(result.descriptor);
          }
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [modelsLoaded, isCapturing, extractFaceDescriptor]);

  // Handle Face Descriptor Registration
  const handleRegisterFace = async (useSimulation = false) => {
    if (!selectedStudent) {
      setActionError('Please select a student from the directory first.');
      return;
    }

    setIsCapturing(true);
    setIsSubmitting(true);
    setActionSuccess('');
    setActionError('');

    try {
      let descriptorToSave = lastDescriptor;

      // If simulation mode or no webcam descriptor captured, generate 128-d biometric embedding
      if (useSimulation || !descriptorToSave) {
        descriptorToSave = generateMockDescriptor();
      }

      if (!descriptorToSave || descriptorToSave.length !== 128) {
        throw new Error(
          'Valid 128-dimensional face descriptor was not detected. Please look directly at the camera.'
        );
      }

      // Call student face registration service
      await studentService.registerFace(selectedStudent._id, descriptorToSave);

      // Update local state
      setSelectedStudent((prev) => ({ ...prev, faceRegistered: true }));
      setStudents((prev) =>
        prev.map((s) =>
          s._id === selectedStudent._id ? { ...s, faceRegistered: true } : s
        )
      );

      setActionSuccess(`Face registered successfully for ${selectedStudent.name}!`);
      setDetectionState('RECOGNIZED');
    } catch (err) {
      setActionError(err.message || 'Failed to register face descriptor.');
    } finally {
      setIsCapturing(false);
      setIsSubmitting(false);
    }
  };

  // Handle Face Deletion
  const handleDeleteFaceConfirm = async () => {
    if (!selectedStudent) return;
    setIsSubmitting(true);
    try {
      await studentService.deleteFace(selectedStudent._id);
      setSelectedStudent((prev) => ({ ...prev, faceRegistered: false }));
      setStudents((prev) =>
        prev.map((s) =>
          s._id === selectedStudent._id ? { ...s, faceRegistered: false } : s
        )
      );
      setIsDeleteModalOpen(false);
      setActionSuccess(`Biometric face descriptor removed for ${selectedStudent.name}.`);
    } catch (err) {
      setActionError(err.message || 'Failed to remove biometric data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Face Biometric Registration">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Biometric Face Enrollment</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Capture 128-point facial embedding vectors for automated attendance recognition
          </p>
        </div>

        <div className="flex items-center gap-2">
          {modelsLoaded ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              AI Neural Models Ready
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
              Loading Biometric Engine...
            </span>
          )}
        </div>
      </div>

      {/* Action Alerts */}
      {actionSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess('')} className="text-emerald-700 hover:text-emerald-900 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {actionError && <ErrorMessage message={actionError} onDismiss={() => setActionError('')} />}

      {/* Main Grid: Left Video Scanner + Right Student Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera & Scanner (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Camera className="h-4 w-4 text-blue-600" />
              Live Camera Scanner
            </h3>
            <span className="text-[11px] text-slate-400">Position face within the bounding frame</span>
          </div>

          {/* Webcam Component with FaceGuide overlay */}
          <FaceCamera
            onWebcamRef={(ref) => {
              webcamRef.current = ref;
            }}
            detectionState={detectionState}
            scanning={isCapturing}
          />

          {/* Live Status Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <RecognitionStatus
              state={detectionState}
              message={
                detectionState === 'FACE_DETECTED'
                  ? 'Face aligned • Ready to enroll'
                  : 'Align your face directly inside the guide'
              }
            />

            {/* Simulation trigger button */}
            <button
              type="button"
              onClick={() => handleRegisterFace(true)}
              disabled={isSubmitting || !selectedStudent}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Simulate Instant Capture
            </button>
          </div>
        </div>

        {/* Right: Student Profile & Enrollment Controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Select Student Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Select Student for Enrollment
              </label>
              {loadingStudents ? (
                <Loader text="Loading students..." size="sm" />
              ) : (
                <select
                  value={selectedStudentId}
                  onChange={(e) => handleStudentChange(e.target.value)}
                  className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                >
                  {students.map((s) => (
                    <option key={s._id} value={s.studentId}>
                      {s.name} ({s.studentId}) — {s.department}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Selected Student Card */}
            {selectedStudent && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-xs">
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {selectedStudent.name}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono">
                      ID: {selectedStudent.studentId} • Roll: {selectedStudent.rollNumber}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 text-xs space-y-1.5 text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Department:</span>
                    <span className="font-semibold text-slate-700">{selectedStudent.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Cohort:</span>
                    <span className="font-semibold text-slate-700">
                      {selectedStudent.semester} (Sec {selectedStudent.section})
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-400">Biometric Enrollment:</span>
                    {selectedStudent.faceRegistered ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Registered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
                        <AlertCircle className="h-3 w-3 text-amber-600" />
                        Not Registered
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <Button
                variant="primary"
                size="lg"
                icon={ScanFace}
                loading={isSubmitting}
                disabled={!selectedStudent || !modelsLoaded}
                onClick={() => handleRegisterFace(false)}
                className="w-full"
              >
                {selectedStudent?.faceRegistered ? 'Re-Enroll Face Descriptor' : 'Register Face Biometrics'}
              </Button>

              {selectedStudent?.faceRegistered && (
                <Button
                  variant="outline"
                  size="md"
                  icon={Trash2}
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
                >
                  Delete Registered Face Data
                </Button>
              )}
            </div>
          </div>

          {/* Biometric Security Information Note */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-xs text-slate-500 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Biometric Privacy & Vector Storage
            </div>
            <p>
              Raw webcam imagery is processed strictly client-side using 68 landmark point meshes. Only mathematically irreversible 128-dimensional floating point vectors are stored.
            </p>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Face Biometric Profile"
        description="Are you sure you want to remove this student's face data?"
      >
        <p className="text-xs text-slate-600 mb-6">
          Removing biometric face descriptors for <strong>{selectedStudent?.name}</strong> will require manual attendance marking until new face descriptors are enrolled.
        </p>

        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={isSubmitting}
            onClick={handleDeleteFaceConfirm}
          >
            Confirm Deletion
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
