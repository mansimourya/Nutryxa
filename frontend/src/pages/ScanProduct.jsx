import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ImageUploader from '../components/ImageUploader';
import CameraCapture from '../components/CameraCapture';
import { extractText } from '../services/api';

export default function ScanProduct() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('');

  const handleImageSelect = (selectedFile) => {
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setError('');
  };

  const handleScan = async () => {
    if (!file) {
      setError('Please upload or capture an image first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      setStep('Uploading image...');
      const ocrResult = await extractText(file);

      setStep('Extracting text...');

      if (!ocrResult.extractedText || ocrResult.extractedText.trim().length === 0) {
        setError('No text could be extracted. Please ensure the ingredient list is clearly visible and well-lit.');
        return;
      }

      // Navigate to OCR review with extracted text
      navigate('/review', {
        state: {
          extractedText: ocrResult.extractedText,
          confidence: ocrResult.confidence,
          imagePath: ocrResult.imagePath,
          imagePreview: preview
        }
      });
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to process image.';
      setError(msg);
    } finally {
      setLoading(false);
      setStep('');
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview('');
    setError('');
  };

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="section-label block mb-2">Step 1 of 3</span>
        <h1 className="text-4xl font-black font-display text-white mb-2">Scan Product</h1>
        <p className="text-slate-400 font-body">
          Upload a photo of the food packaging ingredient list, or use your camera to capture it live.
        </p>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-8">
        {['Capture', 'Review Text', 'Results'].map((label, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center gap-1.5 ${i === 0 ? 'text-brand-400' : 'text-slate-600'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                i === 0 ? 'bg-brand-500 text-slate-950' : 'bg-slate-800 text-slate-500'
              }`}>
                {i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{label}</span>
            </div>
            {i < 2 && <div className="flex-1 h-px bg-slate-800" />}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {/* Image Upload */}
        <ImageUploader onImageSelect={handleImageSelect} preview={preview} />

        {/* Camera Capture */}
        <CameraCapture onCapture={handleImageSelect} />

        {/* Tips */}
        {!file && (
          <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">📌 Tips for best results</p>
            <ul className="space-y-1">
              {[
                'Photograph the full ingredient list in good lighting',
                'Keep the text flat and avoid angles/glare',
                'Higher resolution photos produce better OCR results',
                'Make sure all text is in focus'
              ].map((tip, i) => (
                <li key={i} className="text-slate-500 text-sm flex items-start gap-2 font-body">
                  <span className="text-brand-500 mt-0.5">·</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-400 text-lg flex-shrink-0">⚠</span>
            <p className="text-red-300 text-sm font-body">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          {file && (
            <button onClick={handleReset} className="btn-ghost flex-shrink-0">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.02"/>
              </svg>
              Reset
            </button>
          )}

          <button
            onClick={handleScan}
            disabled={!file || loading}
            className="btn-primary flex-1 justify-center text-base py-4 shadow-lg shadow-brand-500/20"
          >
            {loading ? (
              <>
                <svg className="animate-spin" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
                {step || 'Processing...'}
              </>
            ) : (
              <>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="9 11 12 14 22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
                Extract Text & Continue
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
