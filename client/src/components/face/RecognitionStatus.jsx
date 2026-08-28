import React from 'react';
import {
  ScanFace,
  CheckCircle2,
  AlertCircle,
  Users,
  Loader2,
  XCircle,
  Clock,
  ShieldCheck,
} from 'lucide-react';

/**
 * Visual Recognition Status Chip & Feedback Component
 */
export default function RecognitionStatus({
  state = 'NO_FACE',
  studentName = '',
  confidence = 0,
  message = '',
  className = '',
}) {
  const configs = {
    INITIALIZING: {
      bg: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: Loader2,
      spin: true,
      text: 'Loading Face AI Models...',
    },
    NO_FACE: {
      bg: 'bg-amber-50 border-amber-200 text-amber-800',
      icon: AlertCircle,
      text: message || 'No face detected • Position face in guide box',
    },
    MULTIPLE_FACES: {
      bg: 'bg-rose-50 border-rose-200 text-rose-800',
      icon: Users,
      text: 'Multiple faces detected • Ensure only 1 student is in frame',
    },
    FACE_DETECTED: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      icon: CheckCircle2,
      text: message || 'Face aligned and ready for capture',
    },
    RECOGNIZING: {
      bg: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: ScanFace,
      pulse: true,
      text: 'Scanning biometric patterns...',
    },
    RECOGNIZED: {
      bg: 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20',
      icon: CheckCircle2,
      text: studentName
        ? `Recognized: ${studentName} (${(confidence * 100).toFixed(0)}% match)`
        : 'Face Recognized Successfully',
    },
    UNKNOWN: {
      bg: 'bg-rose-50 border-rose-200 text-rose-800',
      icon: XCircle,
      text: message || 'Unrecognized Face • Biometric match not found',
    },
    ALREADY_MARKED: {
      bg: 'bg-indigo-50 border-indigo-200 text-indigo-800',
      icon: Clock,
      text: `Attendance already marked: ${studentName || 'Student'}`,
    },
  };

  const current = configs[state] || configs.NO_FACE;
  const Icon = current.icon;

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-200 ${current.bg} ${className}`}
    >
      <Icon
        className={`h-4 w-4 flex-shrink-0 ${current.spin ? 'animate-spin' : ''} ${
          current.pulse ? 'animate-pulse' : ''
        }`}
      />
      <span>{current.text}</span>
    </div>
  );
}
