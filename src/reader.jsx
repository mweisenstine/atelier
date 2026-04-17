/* global React, Icon */
// Article reader with highlight-to-ask-AI, annotations, audio bar.

const { useState: useS_R, useEffect: useE_R, useRef: useRef_R, useMemo: useMemo_R } = React;

function renderSection(section, idx, onHighlight) {
  const k = section.kind;
  if (k === 'lede') return <p key={idx} className="lede">{section.body}</p>;
  if (k === 'p') return <p key={idx}>{section.body}</p>;
  if (k === 'h2') return <h2 key={idx} id={`h-${idx}`}>{section.body}</h2>;
  if (k === 'h3') return <h3 key={idx}>{section.body}</h3>;
  if (k === 'pull') return <blockquote key={idx} className="pull-quote">{section.body}</blockquote>;
  if (k === 'callout') return (
    <div key={idx} className="callout">
      <div className="callout-title">{section.title}</div>
      <p className="callout-body">{section.body}</p>
    </div>
  );
  if (k === 'numbered') return (
    <ol key={idx} className="numbered">
      {section.items.map((it, i) => <li key={i}>{it}</li>)}
    </ol>
  );
  return null;
}

function Reader({ articleId, goBack, onAskAI, tweaks, progress, setProgress, onSaveJournal }) {
  const article = window.ARTICLES.find((a) => a.id === articleId);
  const bodyRef = useRef_R(null);
  const [popover, setPopover] = useS_R(null);
  const [activeSection, setActiveSection] = useS_R(0);
  const [reflection, setReflection] = useS_R('');
  const [audioPlaying, setAudioPlaying] = useS_R(false);
  const [audioPos, setAudioPos] = useS_R(0.38);

  // handle selection
  useE_R(() => {
    const onUp = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) { setPopover(null); return; }
      const text = sel.toString().trim();
      if (text.length < 8) { setPopover(null); return; }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const parent = bodyRef.current;
      if (!parent) return;
      const pRect = parent.getBoundingClientRect();
      setPopover({
        text,
        top: rect.top - pRect.top - 44,
        left: rect.left - pRect.left + rect.width / 2,
      });
    };
    document.addEventListener('mouseup', onUp);
    document.addEventListener('touchend', onUp);
    return () => {
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchend', onUp);
    };
  }, []);

  // track scroll for TOC
  useE_R(() => {
    const el = bodyRef.current;
    if (!el) return;
    const onScroll = () => {
      const headings = [...el.querySelectorAll('h2')];
      let a = 0;
      headings.forEach((h, i) => {
        if (h.getBoundingClientRect().top < 120) a = i;
      });
      setActiveSection(a);
      // update progress
      const scrollEl = document.querySelector('.app-main');
      if (scrollEl) {
        const p = Math.min(1, Math.max(0, scrollEl.scrollTop / (scrollEl.scrollHeight - scrollEl.clientHeight)));
        if (Math.abs((progress[articleId] || 0) - p) > 0.03) {
          setProgress({ ...progress, [articleId]: p });
        }
      }
    };
    const scrollEl = document.querySelector('.app-main');
    scrollEl?.addEventListener('scroll', onScroll);
    return () => scrollEl?.removeEventListener('scroll', onScroll);
  }, [articleId, progress]);

  const tocHeadings = useMemo_R(() => {
    return article.sections.map((s, i) => ({ kind: s.kind, body: s.body, idx: i })).filter(s => s.kind === 'h2');
  }, [article]);

  const reflectionPrompt = {
    'both-and': 'Name one tension in your own leadership this month. What would change if you held it as a paradox instead of a problem?',
    'genai': 'Where is your organization treating AI as an invention when it should be treating it as an innovation challenge?',
    'kodak': 'If you had been on Kodak\'s executive team in 1995, what question would have forced a different conversation?',
    'execution': 'Which myth do you most often fall into — and what would your week look like if you released it?',
  }[article.id] || '';

  return (
    <div className="reader-layout">
      <div className="reader-col" ref={bodyRef} style={{ position: 'relative' }}>
        <div className="reader-hdr-meta">{article.module} · {article.tag}</div>
        <h1 className="reader-hdr-title">{article.title.includes('"') ? (
          <>{article.title.split('"')[0]}<em>"{article.title.split('"')[1]}"</em>{article.title.split('"')[2]}</>
        ) : article.title}</h1>
        <p className="reader-hdr-sub">{article.subtitle}</p>

        <div className="reader-hdr-byline">
          <div className="field">Authors<strong>{article.authors}</strong></div>
          <div className="field">Source<strong>{article.source}</strong></div>
          <div className="field">Published<strong>{article.date}</strong></div>
          <div className="field">Time<strong>{article.readingTime}</strong></div>
        </div>

        <div className="audio-bar">
          <button className="audio-play" onClick={() => setAudioPlaying(!audioPlaying)}>
            <Icon name={audioPlaying ? 'pause' : 'play'} size={14} />
          </button>
          <div className="audio-info">
            <div className="audio-label">Listen</div>
            <div className="audio-title">Narrated by Ollie · {article.readingTime}</div>
          </div>
          <div className="audio-track" onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setAudioPos((e.clientX - r.left) / r.width);
          }}>
            <div className="audio-track-fill" style={{ width: `${audioPos * 100}%` }} />
            <div className="audio-track-thumb" style={{ left: `${audioPos * 100}%` }} />
          </div>
          <div className="audio-time">
            {Math.floor(audioPos * 18)}:{String(Math.floor((audioPos * 18 * 60) % 60)).padStart(2, '0')} / {article.readingTime.replace(' min', ':00')}
          </div>
        </div>

        {article.epigraph && (
          <div className="reader-epigraph">{article.epigraph}</div>
        )}

        <div className="reader-body" style={{ fontSize: tweaks.size === 'cozy' ? 16.5 : tweaks.size === 'spacious' ? 19.5 : 18 }}>
          {article.sections.map((s, i) => renderSection(s, i))}
        </div>

        {popover && (
          <div className="ask-pop" style={{ top: popover.top, left: popover.left, transform: 'translateX(-50%)' }}>
            <button onClick={() => { onAskAI(popover.text, article.id); setPopover(null); window.getSelection()?.removeAllRanges(); }}>
              <span className="ai-dot" /> Ask Ollie
            </button>
            <span className="divider" />
            <button title="Highlight"><Icon name="highlighter" size={12} /></button>
            <button title="Note"><Icon name="note" size={12} /></button>
            <button title="Save"><Icon name="bookmark" size={12} /></button>
          </div>
        )}

        {/* REFLECTION */}
        <div className="reader-foot">
          <div className="reader-foot-prompt-label">Ollie invites you to reflect</div>
          <div className="reader-foot-title">"{reflectionPrompt}"</div>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Write freely. No one will see this but you…"
          />
          <div className="reader-foot-actions">
            <div className="reader-foot-word-count">{reflection.trim() ? `${reflection.trim().split(/\s+/).length} words` : 'Draft'}</div>
            <button className="btn btn-ghost btn-sm">Ask Ollie to respond</button>
            <button className="btn btn-sm" disabled={!reflection.trim()} onClick={() => {
              onSaveJournal({ articleId: article.id, prompt: reflectionPrompt, body: reflection, date: new Date().toISOString() });
              setReflection('');
            }}>
              Save to journal
            </button>
          </div>
        </div>
      </div>

      <aside className="rail">
        <div className="rail-block">
          <div className="rail-label">Key ideas</div>
          <ul className="rail-ideas">
            {article.keyIdeas.map((k, i) => <li key={i}>{k}</li>)}
          </ul>
        </div>

        <div className="rail-block">
          <div className="rail-label">In this essay</div>
          <div className="rail-toc">
            {tocHeadings.map((h, i) => (
              <button key={i} className={`rail-toc-item ${activeSection === i ? 'active' : ''}`}
                onClick={() => {
                  const el = bodyRef.current.querySelector(`#h-${h.idx}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, marginRight: 8 }}>{String(i + 1).padStart(2, '0')}</span>
                {h.body}
              </button>
            ))}
          </div>
        </div>

        <div className="rail-ai">
          <div className="rail-ai-label">Ollie · AI Mentor</div>
          <div className="rail-ai-title">Care to discuss this essay?</div>
          <div className="rail-ai-prompts">
            <button className="rail-ai-prompt" onClick={() => onAskAI(`How does this apply to leading a ${article.tag.toLowerCase()} transformation?`, article.id)}>
              How does this apply to my work?
            </button>
            <button className="rail-ai-prompt" onClick={() => onAskAI(`What's the strongest counter-argument to this essay?`, article.id)}>
              Give me the counter-argument.
            </button>
            <button className="rail-ai-prompt" onClick={() => onAskAI(`Quiz me on the key ideas from "${article.title}".`, article.id)}>
              Quiz me on this.
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

window.Reader = Reader;
