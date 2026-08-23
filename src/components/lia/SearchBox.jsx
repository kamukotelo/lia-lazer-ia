import React, { useState, useEffect } from 'react';
import { Search, Mic, ArrowRight } from 'lucide-react';
import { useLia } from '../../context/LiaContext';

export default function SearchBox({ onSearch, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const { lang, t, showToast } = useLia();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(query);
  };

  const handleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { 
      showToast('Navegador sem suporte a voz no momento.'); 
      return; 
    }
    const r = new SR();
    r.lang = lang === 'en' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'pt-PT';
    r.interimResults = false;
    showToast(t.voiceListening || 'A ouvir o seu pedido...');
    r.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      setQuery(text);
      if (onSearch) onSearch(text);
    };
    r.start();
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div 
        className="flex items-center gap-2 px-3.5 py-2 rounded-2xl transition-all duration-200"
        style={{
          background: 'var(--white)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
          border: '1px solid rgba(255,255,255,0.8)'
        }}
      >
        <Search size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder || "Ex: Resort em Benguela até 150 mil..."}
          className="flex-1 bg-transparent border-none outline-none text-sm font-medium"
          style={{ color: 'var(--text)' }}
        />

        <button
          type="button"
          onClick={handleVoice}
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform active:scale-90"
          style={{
            background: 'var(--bg-2)',
            color: 'var(--text-2)'
          }}
          title="Pesquisar por voz"
        >
          <Mic size={15} />
        </button>

        <button
          type="submit"
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white font-bold transition-transform active:scale-95"
          style={{
            background: 'var(--brand)',
            boxShadow: '0 2px 8px rgba(255,90,31,0.3)'
          }}
        >
          <ArrowRight size={16} />
        </button>
      </div>
    </form>
  );
}
