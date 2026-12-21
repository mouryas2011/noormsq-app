import React, { useMemo, useState } from 'react';
import { Globe, ExternalLink, ShieldCheck } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { BottomBannerAd } from '../components/BottomBannerAd';
import { useApp } from '../context/AppContext';

interface UsefulLinksProps {
  onBack: () => void;
}

export const UsefulLinks: React.FC<UsefulLinksProps> = ({ onBack }) => {
  const { state, toggleTheme, openExternalLink } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const enabledLinks = useMemo(
    () => state.usefulLinks.filter((l) => l.enabled !== false),
    [state.usefulLinks]
  );

  const categories = useMemo(() => {
    const set = new Set(enabledLinks.map((l) => l.category));
    return ['All', ...Array.from(set)];
  }, [enabledLinks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enabledLinks.filter((l) => {
      const catOk = category === 'All' || l.category === category;
      const qOk = !q || l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [enabledLinks, category, query]);

  return (
    <div className="app-shell">
      <ScreenHeader
        title="All-India Portal Directory"
        subtitle="External official links with safety notice"
        theme={state.theme}
        onBack={onBack}
        onToggleTheme={toggleTheme}
      />

      <div className="screen-body">
        <div className="card card-gold row" style={{ gap: 10 }}>
          <ShieldCheck size={24} color="#C89B3C" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
            {state.settings.disclaimer.nonAffiliationText}
          </div>
        </div>

        <input
          className="input"
          placeholder="Search All-India Portal (e-Shram, PAN, Aadhaar, Ration…)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="tabs">
          {categories.map((c) => (
            <button key={c} className={`tab-btn ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>

        <div className="stack">
          {filtered.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => openExternalLink({ url: link.url, label: link.title, kind: 'portal' })}
              className="card row-between"
              style={{ width: '100%', textAlign: 'left', cursor: 'pointer', color: 'var(--text)' }}
            >
              <div className="row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
                <div className="nav-card-icon"><Globe size={20} /></div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.92rem' }}>{link.title}</strong>
                    {link.badge && <span className="badge badge-gold">{link.badge}</span>}
                  </div>
                  <div className="muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>{link.description}</div>
                  <div className="muted" style={{ fontSize: '0.69rem', color: 'var(--forest)', wordBreak: 'break-all' }}>
                    {link.url}
                  </div>
                </div>
              </div>
              <ExternalLink size={18} color="#2B664C" style={{ flexShrink: 0 }} />
            </button>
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
