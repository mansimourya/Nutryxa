import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import ScanProduct from './pages/ScanProduct';
import OCRTextReview from './pages/OCRTextReview';
import ResultsDashboard from './pages/ResultsDashboard';
import ScanHistory from './pages/ScanHistory';

function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-center">
      <div>
        <div className="text-6xl mb-4">🥦</div>
        <h2 className="text-3xl font-black font-display text-white mb-2">Page not found</h2>
        <p className="text-slate-500 mb-6 font-body">This page doesn't exist yet.</p>
        <a href="/" className="btn-primary inline-flex">Go Home</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/scan" element={<ScanProduct />} />
            <Route path="/review" element={<OCRTextReview />} />
            <Route path="/results" element={<ResultsDashboard />} />
            <Route path="/history" element={<ScanHistory />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 py-6 text-center">
          <p className="text-slate-600 text-sm font-body">
            Nutryxa — Know What You Eat · Built with React, Node.js & Tesseract OCR
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
