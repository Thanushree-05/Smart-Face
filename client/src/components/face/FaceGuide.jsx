import React from 'react';

/**
 * High-Tech Biometric Face Guide Overlay Component
 */
export default function FaceGuide({
  state = 'NO_FACE',
  scanning = false,
  className = '',
}) {
  const getBorderColor = () => {
    switch (state) {
      case 'FACE_DETECTED':
      case 'RECOGNIZED':
        return 'border-emerald-500 shadow-emerald-500/30';
      case 'MULTIPLE_FACES':
      case 'UNKNOWN':
        return 'border-rose-500 shadow-rose-500/30';
      case 'RECOGNIZING':
        return 'border-blue-500 shadow-blue-500/30';
      default:
        return 'border-slate-300/80 border-dashed';
    }
  };

  return (
    <div className={`absolute inset-0 pointer-events-none flex items-center justify-center p-6 ${className}`}>
      {/* Target Bounding Frame */}
      <div
        className={`relative w-56 h-72 sm:w-64 sm:h-80 rounded-3xl border-2 transition-all duration-300 shadow-lg ${getBorderColor()}`}
      >
        {/* Top-Left Bracket */}
        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-blue-500 rounded-tl-xl" />
        {/* Top-Right Bracket */}
        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-blue-500 rounded-tr-xl" />
        {/* Bottom-Left Bracket */}
        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-blue-500 rounded-bl-xl" />
        {/* Bottom-Right Bracket */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-blue-500 rounded-br-xl" />

        {/* Animated Laser Scanning Beam */}
        {scanning && (
          <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_15px_#3b82f6] animate-bounce" />
        )}

        {/* Center Crosshair Target */}
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <div className="w-8 h-8 border border-white rounded-full flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-white rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
