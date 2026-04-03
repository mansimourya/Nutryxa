export default function RecommendationCard({ recommendation, healthScore, warnings = [] }) {
  const getIcon = () => {
    if (healthScore >= 80) return '🥗';
    if (healthScore >= 60) return '⚖️';
    if (healthScore >= 40) return '⚠️';
    return '🚫';
  };

  const getBorderColor = () => {
    if (healthScore >= 80) return 'border-brand-500/30 bg-brand-500/5';
    if (healthScore >= 60) return 'border-lime-500/30 bg-lime-500/5';
    if (healthScore >= 40) return 'border-amber-500/30 bg-amber-500/5';
    return 'border-red-500/30 bg-red-500/5';
  };

  const getTextColor = () => {
    if (healthScore >= 80) return 'text-brand-400';
    if (healthScore >= 60) return 'text-lime-400';
    if (healthScore >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const highRiskWarnings = warnings.filter(w => w.risk === 'High');

  return (
    <div className={`card border animate-slide-up ${getBorderColor()}`}>
      <div className="flex items-start gap-4">
        <div className="text-3xl flex-shrink-0 mt-1">{getIcon()}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="section-label text-xs">Recommendation</span>
          </div>
          <p className="text-slate-200 text-base leading-relaxed font-body">
            {recommendation}
          </p>

          {/* High risk alerts */}
          {highRiskWarnings.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-red-400 uppercase tracking-wider font-mono">
                ⚠ High-Risk Ingredients
              </p>
              <div className="flex flex-wrap gap-2">
                {highRiskWarnings.map((w, i) => (
                  <div key={i} className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5 text-xs text-red-300 font-body">
                    <span className="font-semibold">{w.name}</span>
                    {w.reason && (
                      <span className="text-red-400/70 block mt-0.5">{w.reason}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
