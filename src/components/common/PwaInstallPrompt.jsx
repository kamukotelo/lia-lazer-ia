import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';

export default function PwaInstallPrompt() {
  const { isInstallable, promptInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(false);

  if (!isInstallable || dismissed) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 max-w-md mx-auto z-50 bg-slate-900/95 backdrop-blur-xl border border-brand-500/30 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-500/30">
          <Download size={20} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-100">Instalar LIA Lazer IA</h4>
          <p className="text-xs text-slate-400">Acesso instantâneo e offline no ecrã principal</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={promptInstall}
          className="bg-brand-500 hover:bg-brand-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold active:scale-95 transition-all shadow-sm"
        >
          Instalar
        </button>
        <button 
          onClick={() => setDismissed(true)} 
          className="p-1.5 text-slate-400 hover:text-white rounded-lg"
          title="Fechar"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
