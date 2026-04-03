import { useLocation, useNavigate, Link } from 'react-router-dom';
import HealthScoreCard from '../components/HealthScoreCard';
import IngredientTable from '../components/IngredientTable';
import RecommendationCard from '../components/RecommendationCard';

export default function ResultsDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state || {};
  const result = state.result;

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No results found. Please complete a scan first.</p>
          <Link to="/scan" className="btn-primary">Start Scanning</Link>
        </div>
      </div>
    );
  }

  const { productName, healthScore, ingredients, ingredientAnalysis, recommendation } = result;

  // Older scans may contain an "Unknown" risk level; map it into the 3-level model.
  const normalizedIngredientAnalysis = (ingredientAnalysis || []).map(i => ({
    ...i,
    risk: i.risk === 'Unknown' ? 'Moderate' : i.risk
  }));

  const handleShareOrSave = () => {
    if (navigator.share) {
      navigator.share({
        title: `Nutryxa: ${productName}`,
        text: `Health Score: ${healthScore}/100 — ${recommendation}`
      }).catch(() => {});
    } else {
      const text = `Nutryxa Analysis\n\nProduct: ${productName}\nHealth Score: ${healthScore}/100\n\n${recommendation}`;
      navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard!'));
    }
  };

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="mb-8">
        <span className="section-label block mb-2">Step 3 of 3</span>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black font-display text-white mb-1">Results</h1>
            <p className="text-slate-400 font-body">Full ingredient analysis and health assessment</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={handleShareOrSave} className="btn-ghost text-sm">
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
              Share
            </button>
          </div>
        </div>
      </div>

      {/* Progress complete */}
      <div className="flex items-center gap-2 mb-8">
        {['Capture', 'Review Text', 'Results'].map((label, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div className="flex items-center gap-1.5 text-brand-400">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-brand-500 text-slate-950">
                ✓
              </div>
              <span className="text-xs font-medium hidden sm:block">{label}</span>
            </div>
            {i < 2 && <div className="flex-1 h-px bg-brand-500/40" />}
          </div>
        ))}
      </div>

      <div className="space-y-5">
        {/* Health Score */}
        <HealthScoreCard
          score={healthScore}
          productName={productName}
          ingredientAnalysis={normalizedIngredientAnalysis}
        />

        {/* Recommendation */}
        <RecommendationCard
          recommendation={recommendation}
          healthScore={healthScore}
          warnings={normalizedIngredientAnalysis}
        />

        {/* Ingredient Table */}
        <IngredientTable ingredients={normalizedIngredientAnalysis} />

        {/* Raw ingredients list */}
        <div className="card">
          <span className="section-label text-xs block mb-3">Parsed Ingredients</span>
          <div className="flex flex-wrap gap-2">
            {ingredients.map((ing, i) => (
              <span key={i} className="bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1 rounded-full text-xs font-body">
                {ing}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link to="/scan" className="btn-primary flex-1 justify-center py-4">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
            Scan Another Product
          </Link>
          <Link to="/history" className="btn-secondary flex-1 justify-center py-4">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 3h18M3 12h18M3 21h9"/>
            </svg>
            View History
          </Link>
        </div>
      </div>
    </div>
  );
}
