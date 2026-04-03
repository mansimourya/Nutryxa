import { useRef, useState, useCallback } from 'react';

export default function CameraCapture({ onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState('environment');

  const startCamera = async (mode = facingMode) => {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsOpen(true);
    } catch (err) {
      setError('Camera access denied or not available. Please use the upload option instead.');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsOpen(false);
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
      stopCamera();
      onCapture(file);
    }, 'image/jpeg', 0.95);
  };

  const flipCamera = () => {
    const newMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(newMode);
    stopCamera();
    setTimeout(() => startCamera(newMode), 100);
  };

  return (
    <>
      {/* Camera Trigger Button */}
      <button
        onClick={() => startCamera()}
        className="btn-secondary w-full justify-center"
        type="button"
      >
        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        Open Camera
      </button>

      {error && (
        <p className="text-red-400 text-sm text-center mt-2">{error}</p>
      )}

      {/* Camera Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-800">
            <span className="font-display font-semibold text-white">Camera</span>
            <div className="flex items-center gap-3">
              <button onClick={flipCamera} className="btn-ghost text-slate-400" type="button">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="23 4 23 10 17 10"/>
                  <polyline points="1 20 1 14 7 14"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
                Flip
              </button>
              <button onClick={stopCamera} className="btn-ghost text-red-400" type="button">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                Close
              </button>
            </div>
          </div>

          {/* Video */}
          <div className="flex-1 flex items-center justify-center p-4 relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="max-w-2xl w-full rounded-2xl shadow-2xl object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="border-2 border-brand-400/60 rounded-xl w-72 h-40 shadow-[0_0_0_9999px_rgba(2,6,23,0.5)]" />
            </div>
          </div>

          <p className="text-center text-slate-500 text-sm pb-2">
            Align the ingredient list within the frame
          </p>

          {/* Capture Button */}
          <div className="p-6 flex justify-center">
            <button
              onClick={capturePhoto}
              className="w-20 h-20 rounded-full bg-white border-4 border-brand-400 hover:bg-brand-50 transition-all active:scale-95 shadow-lg shadow-brand-500/30"
              type="button"
            >
              <span className="sr-only">Capture</span>
            </button>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}
