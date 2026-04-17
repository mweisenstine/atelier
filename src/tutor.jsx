/* global React, Icon */
// AI Tutor — full-page chat with article-aware context.

const { useState: useS_T, useEffect: useE_T, useRef: useRef_T } = React;

const TUTOR_STARTERS = [
  { label: 'Apply', text: 'Help me apply the "both/and" framework to a real tension I\'m holding at work.' },
  { label: 'Stress-test', text: 'I don\'t buy Kapoor\'s emerging/enabling/embedding model. Defend it or let me push back.' },
  { label: 'Case', text: 'Walk me through the Kodak case like a classroom discussion — ask me questions before giving answers.' },
  { label: 'Myths', text: 'Of Sull\'s five execution myths, which one shows up most in my organization? Ask me questions to find out.' },
];

function Tutor({ selectedArticleId, setSelectedArticleId, messagesByArticle, setMessagesByArticle, prefill, setPrefill, tweaks }) {
  const articles = window.ARTICLES;
  const [input, setInput] = useS_T(prefill || '');
  const [busy, setBusy] = useS_T(false);
  const bodyRef = useRef_T(null);

  const article = articles.find(a => a.id === selectedArticleId) || articles[0];
  const msgs = messagesByArticle[article.id] || [];

  useE_T(() => {
    if (prefill) {
      setInput(prefill);
      setPrefill(null);
    }
  }, [prefill]);

  useE_T(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [msgs.length, busy]);

  const voiceLine = {
    mentor: 'You are Ollie, a warm, encouraging AI mentor steeped in the Wharton strategic leadership tradition. Ask reflective questions, draw connections, and close with a question the student can sit with. Brief paragraphs. Never use emoji.',
    scholar: 'You are Ollie, a literary-minded scholar. Write with precision. Quote the article when relevant. Offer counter-examples. No emoji.',
    exec: 'You are Ollie, a sharp executive coach. Be direct, concise, action-oriented. Use bullet points when useful. No emoji.',
  }[tweaks.voice || 'mentor'];

  async function send(q) {
    const question = (q ?? input).trim();
    if (!question || busy) return;
    setInput('');
    const nextMsgs = [...msgs, { role: 'user', body: question }];
    setMessagesByArticle({ ...messagesByArticle, [article.id]: nextMsgs });
    setBusy(true);

    const articleContext = `ARTICLE: "${article.title}" by ${article.authors}.\nSUMMARY: ${article.summary}\nKEY IDEAS: ${article.keyIdeas.join(' / ')}`;
    const convo = nextMsgs.slice(-6).map(m => `${m.role === 'user' ? 'Student' : 'Ollie'}: ${m.body}`).join('\n\n');

    const systemPrompt = `${voiceLine}\n\n${articleContext}\n\nGround your answer in the article. Keep responses 2-4 short paragraphs. End with one open question when appropriate.`;

    try {
      const reply = await window.claude.complete({
        messages: [{ role: 'user', content: `${systemPrompt}\n\nConversation so far:\n${convo}\n\nRespond to the student's last message as Ollie.` }],
      });
      setMessagesByArticle((prev) => ({
        ...prev,
        [article.id]: [...nextMsgs, { role: 'ai', body: reply.trim() }],
      }));
    } catch (e) {
      setMessagesByArticle((prev) => ({
        ...prev,
        [article.id]: [...nextMsgs, { role: 'ai', body: "I'm gathering my thoughts — try asking again in a moment. In the meantime: what prompted the question for you?" }],
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tutor">
      <aside className="tutor-side">
        <div className="tutor-side-label">Choose your text</div>
        {articles.map((a) => (
          <div
            key={a.id}
            className={`tutor-context-row ${a.id === article.id ? 'active' : ''}`}
            onClick={() => setSelectedArticleId(a.id)}
          >
            <div className="tutor-context-num">{a.number}</div>
            <div className="tutor-context-info">
              <div className="tutor-context-title">{a.title}</div>
              <div className="tutor-context-meta">{a.tag} · {a.readingTime}</div>
            </div>
            {a.id === article.id && <div className="tutor-context-check">✓</div>}
          </div>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid var(--rule)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="tutor-side-label">This conversation</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
            Ollie keeps a thread per essay. Your dialogue is private and saved locally.
          </div>
        </div>
      </aside>

      <div className="tutor-chat">
        <div className="tutor-chat-hdr">
          <div className="tutor-chat-avatar">I</div>
          <div style={{ flex: 1 }}>
            <div className="tutor-chat-name">Ollie</div>
            <div className="tutor-chat-status">Present · discussing {article.tag}</div>
          </div>
        </div>

        <div className="tutor-chat-body" ref={bodyRef}>
          <div className="tutor-chat-body-inner">
            {msgs.length === 0 ? (
              <>
                <div className="tutor-welcome">
                  <div className="tutor-welcome-kicker">Begin a conversation</div>
                  <div className="tutor-welcome-title">
                    Let's sit with <em>"{article.title.replace(/["']/g, '')}"</em>.
                  </div>
                  <p className="tutor-welcome-sub">
                    I won't lecture. I'll ask you questions, push back gently, and hand you the good quotes.
                  </p>
                </div>
                <div className="tutor-starter-grid">
                  {TUTOR_STARTERS.map((s, i) => (
                    <button key={i} className="tutor-starter" onClick={() => send(s.text)}>
                      <div className="tutor-starter-label">{s.label}</div>
                      <div className="tutor-starter-text">{s.text}</div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              msgs.map((m, i) => (
                <div key={i} className={`chat-msg ${m.role}`}>
                  <div className="chat-msg-role">{m.role === 'user' ? 'You' : 'Ollie'}</div>
                  <div className="chat-msg-body" style={{ whiteSpace: 'pre-wrap' }}>{m.body}</div>
                </div>
              ))
            )}
            {busy && (
              <div className="chat-msg ai">
                <div className="chat-msg-role">Ollie</div>
                <div className="chat-msg-body">
                  <div className="thinking"><span /><span /><span /></div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="tutor-chat-composer">
          <div className="tutor-chat-composer-inner">
            <input
              className="drawer-input"
              placeholder="Ask Ollie something about this essay…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              disabled={busy}
            />
            <button className="drawer-send" onClick={() => send()} disabled={!input.trim() || busy}>→</button>
          </div>
        </div>
      </div>
    </div>
  );
}

window.Tutor = Tutor;
