import React, { useState, useRef, useEffect } from 'react';
import { Send, X, Bot, Mic, MicOff } from 'lucide-react';
import { BUILDING_CONTEXT } from '../data';

const QUICK = [
  'CO₂ status?',
  'Lights off empty rooms',
  'Energy summary',
  'Cool Room 212 to 21°C',
  'All active alerts',
];

async function callClaude(messages) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: BUILDING_CONTEXT,
        messages,
      }),
    });
    const data = await res.json();
    return data.content?.[0]?.text || 'Unable to reach AI agent.';
  } catch {
    return 'Network error — AI agent unreachable.';
  }
}

export default function FloatingAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState([
    { role: 'assistant', text: 'Building systems nominal. CO₂ alert in Conf. Hall A — auto-ventilation active. How can I help?' }
  ]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [listening, setListening] = useState(false);
  const endRef = useRef(null);
  const historyRef = useRef([]);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  // Setup Web Speech API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput(transcript);
        setListening(false);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => { setVisible(true); inputRef.current?.focus(); }, 10);
  };
  const handleClose = () => {
    setVisible(false);
    setTimeout(() => setOpen(false), 280);
  };

  const send = async (text) => {
    const t = (text || input).trim();
    if (!t || loading) return;
    setInput('');
    setMsgs(prev => [...prev, { role: 'user', text: t }]);
    setLoading(true);
    historyRef.current = [...historyRef.current, { role: 'user', content: t }];
    const reply = await callClaude(historyRef.current);
    historyRef.current = [...historyRef.current, { role: 'assistant', content: reply }];
    setMsgs(prev => [...prev, { role: 'assistant', text: reply }]);
    setLoading(false);
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={handleOpen}
          style={{
            position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
            width: 58, height: 58, borderRadius: '50%', border: 'none', cursor: 'pointer',
            background: 'linear-gradient(135deg,#1a6fd4,#0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 0 3px rgba(26,111,212,.25), 0 8px 32px rgba(14,165,233,.45), 0 0 60px rgba(14,165,233,.2)',
            transition: 'transform .2s, box-shadow .2s',
            animation: 'fadeUp .4s both',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform='scale(1.1)'; e.currentTarget.style.boxShadow='0 0 0 5px rgba(26,111,212,.3), 0 12px 40px rgba(14,165,233,.6), 0 0 80px rgba(14,165,233,.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 0 0 3px rgba(26,111,212,.25), 0 8px 32px rgba(14,165,233,.45), 0 0 60px rgba(14,165,233,.2)'; }}
          title="Open BMS AI Assistant"
        >
          <Bot size={24} color="white"/>
          <span style={{
            position: 'absolute', top: -2, right: -2, width: 13, height: 13,
            borderRadius: '50%', background: '#22c55e',
            border: '2px solid #04122a',
            animation: 'pulse-dot 2s infinite',
          }}/>
        </button>
      )}

      {/* Modal overlay */}
      {open && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: visible ? 'rgba(2,12,27,.7)' : 'rgba(2,12,27,0)',
            transition: 'background .28s',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end',
            padding: 28,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div style={{
            width: 500,
            maxHeight: '88vh',
            background: '#061223',
            border: '1px solid rgba(26,111,212,.25)',
            borderRadius: 20,
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            transform: visible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.96)',
            opacity: visible ? 1 : 0,
            transition: 'transform .28s cubic-bezier(.22,1,.36,1), opacity .28s',
            /* Colored glow shadow */
            boxShadow: `
              0 40px 100px rgba(0,0,0,.7),
              0 0 0 1px rgba(26,111,212,.15),
              0 0 60px rgba(14,165,233,.12),
              0 0 120px rgba(26,111,212,.08)
            `,
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg,rgba(26,111,212,.3),rgba(14,165,233,.18))',
              borderBottom: '1px solid rgba(30,100,200,.2)',
              padding: '16px 18px',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'linear-gradient(135deg,#1a6fd4,#0ea5e9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                boxShadow: '0 0 20px rgba(14,165,233,.4)',
              }}>
                <Bot size={19} color="white"/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#93c5fd', fontFamily:"'Sora',sans-serif" }}>BMS AI Agent</div>
                <div style={{ fontSize: 11, color: '#3d6a99', display: 'flex', alignItems: 'center', gap: 5, fontFamily:"'Sora',sans-serif" }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation:'pulse-dot 2s infinite' }}/>
                  Active · monitoring all systems
                </div>
              </div>
              <button onClick={handleClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2d4a6a', display:'flex', padding:6, borderRadius:8, transition:'color .15s' }}
                onMouseEnter={e => e.currentTarget.style.color='#93c5fd'}
                onMouseLeave={e => e.currentTarget.style.color='#2d4a6a'}
              >
                <X size={18}/>
              </button>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '16px 16px 10px',
              display: 'flex', flexDirection: 'column', gap: 12,
              minHeight: 260, maxHeight: 440,
            }}>
              {msgs.map((m, i) => {
                const isBot = m.role === 'assistant';
                return (
                  <div key={i} style={{
                    maxWidth: '88%', alignSelf: isBot ? 'flex-start' : 'flex-end',
                    background: isBot ? 'rgba(26,111,212,.1)' : 'rgba(56,120,220,.18)',
                    border: `1px solid ${isBot ? 'rgba(26,111,212,.2)' : 'rgba(56,120,220,.28)'}`,
                    borderRadius: isBot ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                    padding: '10px 14px', fontSize: 13, color: isBot ? '#b8d4f0' : '#93c5fd',
                    lineHeight: 1.6, fontFamily:"'Sora',sans-serif",
                    animation: 'fadeUp .25s both',
                  }}>
                    {m.text}
                  </div>
                );
              })}
              {loading && (
                <div style={{
                  maxWidth: '88%', alignSelf: 'flex-start',
                  background: 'rgba(26,111,212,.07)', border: '1px solid rgba(26,111,212,.15)',
                  borderRadius: '4px 14px 14px 14px', padding: '10px 16px',
                  display: 'flex', gap: 6, alignItems: 'center',
                }}>
                  {[0,1,2].map(j => (
                    <span key={j} style={{ width:7, height:7, borderRadius:'50%', background:'#1a6fd4', display:'inline-block', animation:`pulse-dot 1.2s ${j*0.2}s infinite` }}/>
                  ))}
                </div>
              )}
              <div ref={endRef}/>
            </div>

            {/* Quick actions */}
            <div style={{ padding: '8px 14px', display: 'flex', gap: 6, flexWrap: 'wrap', borderTop: '1px solid rgba(30,100,200,.08)' }}>
              {QUICK.map(q => (
                <button key={q} onClick={() => send(q)} style={{
                  fontSize: 11, background: 'rgba(26,111,212,.07)', border: '1px solid rgba(26,111,212,.18)',
                  color: '#4a7aa8', borderRadius: 10, padding: '4px 11px', cursor: 'pointer',
                  fontFamily:"'Sora',sans-serif", whiteSpace: 'nowrap',
                  transition: 'background .15s, color .15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(26,111,212,.2)'; e.currentTarget.style.color='#93c5fd'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(26,111,212,.07)'; e.currentTarget.style.color='#4a7aa8'; }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input row */}
            <div style={{ padding: '12px 14px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Ask about any building system..."
                style={{
                  flex: 1, background: 'rgba(4,14,30,.8)', border: '1px solid rgba(26,111,212,.2)',
                  borderRadius: 12, padding: '10px 14px', fontSize: 13, color: '#b8d4f0',
                  fontFamily:"'Sora',sans-serif", outline: 'none', transition: 'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor='rgba(26,111,212,.5)'}
                onBlur={e => e.target.style.borderColor='rgba(26,111,212,.2)'}
              />
              {/* Voice button */}
              <button
                onClick={toggleVoice}
                title={listening ? 'Stop listening' : 'Voice input'}
                style={{
                  width: 42, height: 42, borderRadius: 11, border: listening ? '1px solid rgba(239,68,68,.4)' : '1px solid rgba(26,111,212,.25)',
                  cursor: 'pointer', flexShrink: 0,
                  background: listening ? 'rgba(239,68,68,.15)' : 'rgba(26,111,212,.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .2s',
                  boxShadow: listening ? '0 0 16px rgba(239,68,68,.3)' : 'none',
                }}
                onMouseEnter={e => { if (!listening) { e.currentTarget.style.background='rgba(26,111,212,.2)'; e.currentTarget.style.borderColor='rgba(26,111,212,.4)'; } }}
                onMouseLeave={e => { if (!listening) { e.currentTarget.style.background='rgba(26,111,212,.1)'; e.currentTarget.style.borderColor='rgba(26,111,212,.25)'; } }}
              >
                {listening
                  ? <MicOff size={16} color="#ef4444"/>
                  : <Mic size={16} color="#4a90d9"/>
                }
              </button>
              {/* Send button */}
              <button onClick={() => send()} disabled={loading} style={{
                width: 42, height: 42, borderRadius: 11, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg,#1a6fd4,#0ea5e9)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                opacity: loading ? .5 : 1, transition: 'opacity .15s, transform .15s',
                boxShadow: '0 4px 16px rgba(14,165,233,.3)',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='scale(1.05)'; }}
              onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
              >
                <Send size={15} color="white"/>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
