import { useState } from 'react';
import { Compass, ScrollText } from 'lucide-react';
import Portfolio3DShowcase from './components/Portfolio3DShowcase';

export default function App() {
  const [mode, setMode] = useState('story'); // 'story' (untouched Scroll Mode) | 'explore' (Full 3D Showcase)

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#07070b] text-slate-100">
      {/* Scroll Mode: Kept 100% untouched from your Desktop portfolio */}
      {mode === 'story' && (
        <iframe
          src="/scroll-portfolio.html"
          title="Preethesh P Nayak — Scroll Portfolio"
          className="fixed inset-0 z-30 h-full w-full border-0 bg-[#040711]"
        />
      )}

      {/* Mode Switcher Pill */}
      <div className="holo-panel fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-xl p-1">
        <button
          type="button"
          onClick={() => setMode('story')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            mode === 'story'
              ? 'bg-purple-500 text-white shadow-md shadow-purple-500/30'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5" />
          Scroll Mode
        </button>
        <button
          type="button"
          onClick={() => setMode('explore')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            mode === 'explore'
              ? 'bg-[#ff6a4d] text-slate-950 shadow-md shadow-[#ff6a4d]/30'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          3D Corridor
        </button>
      </div>

      {/* 3D Corridor Mode: Full-3D Animated Portfolio Showcase */}
      {mode === 'explore' && <Portfolio3DShowcase />}
    </div>
  );
}
