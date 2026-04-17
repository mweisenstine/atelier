/* global React */
// Shared helpers, hooks, and primitive components for Atelier.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ---------- localStorage hook ----------
function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw);
    } catch (e) {}
    return initial;
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  }, [key, v]);
  return [v, setV];
}

// ---------- icons (minimal, editorial) ----------
const Icon = ({ name, size = 16 }) => {
  const s = { width: size, height: size, strokeWidth: 1.4, fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'search': return <svg viewBox="0 0 24 24" {...s}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case 'bookmark': return <svg viewBox="0 0 24 24" {...s}><path d="M6 3v18l6-4 6 4V3z"/></svg>;
    case 'settings': return <svg viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
    case 'play': return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>;
    case 'pause': return <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>;
    case 'arrow-right': return <svg viewBox="0 0 24 24" {...s}><path d="M5 12h14m-5-5 5 5-5 5"/></svg>;
    case 'arrow-left': return <svg viewBox="0 0 24 24" {...s}><path d="M19 12H5m5 5-5-5 5-5"/></svg>;
    case 'sparkles': return <svg viewBox="0 0 24 24" {...s}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>;
    case 'close': return <svg viewBox="0 0 24 24" {...s}><path d="M18 6 6 18M6 6l12 12"/></svg>;
    case 'highlighter': return <svg viewBox="0 0 24 24" {...s}><path d="m9 11 4 4L22 6l-4-4zM5 19l-2 2h5l2-2M5 19l4-4"/></svg>;
    case 'note': return <svg viewBox="0 0 24 24" {...s}><path d="M4 4h16v13l-4 4H4z"/><path d="M20 17h-4v4"/></svg>;
    case 'check': return <svg viewBox="0 0 24 24" {...s}><path d="m5 12 5 5L20 7"/></svg>;
    case 'lock': return <svg viewBox="0 0 24 24" {...s}><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>;
    case 'book': return <svg viewBox="0 0 24 24" {...s}><path d="M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/></svg>;
    case 'menu': return <svg viewBox="0 0 24 24" {...s}><path d="M4 6h16M4 12h16M4 18h16"/></svg>;
    default: return null;
  }
};

// ---------- top bar ----------
function TopBar({ crumbs, onMenu }) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <div className="topbar">
      <button className="icon-btn mobile-menu-btn" onClick={onMenu} aria-label="Menu">
        <Icon name="menu" />
      </button>
      <div className="topbar-crumb">
        {crumbs.map((c, i) => (
          <span key={i}>
            {i > 0 && <span className="sep">·</span>}
            <span className={i === crumbs.length - 1 ? 'cur' : ''}>{c}</span>
          </span>
        ))}
      </div>
      <div className="topbar-right">
        <span className="topbar-date">{today}</span>
        <button className="icon-btn" aria-label="Search"><Icon name="search" /></button>
        <button className="icon-btn" aria-label="Bookmarks"><Icon name="bookmark" /></button>
      </div>
    </div>
  );
}

// ---------- sidebar ----------
function Sidebar({ view, setView, total, mobileOpen, onClose }) {
  const navItems = [
    { id: 'dash', label: 'Today', marker: 'A.' },
    { id: 'library', label: 'Library', marker: 'B.', count: total },
    { id: 'tutor', label: 'AI Tutor', marker: 'C.' },
    { id: 'journal', label: 'Journal', marker: 'D.' },
    { id: 'flashcards', label: 'Flashcards', marker: 'E.' },
    { id: 'bookmarks', label: 'Bookmarks', marker: 'F.' },
  ];

  const handleNavClick = (id) => {
    setView(id);
    if (onClose) onClose();
  };

  return (
    <>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sb-mark">
        <div className="sb-mark-row">
          <span className="glyph">A</span>
          <span className="word">Atelier</span>
        </div>
        <span className="sub">A studio for strategic leadership</span>
      </div>

      <div className="sb-section">
        <div className="sb-section-label">Navigation</div>
        {navItems.map((n) => (
          <button
            key={n.id}
            className={`sb-link ${view === n.id ? 'active' : ''}`}
            onClick={() => handleNavClick(n.id)}
          >
            <span className="marker">{n.marker}</span>
            <span>{n.label}</span>
            {n.count != null && <span className="count">{String(n.count).padStart(2, '0')}</span>}
          </button>
        ))}
      </div>

    </aside>
    </>
  );
}

// ---------- tweaks panel ----------
const PALETTES = [
  { id: 'soft-luxe', name: 'Soft Luxe', swatches: ['#F6EDE3', '#F2DCD7', '#B8925F', '#2B2320'] },
  { id: 'editorial', name: 'Editorial', swatches: ['#F5EFE5', '#E8D5CE', '#5C2B42', '#1F1A17'] },
  { id: 'gallery', name: 'Gallery', swatches: ['#F1E9D7', '#E0C9B8', '#A68A3E', '#14120F'] },
];

function TweaksPanel({ tweaks, setTweaks, onClose }) {
  return (
    <div className="tweaks">
      <div className="tweaks-hdr">
        Tweaks
        <button className="tweaks-close-x" onClick={onClose} aria-label="Close tweaks">×</button>
      </div>

      <div className="tweak-row">
        <div className="tweak-label">Palette</div>
        <div className="tweak-palette-grid">
          {PALETTES.map((p) => (
            <div
              key={p.id}
              className={`tweak-palette ${tweaks.theme === p.id ? 'active' : ''}`}
              onClick={() => setTweaks({ ...tweaks, theme: p.id })}
            >
              <div className="tweak-palette-swatches">
                {p.swatches.map((c, i) => <div key={i} className="tweak-palette-sw" style={{ background: c }} />)}
              </div>
              <div className="tweak-palette-name">{p.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="tweak-row">
        <div className="tweak-label">Type size</div>
        <div className="tweak-opts">
          {['cozy', 'regular', 'spacious'].map((s) => (
            <button
              key={s}
              className={`tweak-opt ${tweaks.size === s ? 'active' : ''}`}
              onClick={() => setTweaks({ ...tweaks, size: s })}
            >{s}</button>
          ))}
        </div>
      </div>

      <div className="tweak-row">
        <div className="tweak-label">AI presence</div>
        <div className="tweak-opts">
          {['subtle', 'woven', 'central'].map((s) => (
            <button
              key={s}
              className={`tweak-opt ${tweaks.ai === s ? 'active' : ''}`}
              onClick={() => setTweaks({ ...tweaks, ai: s })}
            >{s}</button>
          ))}
        </div>
      </div>

      <div className="tweak-row">
        <div className="tweak-label">Voice</div>
        <div className="tweak-opts">
          {['mentor', 'scholar', 'exec'].map((s) => (
            <button
              key={s}
              className={`tweak-opt ${tweaks.voice === s ? 'active' : ''}`}
              onClick={() => setTweaks({ ...tweaks, voice: s })}
            >{s}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- decorative rule ----------
function RuleDecor({ label, glyph = '§' }) {
  return (
    <div className="rule-decor">
      {label && <span className="side">{label}</span>}
      <div className="line" />
      <span className="glyph">{glyph}</span>
      <div className="line" />
    </div>
  );
}

Object.assign(window, { useStored, Icon, TopBar, Sidebar, TweaksPanel, RuleDecor, PALETTES });
