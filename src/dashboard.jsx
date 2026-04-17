/* global React, Icon, RuleDecor */
// Dashboard view — the hero screen.

const { useState: useS_D, useEffect: useE_D } = React;

function Dashboard({ goToArticle, goToTutor, goToJournal, goToFlashcards, progress, setProgress }) {
  const articles = window.ARTICLES;
  const current = articles[0]; // Both/And as the "now reading"
  const currentProgress = progress[current.id] || 0.62;

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="dash">
      {/* HERO */}
      <div className="dash-hero">
        <div>
          <div className="dash-greeting">{greeting}</div>
          <h1 className="dash-headline">
            A <em>paradox</em> is not a puzzle —<br />
            it is a <em>practice.</em>
          </h1>
          <p className="dash-sub">
            Ten quiet minutes today. Pick up where you left off, or let Ollie — your AI mentor — open the next question for you.
          </p>
        </div>

      </div>

      {/* CONTINUE READING — main hero card */}
      <div className="continue">
        <div className="continue-body">
          <div className="continue-meta">Continue reading · Module I</div>
          <h2 className="continue-title">
            <em>"Both/And"</em><br />Leadership
          </h2>
          <p className="continue-sub">Don't worry so much about being consistent.</p>
          <p className="continue-authors">
            <strong>Wendy K. Smith, Marianne W. Lewis & Michael L. Tushman</strong><br />
            Harvard Business Review · 18 min
          </p>
          <div className="continue-actions">
            <button className="btn" onClick={() => goToArticle(current.id)}>
              Resume reading <Icon name="arrow-right" />
            </button>
            <button className="btn btn-ghost" onClick={() => goToArticle(current.id, 'audio')}>
              <Icon name="play" size={14} /> Listen
            </button>
          </div>
        </div>
        <div className="continue-aside">
          <div className="continue-quote">
            At the top, consistency is a vice. Executives must appreciate multiple, often conflicting, truths.
          </div>
          <div className="continue-quote-attr">
            From the article · <em>§ The Paradoxical Mindset</em>
          </div>
        </div>
      </div>

      {/* TODAY'S PRACTICE */}
      <RuleDecor label={`${today}'s practice`} glyph="❦" />
      <div className="daily">
        <div className="daily-card primary" onClick={() => goToTutor()}>
          <div className="daily-kicker">Ollie · AI Mentor</div>
          <div className="daily-title">
            Today's <em>opening question</em>
          </div>
          <p className="daily-sub">
            Think of a tension in your organization — one you've been trying to resolve. Could it be a paradox instead?
          </p>
          <div className="daily-foot">
            <span>A guided 10-minute session</span>
            <span>→</span>
          </div>
        </div>

        <div className="daily-card" onClick={() => goToFlashcards()}>
          <div className="daily-kicker">Flashcards</div>
          <div className="daily-title">Review: <em>Three paradoxes</em></div>
          <p className="daily-sub">Innovation · Globalization · Obligation</p>
          <div className="daily-foot">
            <span>8 cards · 3 min</span>
            <span>→</span>
          </div>
        </div>

        <div className="daily-card" onClick={() => goToJournal()}>
          <div className="daily-kicker">Journal</div>
          <div className="daily-title">Your <em>Thursday</em> reflection</div>
          <p className="daily-sub">Pick up yesterday's entry on the Kapoor framework.</p>
          <div className="daily-foot">
            <span>2 entries this week</span>
            <span>→</span>
          </div>
        </div>
      </div>

      {/* COURSE LIBRARY */}
      <RuleDecor label="The curriculum" glyph="§" />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10.5, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'var(--ink-mute)', fontWeight: 600 }}>
            Four Essays · One Case
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.1, marginTop: 8, fontStyle: 'italic' }}>
            Strategic leadership, in four movements.
          </div>
        </div>
        <button className="btn btn-ghost btn-sm">View all</button>
      </div>

      <div className="article-grid">
        {articles.map((a) => {
          const p = progress[a.id] || 0;
          return (
            <div key={a.id} className="article-card" onClick={() => goToArticle(a.id)}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <div className="article-num">{a.number}</div>
                <div>
                  <div className="article-tag">{a.tag} · {a.source}</div>
                </div>
              </div>
              <h3 className="article-title">{a.title}</h3>
              <p className="article-sub">{a.subtitle}</p>
              <div className="article-card-foot">
                <span>{a.readingTime}</span>
                <span className="article-card-arrow">→</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* FEATURED COLLECTIONS */}
      <RuleDecor label="Collections" glyph="✦" />
      <div className="feat-row">
        <div className="feat-card" onClick={() => goToTutor('genai')}>
          <div className="kicker">Ecosystem</div>
          <div className="title">Leading through the <em>AI shift</em></div>
          <div className="sub">
            Kapoor's three faces meet Kodak's cautionary tale. A pairing of framework and case for your quiet hour.
          </div>
          <div className="count">2 articles · 47 min</div>
        </div>
        <div className="feat-card" onClick={() => goToJournal()}>
          <div className="kicker">Women in Strategy</div>
          <div className="title">The <em>paradox</em> of authority</div>
          <div className="sub">
            Consistency is expected of female leaders more than male. This week's mentor prompts sit with that tension.
          </div>
          <div className="count">4 prompts · 20 min</div>
        </div>
        <div className="feat-card" onClick={() => goToArticle('execution')}>
          <div className="kicker">Execution Lab</div>
          <div className="title">From <em>alignment</em> to coordination</div>
          <div className="sub">
            A toolkit to audit how execution actually moves sideways across your organization.
          </div>
          <div className="count">1 essay · 4 exercises</div>
        </div>
      </div>
    </div>
  );
}

window.Dashboard = Dashboard;
