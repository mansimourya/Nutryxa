import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getScanHistory, deleteScan, getScan } from '../services/api';

const ScoreBadge = ({ score }) => {
  const color =
    score >= 80 ? 'text-brand-400 bg-brand-500/15 border-brand-500/30' :
    score >= 60 ? 'text-lime-400 bg-lime-500/15 border-lime-500/30' :
    score >= 40 ? 'text-amber-400 bg-amber-500/15 border-amber-500/30' :
    'text-red-400 bg-red-500/15 border-red-500/30';

  return (
    <span className={`border rounded-lg px-2.5 py-1 text-sm font-bold font-display ${color}`}>
      {score}
    </span>
  );
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function ScanHistory() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [openingId, setOpeningId] = useState(null);
  const navigate = useNavigate();

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const data = await getScanHistory();
      setScans(data.scans || []);
    } catch (err) {
      setError('Failed to load scan history. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this scan?')) return;
    setDeletingId(id);
    try {
      await deleteScan(id);
      setScans(prev => prev.filter(s => s._id !== id));
    } catch {
      alert('Failed to delete scan.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpen = async (id) => {
    setOpeningId(id);
    try {
      const data = await getScan(id);
      const scan = data?.scan;
      if (!scan) {
        throw new Error('Scan not found in response');
      }

      // Reuse the existing results page UI
      navigate('/results', { state: { result: scan } });
    } catch (e) {
      alert('Failed to load scan details.');
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <div className="min-h-screen max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <span className="section-label block mb-2">Database</span>
          <h1 className="text-4xl font-black font-display text-white">Scan History</h1>
          <p className="text-slate-400 text-sm mt-1 font-body">
            {scans.length} product{scans.length !== 1 ? 's' : ''} analyzed
          </p>
        </div>
        <Link to="/scan" className="btn-primary">
          + New Scan
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-12 h-8 bg-slate-800 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-800 rounded w-1/3" />
                  <div className="h-3 bg-slate-800 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card text-center py-12">
          <p className="text-red-400 mb-2">{error}</p>
          <button onClick={fetchHistory} className="btn-ghost text-sm mt-2">Try Again</button>
        </div>
      ) : scans.length === 0 ? (
        <div className="card text-center py-16">
          <div className="text-4xl mb-4">📋</div>
          <h3 className="text-xl font-bold font-display text-white mb-2">No scans yet</h3>
          <p className="text-slate-500 text-sm mb-6 font-body">
            Start scanning food products to build your history.
          </p>
          <Link to="/scan" className="btn-primary inline-flex">
            Scan Your First Product
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {scans.map((scan) => (
            <div
              key={scan._id}
              className="card-hover group relative cursor-pointer"
              role="button"
              tabIndex={0}
              onClick={() => {
                if (openingId === scan._id) return;
                handleOpen(scan._id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleOpen(scan._id);
                if (e.key === ' ') {
                  e.preventDefault();
                  handleOpen(scan._id);
                }
              }}
            >
              <div className="flex items-center gap-4">
                {/* Score */}
                <ScoreBadge score={scan.healthScore} />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold font-display truncate">
                    {scan.productName || 'Unknown Product'}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-slate-500 text-xs font-body">{formatDate(scan.createdAt)}</span>
                    {scan.ingredients?.length > 0 && (
                      <span className="text-slate-600 text-xs font-body">
                        {scan.ingredients.length} ingredient{scan.ingredients.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  {scan.recommendation && (
                    <p className="text-slate-500 text-xs mt-1 line-clamp-1 font-body">
                      {scan.recommendation}
                    </p>
                  )}
                </div>

                {/* Score indicator bar */}
                <div className="hidden sm:flex flex-col items-end gap-1.5">
                  <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        scan.healthScore >= 80 ? 'bg-brand-500' :
                        scan.healthScore >= 60 ? 'bg-lime-500' :
                        scan.healthScore >= 40 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${scan.healthScore}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-600 font-mono">{scan.healthScore}/100</span>
                </div>

                {/* Delete */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(scan._id);
                  }}
                  disabled={deletingId === scan._id}
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                  title="Delete scan"
                >
                  {deletingId === scan._id ? (
                    <svg className="animate-spin" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                  ) : (
                    <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14H6L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                      <path d="M9 6V4h6v2"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
