/* global React, Icon, RuleDecor */
// Journal + Flashcards + Library views

const { useState: useS_V, useMemo: useMemo_V } = React;

// ===================== LIBRARY =====================
function Library({ goToArticle, progress }) {
  const articles = window.ARTICLES;
  const modules = window.MODULES;

  return (
    <div>
      <div style={{ marginBottom: 36 }}>
        <div className="kicker">The curriculum</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 60, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.02, margin: '12px 0 8px' }}>
          Four texts,<br /><em>one method.</em>
        </h1>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 18, lineHeight: 1.55, color: 'var(--ink-soft)', maxWidth: '58ch', fontStyle: 'italic' }}>
          Read them in order, or follow your own thread. Each essay is paired with a dialogue, a reflection, and a set of cards for later.
        </p>
      </div>

      <RuleDecor label="By module" glyph="§" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {modules.map((m) => {
          const art = articles.find(a => a.id === m.articles[0]);
          const p = progress[art?.id] || 0;
          const locked = m.status === 'locked';
          return (
            <div
              key={m.id}
              className="lib-row"
              onClick={() => !locked && goToArticle(art.id)}
              style={{
                display: 'grid',
                gridTemplateColumns: '88px 1fr 200px 140px',
                alignItems: 'center',
                gap: 28,
                padding: '28px 32px',
                background: locked ? 'transparent' : 'var(--card)',
                border: '1px solid var(--rule)',
                borderRadius: 'var(--radius)',
                cursor: locked ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                opacity: locked ? 0.62 : 1,
              }}
              onMouseEnter={(e) => !locked && (e.currentTarget.style.background = 'var(--blush-wash)', e.currentTarget.style.borderColor = 'var(--accent)')}
              onMouseLeave={(e) => !locked && (e.currentTarget.style.background = 'var(--card)', e.currentTarget.style.borderColor = 'var(--rule)')}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 72, fontStyle: 'italic', fontWeight: 500, color: 'var(--accent-deep)', lineHeight: 1 }}>
                {m.number}
              </div>
              <div>
                <div className="kicker" style={{ marginBottom: 6 }}>{m.subtitle}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.15, marginBottom: 4 }}>
                  {m.title}
                </div>
                {art && (
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 14, fontStyle: 'italic', color: 'var(--ink-mute)' }}>
                    "{art.title.replace(/["']/g, '')}" — {art.authors}
                  </div>
                )}
              </div>
              <div>
                {locked ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ink-mute)', fontFamily: 'var(--font-ui)', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                    <Icon name="lock" size={13} /> Unlocks after Module II
                  </div>
                ) : (
                  <div>
                    <div style={{ height: 2, background: 'var(--rule)', borderRadius: 1, overflow: 'hidden', marginBottom: 6 }}>
                      <div style={{ height: '100%', width: `${p * 100}%`, background: 'var(--accent)' }} />
                    </div>
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-mute)', fontWeight: 600 }}>
                      {p > 0 ? `${Math.round(p * 100)}% read` : 'Unopened'} · {art?.readingTime}
                    </div>
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 18, color: 'var(--accent-deep)' }}>
                {locked ? 'Locked' : (p > 0 ? 'Resume →' : 'Begin →')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===================== JOURNAL =====================
function Journal({ entries, setEntries }) {
  const articles = window.ARTICLES;
  const [filter, setFilter] = useS_V('all');
  const [expanded, setExpanded] = useS_V(null);

  const filtered = entries.filter(e => filter === 'all' || e.articleId === filter);

  return (
    <div>
      <div style={{ marginBottom: 36 }}>
        <div className="kicker">Your journal</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 60, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.02, margin: '12px 0 8px' }}>
          The <em>commonplace book.</em>
        </h1>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 18, lineHeight: 1.55, color: 'var(--ink-soft)', maxWidth: '58ch', fontStyle: 'italic' }}>
          A quiet place for what the readings surface in you. Only you see this — not Ollie, not your cohort.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <button className={`tweak-opt ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All entries · {entries.length}</button>
        {articles.map((a) => {
          const n = entries.filter(e => e.articleId === a.id).length;
          if (!n) return null;
          return (
            <button key={a.id} className={`tweak-opt ${filter === a.id ? 'active' : ''}`} onClick={() => setFilter(a.id)}>
              {a.tag} · {n}
            </button>
          );
        })}
      </div>

      <RuleDecor label={`${filtered.length} entries`} glyph="❦" />

      <div className="journal">
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1 / -1', padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 22, color: 'var(--ink-mute)' }}>
            No entries yet. Open an essay and reflect at its close.
          </div>
        )}
        {filtered.map((e) => {
          const art = articles.find(a => a.id === e.articleId);
          const isOpen = expanded === e.id;
          const d = new Date(e.date);
          const dateStr = d.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' });
          const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
          return (
            <div key={e.id} className="journal-entry" onClick={() => setExpanded(isOpen ? null : e.id)}>
              <div className="journal-date">{dateStr} · {timeStr}</div>
              <div className="journal-title">"{e.prompt}"</div>
              <p className="journal-body" style={isOpen ? {} : { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 4, overflow: 'hidden' }}>
                {e.body}
              </p>
              <div className="journal-tag">
                {art?.tag} · {art?.title.replace(/["']/g, '').slice(0, 38)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ===================== FLASHCARDS =====================
function Flashcards({ goBack }) {
  const cards = window.FLASHCARDS;
  const [idx, setIdx] = useS_V(0);
  const [flipped, setFlipped] = useS_V(false);
  const [known, setKnown] = useS_V(new Set());
  const [deck, setDeck] = useS_V('all');

  const filtered = useMemo_V(() => deck === 'all' ? cards : cards.filter(c => c.deck === deck), [deck]);
  const card = filtered[idx % filtered.length];
  const decks = ['all', ...new Set(cards.map(c => c.deck))];

  const next = () => { setFlipped(false); setIdx((idx + 1) % filtered.length); };
  const prev = () => { setFlipped(false); setIdx((idx - 1 + filtered.length) % filtered.length); };
  const mark = (ok) => {
    const s = new Set(known);
    if (ok) s.add(card.id); else s.delete(card.id);
    setKnown(s);
    next();
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div className="kicker">Flashcards</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 54, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.02, margin: '12px 0 4px' }}>
          <em>Spaced</em> recall.
        </h1>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontStyle: 'italic', color: 'var(--ink-soft)' }}>
          The frameworks you've met, returning at intervals — so they stay.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {decks.map((d) => (
          <button key={d} className={`tweak-opt ${deck === d ? 'active' : ''}`} onClick={() => { setDeck(d); setIdx(0); setFlipped(false); }}>
            {d === 'all' ? `All · ${cards.length}` : `${d} · ${cards.filter(c => c.deck === d).length}`}
          </button>
        ))}
      </div>

      <div className="fc-stage">
        <div
          className={`fc-card ${flipped ? 'flipped' : ''}`}
          onClick={() => setFlipped(!flipped)}
        >
          <div className="fc-card-label">{flipped ? 'Answer' : 'Prompt'} · {card.deck}</div>
          {!flipped ? (
            <div className="fc-card-front" dangerouslySetInnerHTML={{ __html: card.front }} />
          ) : (
            <div className="fc-card-back">{card.back}</div>
          )}
          <div className="fc-card-footer">
            {known.has(card.id) ? '✓ Known' : 'Tap to flip'}
          </div>
        </div>

        <div className="fc-nav">
          <button className="btn btn-ghost btn-sm" onClick={prev}>← Prev</button>
          <span className="fc-count">{idx + 1} <span style={{ fontStyle: 'normal', color: 'var(--ink-mute)', fontSize: 14 }}>/ {filtered.length}</span></span>
          <button className="btn btn-ghost btn-sm" onClick={next}>Next →</button>
        </div>

        {flipped && (
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => mark(false)}>Review again</button>
            <button className="btn btn-sm" onClick={() => mark(true)}>I know this</button>
          </div>
        )}

        <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10.5, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'var(--ink-mute)', marginTop: 20, fontWeight: 600 }}>
          Session · {known.size} known of {filtered.length}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Library, Journal, Flashcards });
