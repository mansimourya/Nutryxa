import { useState } from 'react';

const RISK_ORDER = { High: 0, Moderate: 1, Safe: 2 };

const RiskBadge = ({ risk }) => {
  const classes = {
    High: 'badge-high',
    Moderate: 'badge-moderate',
    Safe: 'badge-safe'
  };
  return <span className={classes[risk] || 'badge-moderate'}>{risk}</span>;
};

export default function IngredientTable({ ingredients = [] }) {
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const normalizedIngredients = ingredients.map(i => ({
    ...i,
    // Older saved scans may contain Unknown. For the new 3-category model,
    // we show Unknown as Moderate so it still fits the UI.
    risk: i.risk === 'Unknown' ? 'Moderate' : i.risk
  }));

  const sorted = [...normalizedIngredients].sort((a, b) =>
    (RISK_ORDER[a.risk] ?? 4) - (RISK_ORDER[b.risk] ?? 4)
  );

  const filtered = filter === 'All' ? sorted : sorted.filter(i => i.risk === filter);
  const counts = { All: sorted.length, High: 0, Moderate: 0, Safe: 0 };
  sorted.forEach(i => { counts[i.risk] = (counts[i.risk] || 0) + 1; });

  const filters = ['All', 'High', 'Moderate', 'Safe'];

  return (
    <div className="card animate-slide-up">
      <div className="flex items-center justify-between mb-5">
        <div>
          <span className="section-label text-xs block mb-1">Analysis</span>
          <h3 className="text-xl font-bold font-display text-white">Ingredients</h3>
        </div>
        <span className="text-slate-500 text-sm">{ingredients.length} found</span>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap mb-5">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
              filter === f
                ? 'bg-brand-500 text-slate-950'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {f} ({counts[f] || 0})
          </button>
        ))}
      </div>

      {/* Ingredient List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">No ingredients match this filter.</p>
        ) : (
          filtered.map((ing, i) => (
            <div
              key={i}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    ing.risk === 'High' ? 'bg-red-400' :
                    ing.risk === 'Moderate' ? 'bg-amber-400' :
                    'bg-brand-400'
                  }`} />
                  <span className="text-slate-200 text-sm font-medium truncate font-body">
                    {ing.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <RiskBadge risk={ing.risk} />
                  <svg
                    width="14" height="14"
                    fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                    className={`text-slate-500 transition-transform duration-200 ${expanded === i ? 'rotate-180' : ''}`}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </button>
              {expanded === i && (
                <div className="px-4 pb-3 pt-0 border-t border-slate-700/50">
                  <p className="text-slate-400 text-sm mt-2 leading-relaxed font-body">{ing.reason}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
