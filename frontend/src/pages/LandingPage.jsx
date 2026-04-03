import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🔍',
    title: 'OCR Text Extraction',
    desc: 'Tesseract OCR extracts ingredient text from packaging photos—then you review & correct before analysis.'
  },
  {
    icon: '🧬',
    title: 'Ingredient Analysis',
    desc: 'Ingredients are checked against a database of 120+ items and classified into 3 risk levels: High, Moderate, Safe.'
  },
  {
    icon: '📊',
    title: '3-Level Health Scoring',
    desc: 'Get an instant 0–100 score based on the combined risk levels of the ingredients we detect.'
  },
  {
    icon: '💡',
    title: 'Smart Recommendations',
    desc: 'Actionable tips that explain what to watch for, and how to make healthier choices.'
  },
  {
    icon: '📷',
    title: 'Camera Support',
    desc: 'Scan with your phone camera on mobile or desktop—no account required.'
  },
  {
    icon: '🗂️',
    title: 'Scan History',
    desc: 'Your scans are saved for History. If you skip saving, you can still view results for your current session.'
  }
];

const stats = [
  { value: '120+', label: 'Ingredients Tracked' },
  { value: '3', label: 'Risk Levels' },
  { value: '100%', label: 'Privacy-First' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'linear-gradient(rgba(34,197,94,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.15) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-emerald-400/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/25 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span className="text-brand-400 text-sm font-medium font-mono">AI-Powered Ingredient Analysis</span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-black font-display text-white leading-none tracking-tight mb-6">
            Know exactly<br />
            <span className="gradient-text">what you eat.</span>
          </h1>

          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed font-body mb-10">
            Snap a photo of any food product's ingredient list. Nutryxa uses OCR and our ingredient risk database to give you an instant health score.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/scan" className="btn-primary text-base px-8 py-4 shadow-lg shadow-brand-500/25">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
              Start Scanning Free
            </Link>
            <Link to="/history" className="btn-ghost text-base px-6 py-4">
              View Scan History →
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-16 pt-8 border-t border-slate-800/50">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-black font-display gradient-text">{s.value}</div>
                <div className="text-slate-500 text-sm mt-1 font-body">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <span className="section-label block mb-3">Process</span>
          <h2 className="text-4xl font-black font-display text-white">How it works</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative">
          {/* Connector lines */}
          <div className="hidden sm:block absolute top-8 left-1/3 right-1/3 h-px bg-gradient-to-r from-slate-800 via-brand-500/40 to-slate-800" />

          {[
            {
              step: '01',
              title: 'Scan & Analyze',
              desc: 'Capture food labels and extract ingredient data instantly.'
            },
            {
              step: '02',
              title: 'Understand What You Eat',
              desc: 'Break down complex ingredients into simple insights.'
            },
            {
              step: '03',
              title: 'Make Better Choices',
              desc: 'Get actionable recommendations for healthier consumption.'
            }
          ].map((s, i) => (
            <div key={i} className="card-hover text-center relative">
              <div className="w-12 h-12 rounded-xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mx-auto mb-4">
                <span className="font-mono text-sm font-bold text-brand-400">{s.step}</span>
              </div>
              <h3 className="text-lg font-bold font-display text-white mb-2">{s.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-body">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-14">
          <span className="section-label block mb-3">Features</span>
          <h2 className="text-4xl font-black font-display text-white">Everything you need</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div key={i} className="card-hover group">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="text-base font-bold font-display text-white mb-2 group-hover:text-brand-400 transition-colors">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-body">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-gradient-to-br from-brand-500/15 to-emerald-500/5 border border-brand-500/25 rounded-3xl p-10 sm:p-14 text-center">
          <h2 className="text-4xl sm:text-5xl font-black font-display text-white mb-4">
            Make informed choices.
          </h2>
          <p className="text-slate-400 text-lg mb-8 font-body max-w-xl mx-auto">
            Your health starts with what you put in your body. Start scanning today.
          </p>
          <Link to="/scan" className="btn-primary text-base px-10 py-4 shadow-xl shadow-brand-500/20">
            Scan a Product
          </Link>
        </div>
      </section>
    </div>
  );
}
