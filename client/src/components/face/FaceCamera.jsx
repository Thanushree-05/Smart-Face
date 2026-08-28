import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import FaceGuide from './FaceGuide';
import { Camera, CameraOff, RefreshCw, AlertCircle } from 'lucide-react';

/**
 * Reusable Face Detection Webcam Camera Component
 */
export default function FaceCamera({
  onWebcamRef,
  detectionState = 'NO_FACE',
  scanning = false,
  facingMode = 'user',
  mirrored = true,
  className = '',
}) {
  const webcamRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Send webcam reference to parent component
  useEffect(() => {
    if (onWebcamRef && webcamRef.current) {
      onWebcamRef(webcamRef.current);
    }
  }, [onWebcamRef, cameraReady]);

  const handleUserMedia = () => {
    setCameraReady(true);
    setCameraError(null);
  };

  const handleUserMediaError = (err) => {
    console.error('Webcam access error:', err);
    setCameraError(
      'Camera permission denied or camera device is busy. Please ensure camera access is allowed in your browser settings.'
    );
    setCameraReady(false);
  };

  const videoConstraints = {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: facingMode,
  };

  return (
    <div
      className={`relative w-full aspect-[4/3] bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex items-center justify-center ${className}`}
    >
      {/* Camera Error Message */}
      {cameraError ? (
        <div className="p-6 text-center text-rose-300 max-w-sm">
          <CameraOff className="h-12 w-12 text-rose-500 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-white mb-1">Camera Inaccessible</h4>
          <p className="text-xs text-rose-200/80 mb-4">{cameraError}</p>
          <button
            onClick={() => {
              setCameraError(null);
              setCameraReady(false);
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 border border-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          {/* React Webcam */}
          <Webcam
            ref={webcamRef}
            audio={false}
            mirrored={mirrored}
            videoConstraints={videoConstraints}
            onUserMedia={handleUserMedia}
            onUserMediaError={handleUserMediaError}
            className="w-full h-full object-cover"
          />

          {/* Biometric Face Guide Framing Overlay */}
          <FaceGuide state={detectionState} scanning={scanning} />

          {/* Loading Camera State */}
          {!cameraReady && (
            <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center text-slate-400">
              <Camera className="h-8 w-8 text-blue-500 animate-pulse mb-2" />
              <p className="text-xs font-medium">Connecting to webcam...</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
