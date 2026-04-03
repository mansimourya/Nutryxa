import { useEffect, useState } from 'react';

const getScoreConfig = (score) => {
  if (score >= 80) return { label: 'Excellent', color: '#22c55e', bg: 'bg-brand-500/15', text: 'text-brand-400', ring: '#22c55e' };
  if (score >= 60) return { label: 'Good', color: '#84cc16', bg: 'bg-lime-500/15', text: 'text-lime-400', ring: '#84cc16' };
  if (score >= 40) return { label: 'Fair', color: '#f59e0b', bg: 'bg-amber-500/15', text: 'text-amber-400', ring: '#f59e0b' };
  if (score >= 20) return { label: 'Poor', color: '#f97316', bg: 'bg-orange-500/15', text: 'text-orange-400', ring: '#f97316' };
  return { label: 'Critical', color: '#ef4444', bg: 'bg-red-500/15', text: 'text-red-400', ring: '#ef4444' };
};

export default function HealthScoreCard({ score = 0, productName = 'Product', ingredientAnalysis = [] }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const config = getScoreConfig(score);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0;
      const step = score / 60;
      const interval = setInterval(() => {
        current = Math.min(current + step, score);
        setAnimatedScore(Math.round(current));
        if (current >= score) clearInterval(interval);
      }, 16);
      return () => clearInterval(interval);
    }, 300);
    return () => clearTimeout(timer);
  }, [score]);

  const highCount = ingredientAnalysis.filter(i => i.risk === 'High').length;
  const modCount = ingredientAnalysis.filter(i => i.risk === 'Moderate').length;
  const safeCount = ingredientAnalysis.filter(i => i.risk === 'Safe').length;

  return (
    <div className="card animate-scale-in">
      <div className="flex flex-col sm:flex-row items-center gap-8">
        {/* Score Ring */}
        <div className="flex-shrink-0 flex flex-col items-center gap-3">
          <div className="relative">
            <svg width="140" height="140" viewBox="0 0 140 140" className="transform -rotate-90">
              {/* Background track */}
              <circle cx="70" cy="70" r={radius} fill="none" stroke="#1e293b" strokeWidth="10" />
              {/* Score arc */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={config.ring}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `drop-shadow(0 0 8px ${config.ring}60)` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold font-display text-white leading-none">
                {animatedScore}
              </span>
              <span className="text-xs text-slate-500 mt-0.5">/ 100</span>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-semibold font-display ${config.bg} ${config.text}`}>
            {config.label}
          </div>
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 w-full">
          <div className="mb-1">
            <span className="section-label text-xs">Health Score</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-white truncate mb-4">
            {productName}
          </h2>

          {/* Ingredient breakdown */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold font-display text-red-400">{highCount}</div>
              <div className="text-xs text-slate-500 mt-0.5">High Risk</div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold font-display text-amber-400">{modCount}</div>
              <div className="text-xs text-slate-500 mt-0.5">Moderate</div>
            </div>
            <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold font-display text-brand-400">{safeCount}</div>
              <div className="text-xs text-slate-500 mt-0.5">Safe</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
