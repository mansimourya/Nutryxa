import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { analyzeFood, saveScan } from '../services/api';

export default function OCRTextReview() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};

  const [text, setText] = useState(state.extractedText || '');
  const [productName, setProductName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please enter or confirm the ingredient text before analyzing.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await analyzeFood(text, productName || 'Unknown Product');

      // Save scan to DB
      try {
        await saveScan({
          productName: result.productName,
          extractedText: text,
          ingredients: result.ingredients,
          healthScore: result.healthScore,
          ingredientAnalysis: result.ingredientAnalysis,
          recommendation: result.recommendation,
          imagePath: state.imagePath || ''
        });
      } catch (saveErr) {
        console.warn('Could not save scan:', saveErr.message);
      }

      navigate('/results', { state: { result, imagePreview: state.imagePreview } });
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Analysis failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!state.extractedText) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No extracted text found. Please scan a product first.</p>
          <button onClick={() => navigate('/scan')} className="btn-primary">Go to Scanner</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="section-label block mb-2">Step 2 of 3</span>
        <h1 className="text-4xl font-black font-display text-white mb-2">Review Extracted Text</h1>
        <p className="text-slate-400 font-body">
          Verify the OCR output. You can edit the text to correct any misreads before analysis.
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {['Capture', 'Review Text', 'Results'].map((label, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center gap-1.5 ${i === 1 ? 'text-brand-400' : i < 1 ? 'text-brand-500' : 'text-slate-600'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                i < 1 ? 'bg-brand-500 text-slate-950' :
                i === 1 ? 'bg-brand-500 text-slate-950' :
                'bg-slate-800 text-slate-500'
              }`}>
                {i < 1 ? '✓' : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{label}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-px ${i < 1 ? 'bg-brand-500/40' : 'bg-slate-800'}`} />}
          </div>
        ))}
      </div>

      <div className="space-y-5">
        {/* OCR Confidence */}
        {state.confidence !== undefined && (
          <div className="flex items-center gap-3 bg-slate-800/30 border border-slate-700/50 rounded-xl px-4 py-3">
            <div className={`w-2 h-2 rounded-full ${state.confidence > 70 ? 'bg-brand-400' : state.confidence > 40 ? 'bg-amber-400' : 'bg-red-400'}`} />
            <span className="text-slate-400 text-sm font-body">
              OCR Confidence: <span className={`font-semibold ${state.confidence > 70 ? 'text-brand-400' : state.confidence > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                {state.confidence}%
              </span>
              {state.confidence < 60 && ' — Low confidence, please review carefully'}
            </span>
          </div>
        )}

        {/* Preview image thumbnail */}
        {state.imagePreview && (
          <div className="flex items-center gap-3 bg-slate-800/30 border border-slate-700/50 rounded-xl p-3">
            <img src={state.imagePreview} alt="Scanned" className="w-16 h-16 object-cover rounded-lg" />
            <div>
              <p className="text-slate-300 text-sm font-medium">Scanned image</p>
              <p className="text-slate-500 text-xs">Used for text extraction</p>
            </div>
          </div>
        )}

        {/* Product name input */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-2 font-body">
            Product Name <span className="text-slate-600">(optional)</span>
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Chocolate Chip Cookies"
            value={productName}
            onChange={e => setProductName(e.target.value)}
          />
        </div>

        {/* Extracted text editor */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-400 font-body">
              Extracted Ingredient Text
            </label>
            <span className="text-xs text-slate-600 font-mono">{text.length} chars</span>
          </div>
          <textarea
            className="input-field font-mono text-sm leading-relaxed min-h-[220px] resize-y"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Ingredients will appear here after OCR processing..."
            spellCheck={false}
          />
          <p className="text-slate-600 text-xs mt-1.5 font-body">
            Edit to fix OCR errors. Ingredients should be separated by commas.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-4 flex items-start gap-3">
            <span className="text-red-400 flex-shrink-0">⚠</span>
            <p className="text-red-300 text-sm font-body">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button onClick={() => navigate('/scan')} className="btn-secondary">
            ← Back
          </button>
          <button
            onClick={handleAnalyze}
            disabled={!text.trim() || loading}
            className="btn-primary flex-1 justify-center text-base py-4 shadow-lg shadow-brand-500/20"
          >
            {loading ? (
              <>
                <svg className="animate-spin" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
                Analyzing ingredients...
              </>
            ) : (
              <>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                Analyze Ingredients
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
