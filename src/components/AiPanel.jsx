import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Zap } from 'lucide-react';
import { BUILDING_CONTEXT } from '../data';

const QUICK = [
  'What is the CO₂ status?',
  'Turn off lights in empty rooms',
  'Energy summary today',
  'Cool Room 212 to 21°C',
  'List all active alerts',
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
    return data.content?.[0]?.text || 'Unable to get response from agent.';
  } catch {
    return 'Network error — AI agent unreachable.';
  }
}

function Msg({ role, text, thinking }) {
  const isBot = role === 'assistant';
  return (
    <div style={{
      maxWidth: '92%', alignSelf: isBot ? 'flex-start' : 'flex-end',
      background: isBot ? 'rgba(26,111,212,.1)' : 'rgba(56,120,220,.15)',
      border: `1px solid ${isBot ? 'rgba(26,111,212,.18)' : 'rgba(56,120,220,.25)'}`,
      borderRadius: isBot ? '2px 9px 9px 9px' : '9px 2px 9px 9px',
      padding: '7px 11px', fontSize: 11, color: isBot ? '#b8d4f0' : '#93c5fd',
      lineHeight: 1.55, fontStyle: thinking ? 'italic' : 'normal',
      opacity: thinking ? .6 : 1,
      animation: 'fadeUp .25s both',
    }}>
      {text}
    </div>
  );
}

export default function AiPanel() {
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState([
    { role:'assistant', text:'Building systems nominal. CO₂ alert in Conf. Hall A — auto-ventilation active. 3 open alerts need attention.' }
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const historyRef = useRef([]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [msgs]);

  const send = async (text) => {
    const t = (text || input).trim();
    if (!t || loading) return;
    setInput('');
    const userMsg = { role:'user', text:t };
    setMsgs(prev => [...prev, userMsg]);
    setLoading(true);
    historyRef.current = [...historyRef.current, { role:'user', content:t }];
    const reply = await callClaude(historyRef.current);
    historyRef.current = [...historyRef.current, { role:'assistant', content:reply }];
    setMsgs(prev => [...prev, { role:'assistant', text:reply }]);
    setLoading(false);
  };

  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <div style={{ background:'linear-gradient(135deg,rgba(26,111,212,.2),rgba(14,165,233,.12))', padding:'10px 14px', borderBottom:'1px solid rgba(30,100,200,.15)', display:'flex', alignItems:'center', gap:9 }}>
        <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#1a6fd4,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <Bot size={14} color="white"/>
        </div>
        <div>
          <div style={{ fontSize:12, fontWeight:500, color:'#93c5fd' }}>BMS AI Agent</div>
          <div style={{ fontSize:10, color:'#2d4a6a', display:'flex', alignItems:'center', gap:4 }}>
            <span style={{ width:5, height:5, borderRadius:'50%', background:'#22c55e', display:'inline-block' }}/>
            Active · monitoring all systems
          </div>
        </div>
      </div>

      <div style={{ flex:1, padding:'10px 12px', display:'flex', flexDirection:'column', gap:8, overflowY:'auto', minHeight:160, maxHeight:200 }}>
        {msgs.map((m, i) => <Msg key={i} role={m.role} text={m.text}/>)}
        {loading && <Msg role="assistant" text="Agent is processing..." thinking/>}
        <div ref={endRef}/>
      </div>

      <div style={{ padding:'6px 10px', display:'flex', flexWrap:'wrap', gap:5, borderTop:'1px solid rgba(30,100,200,.08)' }}>
        {QUICK.map(q => (
          <button key={q} onClick={() => send(q)} style={{
            fontSize:10, background:'rgba(26,111,212,.07)', border:'1px solid rgba(26,111,212,.2)',
            color:'#4a7aa8', borderRadius:10, padding:'3px 9px', cursor:'pointer', whiteSpace:'nowrap',
          }}>
            {q}
          </button>
        ))}
      </div>

      <div style={{ padding:'8px 10px', borderTop:'1px solid rgba(30,100,200,.1)', display:'flex', gap:7, alignItems:'center' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about any system in the building..."
          style={{
            flex:1, background:'rgba(4,14,30,.8)', border:'1px solid rgba(26,111,212,.2)',
            borderRadius:9, padding:'7px 11px', fontSize:11, color:'#b8d4f0',
            fontFamily:"'Sora',sans-serif", outline:'none',
          }}
        />
        <button onClick={() => send()} disabled={loading} style={{
          width:32, height:32, borderRadius:9, border:'none', cursor:'pointer',
          background:'linear-gradient(135deg,#1a6fd4,#0ea5e9)',
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          opacity: loading ? .5 : 1,
        }}>
          <Send size={13} color="white"/>
        </button>
      </div>
    </div>
  );
}
