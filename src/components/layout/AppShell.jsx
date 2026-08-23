import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Home, Grid, Heart, Briefcase } from 'lucide-react';
import { useLia } from '../../context/LiaContext';
import OfflineBanner from '../common/OfflineBanner';
import PwaInstallPrompt from '../common/PwaInstallPrompt';
import ReservationModal from '../lia/ReservationModal';

export default function AppShell() {
  const { lang, setLang, currency, setCurrency, toastMessage, t } = useLia();

  const tabs = [
    { to: '/',          label: t.tabHome,     icon: Home },
    { to: '/explorar',  label: t.tabExplore,  icon: Grid },
    { to: '/guardados', label: t.tabSaved,    icon: Heart },
    { to: '/parceiros', label: t.tabPartners, icon: Briefcase },
  ];

  return (
    <div className="app-shell">
      <OfflineBanner />

      {/* ── Header ─────────────────────────────────────── */}
      <header className="app-header">
        <div className="flex items-center justify-between px-4 h-14 gap-3">

          {/* Brand */}
          <NavLink to="/" className="flex items-center gap-2 no-underline shrink-0">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-base font-black text-white shrink-0"
              style={{ background: 'var(--brand)', boxShadow: '0 2px 8px rgba(255,90,31,0.30)' }}
            >
              🌴
            </div>
            <span className="font-display font-black text-base tracking-tight" style={{ color: 'var(--text)', letterSpacing: '-0.03em' }}>
              LIA
            </span>
          </NavLink>

          {/* Pills */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Currency */}
            <div
              className="flex items-center p-0.5 rounded-xl gap-0.5"
              style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}
            >
              {['AOA', 'USD', 'EUR'].map(c => (
                <button
                  key={c}
                  onClick={() => setCurrency(c)}
                  className="px-2 py-1 rounded-[10px] text-[11px] font-bold transition-all duration-150"
                  style={currency === c
                    ? { background: 'var(--white)', color: 'var(--brand)', boxShadow: 'var(--shadow-sm)' }
                    : { color: 'var(--muted)' }
                  }
                >
                  {c === 'AOA' ? 'Kz' : c === 'USD' ? '$' : '€'}
                </button>
              ))}
            </div>

            {/* Language */}
            <div
              className="flex items-center p-0.5 rounded-xl gap-0.5"
              style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}
            >
              {['pt', 'en', 'fr'].map(l => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className="px-2 py-1 rounded-[10px] text-[11px] font-bold uppercase transition-all duration-150"
                  style={lang === l
                    ? { background: 'var(--white)', color: 'var(--brand)', boxShadow: 'var(--shadow-sm)' }
                    : { color: 'var(--muted)' }
                  }
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── Page Content ────────────────────────────────── */}
      <main className="app-content">
        <Outlet />
      </main>

      {/* ── Bottom Tab Bar ──────────────────────────────── */}
      <nav className="app-tab-bar">
        <div className="flex items-center safe-bottom h-16 px-2">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 no-underline"
            >
              {({ isActive }) => (
                <>
                  <div
                    className="flex items-center justify-center w-10 h-8 rounded-2xl transition-all duration-200"
                    style={isActive
                      ? { background: 'rgba(255,90,31,0.10)' }
                      : {}
                    }
                  >
                    <Icon
                      size={20}
                      strokeWidth={isActive ? 2.5 : 1.8}
                      style={{ color: isActive ? 'var(--brand)' : 'var(--muted)' }}
                    />
                  </div>
                  <span
                    className="text-[10px] font-bold transition-colors"
                    style={{ color: isActive ? 'var(--brand)' : 'var(--muted)' }}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Modals & Prompts */}
      <PwaInstallPrompt />
      <ReservationModal />

      {/* Toast */}
      {toastMessage && (
        <div
          className="fixed z-[9999] flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold anim-enter"
          style={{
            top: 72, left: '50%', transform: 'translateX(-50%)',
            background: 'var(--text)', color: 'var(--white)',
            boxShadow: 'var(--shadow-lg)',
            whiteSpace: 'nowrap'
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
