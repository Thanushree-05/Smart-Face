import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from '@vladmandic/face-api';

// Primary local path with fallback to high-speed jsDelivr CDN for Face-API model weights
const LOCAL_MODEL_URL = '/models';
const CDN_MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';

/**
 * Custom Hook to handle browser-based Face Detection & Recognition
 */
export function useFaceRecognition() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelError, setModelError] = useState(null);
  const [detectionState, setDetectionState] = useState('INITIALIZING'); 
  // 'INITIALIZING' | 'NO_FACE' | 'FACE_DETECTED' | 'MULTIPLE_FACES' | 'READY' | 'ERROR'

  const modelsLoadedRef = useRef(false);

  /**
   * Load Face-API neural network models
   */
  const loadModels = useCallback(async () => {
    if (modelsLoadedRef.current) return true;
    setLoadingModels(true);
    setModelError(null);

    try {
      // Try local /models directory first, then fallback to CDN
      const modelPath = LOCAL_MODEL_URL;
      
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
          faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
          faceapi.nets.faceRecognitionNet.loadFromUri(modelPath),
        ]);
      } catch (localErr) {
        console.warn('Local models not found, loading from CDN:', localErr);
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(CDN_MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(CDN_MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(CDN_MODEL_URL),
        ]);
      }

      modelsLoadedRef.current = true;
      setModelsLoaded(true);
      setDetectionState('READY');
      return true;
    } catch (err) {
      console.error('Failed to load Face-API models:', err);
      setModelError(err.message || 'Failed to load face detection neural network weights');
      setDetectionState('ERROR');
      return false;
    } finally {
      setLoadingModels(false);
    }
  }, []);

  // Automatically initiate model loading on hook mount
  useEffect(() => {
    loadModels();
  }, [loadModels]);

  /**
   * Detect face and extract 128-dimensional biometric descriptor from a video element
   * @param {HTMLVideoElement} videoElement
   * @returns {Promise<{ descriptor: number[] | null, detection: Object | null, state: string }>}
   */
  const extractFaceDescriptor = useCallback(async (videoElement) => {
    if (!videoElement || videoElement.readyState < 2) {
      return { descriptor: null, detection: null, state: 'NO_FACE' };
    }

    try {
      const options = new faceapi.TinyFaceDetectorOptions({
        inputSize: 320,
        scoreThreshold: 0.5,
      });

      // Detect all faces to check for multiple face conflicts
      const detections = await faceapi
        .detectAllFaces(videoElement, options)
        .withFaceLandmarks()
        .withFaceDescriptors();

      if (!detections || detections.length === 0) {
        setDetectionState('NO_FACE');
        return { descriptor: null, detection: null, state: 'NO_FACE' };
      }

      if (detections.length > 1) {
        setDetectionState('MULTIPLE_FACES');
        return { descriptor: null, detection: null, state: 'MULTIPLE_FACES' };
      }

      // Exactly 1 face detected
      const singleDetection = detections[0];
      const descriptorArray = Array.from(singleDetection.descriptor);

      setDetectionState('FACE_DETECTED');
      return {
        descriptor: descriptorArray,
        detection: singleDetection,
        state: 'FACE_DETECTED',
      };
    } catch (err) {
      console.error('Face descriptor extraction error:', err);
      return { descriptor: null, detection: null, state: 'ERROR' };
    }
  }, []);

  /**
   * Compare two 128-dimensional facial descriptors using Euclidean Distance
   * @param {number[]} descriptor1
   * @param {number[]} descriptor2
   * @param {number} threshold - Default 0.5 (lower means stricter match)
   * @returns {{ match: boolean, distance: number, confidence: number }}
   */
  const compareDescriptors = useCallback((descriptor1, descriptor2, threshold = 0.5) => {
    if (!descriptor1 || !descriptor2 || descriptor1.length !== descriptor2.length) {
      return { match: false, distance: 1.0, confidence: 0 };
    }

    const distance = faceapi.euclideanDistance(descriptor1, descriptor2);
    const match = distance < threshold;
    // Map distance (0 to 0.6) to confidence percentage (1.0 to 0.5)
    const confidence = Math.max(0, Math.min(1, 1 - distance));

    return {
      match,
      distance: Number(distance.toFixed(4)),
      confidence: Number(confidence.toFixed(4)),
    };
  }, []);

  /**
   * Generate a realistic 128-dimensional mock face descriptor for testing when no camera hardware is connected
   */
  const generateMockDescriptor = useCallback(() => {
    const descriptor = [];
    for (let i = 0; i < 128; i++) {
      // Standard Gaussian-like normalized float between -0.3 and 0.3
      descriptor.push(Number(((Math.random() - 0.5) * 0.4).toFixed(6)));
    }
    return descriptor;
  }, []);

  return {
    modelsLoaded,
    loadingModels,
    modelError,
    detectionState,
    loadModels,
    extractFaceDescriptor,
    compareDescriptors,
    generateMockDescriptor,
  };
}

export default useFaceRecognition;
