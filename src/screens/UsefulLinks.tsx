import React, { useMemo, useState } from 'react';
import { Globe, ExternalLink, ShieldCheck } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';

interface UsefulLinksProps {
  onBack: () => void;
}

export const UsefulLinks: React.FC<UsefulLinksProps> = ({ onBack }) => {
  const { state, toggleTheme } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set(state.usefulLinks.map((l) => l.category));
    return ['All', ...Array.from(set)];
  }, [state.usefulLinks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.usefulLinks.filter((l) => {
      const catOk = category === 'All' || l.category === category;
      const qOk = !q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [state.usefulLinks, category, query]);

  return (
    <div className="app-shell">
      <ScreenHeader
        title="Useful Portal Links"
        subtitle="Direct official website shortcuts (URL Hub)"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-gold row" style={{ gap: 10 }}>
          <ShieldCheck size={24} color="#C89B3C" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
            Links open directly in the official external website browser. <strong>Noormsq does not collect Aadhaar, PAN, government IDs, or OTPs.</strong>
          </div>
        </div>

        <input
          className="input"
          placeholder="Search portal (e.g. e-Shram, PAN, Aadhaar, Ration, Samagra)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="tabs">
          {categories.map((c) => (
            <button
              key={c}
              className={`tab-btn ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="stack">
          {filtered.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card row-between"
              style={{ textDecoration: 'none', color: 'var(--text)' }}
            >
              <div className="row" style={{ gap: 10, minWidth: 0 }}>
                <div className="nav-card-icon">
                  <Globe size={20} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.92rem' }}>{link.title}</strong>
                    {link.badge && <span className="badge badge-gold">{link.badge}</span>}
                  </div>
                  <div className="muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>{link.description}</div>
                  <div className="muted" style={{ fontSize: '0.68rem', color: 'var(--forest)' }}>{link.url}</div>
                </div>
              </div>
              <ExternalLink size={18} color="#2B664C" style={{ flexShrink: 0 }} />
            </a>
          ))}
          {filtered.length === 0 && (
            <div className="card empty-state">No portal links match your search.</div>
          )}
        </div>
      </div>

      <BottomBannerAd ads={state.settings.ads} unitKey="bannerUnitIdLinks" />
    </div>
  );
};
