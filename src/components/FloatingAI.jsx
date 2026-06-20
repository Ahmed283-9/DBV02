import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, X, Mic, MicOff } from 'lucide-react';

// ─── Azure API base ────────────────────────────────────────────────────────────
const API_BASE = 'https://agentsguica.redground-8085fe6a.italynorth.azurecontainerapps.io';

// ─── Inject fonts + keyframes once ────────────────────────────────────────────
if (!document.getElementById('mark-db-fonts')) {
  const l = document.createElement('link');
  l.id = 'mark-db-fonts'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap';
  document.head.appendChild(l);
}
if (!document.getElementById('mark-db-css')) {
  const s = document.createElement('style');
  s.id = 'mark-db-css';
  s.textContent = `
    @keyframes mark-fadeUp   { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
    @keyframes mark-pulse    { 0%,100%{transform:scale(1);opacity:.8} 50%{transform:scale(1.18);opacity:1} }
    @keyframes mark-spin     { to { transform:rotate(360deg) } }
    @keyframes mark-dotBounce{ 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
    .mark-msg p { margin:0 0 5px 0 }
    .mark-msg p:last-child { margin-bottom:0 }
    .mark-msg ul,.mark-msg ol { margin:0 0 5px 18px }
    .mark-msg code { background:rgba(0,212,255,.1); border-radius:4px; padding:1px 5px; font-size:12px }
    .mark-msg table { width:100%; border-collapse:collapse; font-size:12px; margin:4px 0 }
    .mark-msg th,.mark-msg td { border:1px solid rgba(255,255,255,.1); padding:5px 8px; text-align:left }
    .mark-msg th { color:#00d4ff; font-size:11px; background:rgba(0,212,255,.05) }
    ::-webkit-scrollbar { width:3px }
    ::-webkit-scrollbar-thumb { background:rgba(0,212,255,.18); border-radius:3px }
  `;
  document.head.appendChild(s);
}

// ─── Simple markdown renderer ──────────────────────────────────────────────────
function SimpleMarkdown({ text }) {
  const html = text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/\*(.+?)\*/g,'<em>$1</em>')
    .replace(/`(.+?)`/g,'<code>$1</code>')
    .replace(/^### (.+)$/gm,'<h3 style="font-size:12px;color:#00d4ff;margin:6px 0 2px;font-family:\'Orbitron\',monospace;letter-spacing:.06em">$1</h3>')
    .replace(/^## (.+)$/gm,'<h2 style="font-size:13px;color:#00d4ff;margin:6px 0 2px">$1</h2>')
    .replace(/^- (.+)$/gm,'<li style="margin-left:14px;margin-bottom:2px">$1</li>')
    .replace(/\n\n/g,'</p><p>')
    .replace(/\n/g,'<br/>');
  return <div className="mark-msg" dangerouslySetInnerHTML={{ __html: html }} />;
}

// ─── Orb Canvas (wave animation) ──────────────────────────────────────────────
function OrbCanvas({ state, volumeRef }) {
  const canvasRef    = useRef(null);
  const rafRef       = useRef(null);
  const tRef         = useRef(0);
  const ampRef       = useRef(0);
  const breatheRef   = useRef(0);
  const stateRef     = useRef(state);
  useEffect(() => { stateRef.current = state; }, [state]);

  const particlesRef = useRef(
    Array.from({ length:10 }, (_,i) => ({
      angle: (i/10)*Math.PI*2 + Math.random()*.4,
      radius:0, speed:0.003+Math.random()*.004,
      size:1.2+Math.random()*2.2, opacity:0.35+Math.random()*.45,
      drift:(Math.random()-.5)*.002,
      color:['#00d4ff','#7c3aed','#a855f7','#06b6d4','#818cf8'][i%5],
    }))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; };
    requestAnimationFrame(resize);
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    const waves = [
      { color:'#cc44ff', freq:1.6, speed:1.3, phase:0.0, w:1.8, op:.78 },
      { color:'#7755ff', freq:1.2, speed:1.0, phase:0.9, w:1.5, op:.68 },
      { color:'#3388ff', freq:0.9, speed:.75, phase:1.8, w:1.6, op:.72 },
      { color:'#00aaff', freq:1.4, speed:1.15,phase:2.7, w:1.4, op:.68 },
      { color:'#00ddff', freq:1.9, speed:1.5, phase:3.6, w:1.3, op:.62 },
      { color:'#44ff99', freq:1.1, speed:.85, phase:4.5, w:1.1, op:.48 },
      { color:'#ffffff', freq:2.2, speed:.6,  phase:5.4, w:.7,  op:.22, dashed:true },
    ];

    function draw() {
      const s = stateRef.current;
      if (canvas.width!==canvas.offsetWidth||canvas.height!==canvas.offsetHeight) {
        canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight;
      }
      const W=canvas.width, H=canvas.height;
      if (W===0||H===0) { rafRef.current=requestAnimationFrame(draw); return; }
      ctx.clearRect(0,0,W,H);

      const dt=0.016;
      tRef.current      += dt*(s==='listening'?1.6:s==='speaking'?1.15:s==='thinking'?.7:0.38);
      breatheRef.current += dt*.4;
      const t=tRef.current;

      let tgt;
      if (s === 'listening') {
        const v = volumeRef?.current ?? 0;
        tgt = v > 0 ? (0.05 + v * .95) : (0.28 + Math.sin(t * 5.5) * .15);
      } else if (s === 'speaking') {
        tgt = 0.52+Math.sin(t*3.2)*.18;
      } else if (s === 'thinking') {
        tgt = 0.20+Math.sin(t*2.1)*.09;
      } else {
        tgt = 0.07+Math.sin(breatheRef.current)*.04;
      }
      ampRef.current += (tgt-ampRef.current)*(tgt>ampRef.current?.18:.05);
      const amp=ampRef.current;

      const volScale = s==='listening' ? 1+((volumeRef?.current ?? 0) || Math.sin(t*5.5)*.05)*.15
                     : s==='speaking' ? 1+amp*.08
                     : s==='idle' ? 1+Math.sin(breatheRef.current)*.018 : 1;
      const R=Math.min(W,H)*.42*volScale;
      const cx=W*.5, cy=H*.5;

      // bloom
      const bloomColor = s==='speaking'?'0,255,160':s==='listening'?'0,212,255':'120,80,255';
      [2.8,1.9,1.4].forEach((mult,i)=>{
        const g=ctx.createRadialGradient(cx,cy,R*.2,cx,cy,R*mult);
        const a=(0.05+amp*.08)/(i+1);
        g.addColorStop(0,`rgba(${bloomColor},${a})`);
        g.addColorStop(1,`rgba(${bloomColor},0)`);
        ctx.beginPath();ctx.arc(cx,cy,R*mult,0,Math.PI*2);
        ctx.fillStyle=g;ctx.fill();
      });

      // body
      const bg=ctx.createRadialGradient(cx-R*.28,cy-R*.22,R*.04,cx,cy,R);
      bg.addColorStop(0,'rgba(14,24,60,0.92)');
      bg.addColorStop(.55,'rgba(6,10,32,0.96)');
      bg.addColorStop(1,'rgba(2,4,18,0.99)');
      ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.fillStyle=bg;ctx.fill();

      // waves (clipped to sphere)
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,R-1,0,Math.PI*2);ctx.clip();
      waves.forEach(w=>{
        ctx.beginPath();ctx.setLineDash(w.dashed?[4,7]:[]);
        let started=false;
        for(let i=0;i<=200;i++){
          const u=i/200,px=cx-R+u*R*2,dx=(px-cx)/R;
          const se=Math.sqrt(Math.max(0,1-dx*dx));
          const py=cy-se*R*.04+Math.sin(u*Math.PI*2*w.freq+t*w.speed+w.phase)*R*.36*amp*se;
          started?(ctx.lineTo(px,py)):(ctx.moveTo(px,py),started=true);
        }
        ctx.strokeStyle=w.color;ctx.lineWidth=w.w;
        ctx.globalAlpha=w.op*(0.22+amp*.78);
        ctx.shadowColor=w.color;ctx.shadowBlur=5+amp*12;
        ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.setLineDash([]);
      });
      ctx.restore();

      // rim
      const rimA = 0.5+amp*.4;
      const rim = ctx.createLinearGradient(cx-R,cy,cx+R,cy);
      if (s === 'speaking') {
        rim.addColorStop(0,`rgba(0,200,120,${rimA})`); rim.addColorStop(.5,`rgba(0,255,160,${rimA+.15})`); rim.addColorStop(1,`rgba(0,220,200,${rimA})`);
      } else {
        rim.addColorStop(0,`rgba(160,40,255,${rimA})`); rim.addColorStop(.4,`rgba(60,80,255,${rimA+.1})`); rim.addColorStop(.7,`rgba(0,160,255,${rimA+.1})`); rim.addColorStop(1,`rgba(0,220,255,${rimA})`);
      }
      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
      ctx.strokeStyle=rim; ctx.lineWidth=1.8+amp*2.2;
      ctx.shadowColor=s==='speaking'?'#00ffaa':'#00ccff'; ctx.shadowBlur=12+amp*24;
      ctx.stroke(); ctx.shadowBlur=0;

      // inner highlight arc
      ctx.beginPath(); ctx.arc(cx,cy,R-2,Math.PI*1.08,Math.PI*1.72);
      ctx.strokeStyle=`rgba(200,150,255,${.12+amp*.18})`;
      ctx.lineWidth=1; ctx.shadowColor='#aa44ff'; ctx.shadowBlur=5;
      ctx.stroke(); ctx.shadowBlur=0;

      // orbiting particles
      const pSpeed=s==='idle'?.38:s==='thinking'?.7:s==='speaking'?1.4:2.2;
      const pRadius=R+10+amp*22;
      particlesRef.current.forEach(p=>{
        p.angle+=p.speed*pSpeed; p.drift+=(Math.random()-.5)*.0002; p.angle+=p.drift;
        const pr=pRadius+(Math.sin(p.angle*3+t)*.5+.5)*14;
        const px=cx+Math.cos(p.angle)*pr, py=cy+Math.sin(p.angle)*pr*.52;
        const ps=p.size*(0.6+amp*.65);
        ctx.beginPath(); ctx.arc(px,py,ps,0,Math.PI*2);
        ctx.fillStyle=p.color; ctx.globalAlpha=p.opacity*(s==='idle'?.45:0.3+amp*.7);
        ctx.shadowColor=p.color; ctx.shadowBlur=s==='idle'?5:10+amp*8;
        ctx.fill(); ctx.shadowBlur=0; ctx.globalAlpha=1;
      });

      rafRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(rafRef.current); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} style={{ width:'100%', height:'100%', display:'block', borderRadius:'50%' }} />;
}

// ─── Quick prompts ─────────────────────────────────────────────────────────────
const QUICK = [
  { icon:'💨', label:'CO₂ status?' },
  { icon:'💡', label:'Lights off empty rooms' },
  { icon:'⚡', label:'Energy summary' },
  { icon:'❄️', label:'Cool Room 212 to 21°C' },
  { icon:'🔔', label:'All active alerts' },
];

// ─── Typing dots ───────────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div style={{ display:'flex', gap:6, padding:'10px 14px', alignSelf:'flex-start',
      borderRadius:'4px 14px 14px 14px', background:'rgba(255,255,255,.035)',
      border:'1px solid rgba(0,212,255,.1)', backdropFilter:'blur(16px)' }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width:6, height:6, borderRadius:'50%', background:'rgba(0,212,255,.55)',
          boxShadow:'0 0 6px rgba(0,212,255,.35)',
          animation:`mark-dotBounce .55s ${i*.14}s infinite`,
        }}/>
      ))}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function FloatingAI() {
  const [open, setOpen]         = useState(false);
  const [visible, setVisible]   = useState(false);
  const [input, setInput]       = useState('');
  const [msgs, setMsgs]         = useState([
    { role:'assistant', text:'Hello! I am MARK, your smart Building Management System assistant. How can I help you today?' }
  ]);
  const [orbState, setOrbState] = useState('idle');   // idle | thinking | speaking
  const [listening, setListening] = useState(false);

  const endRef          = useRef(null);
  const inputRef        = useRef(null);
  const recognitionRef  = useRef(null);
  const synthRef        = useRef(null);

  // scroll
  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [msgs, orbState]);

  // Web Speech Recognition setup
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false; rec.interimResults = false; rec.lang = 'en-US';
    rec.onresult = e => {
      setInput(e.results[0][0].transcript);
      setListening(false);
      setOrbState('idle');
    };
    rec.onerror = () => { setListening(false); setOrbState('idle'); };
    rec.onend   = () => { setListening(false); setOrbState('idle'); };
    recognitionRef.current = rec;
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      setOrbState('idle');
    } else {
      recognitionRef.current.start();
      setListening(true);
      setOrbState('listening');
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

  // TTS
  const speak = useCallback((text) => {
    window.speechSynthesis?.cancel();
    const clean = text.replace(/[*_`#>•\-]/g,'').replace(/\s+/g,' ').trim().slice(0, 350);
    const utt = new SpeechSynthesisUtterance(clean);
    utt.rate=1.1; utt.pitch=1.05; utt.volume=1;
    const go = () => {
      const vs = window.speechSynthesis.getVoices();
      const v = vs.find(v=>v.name.includes('Google UK English Male')) || vs.find(v=>/male/i.test(v.name)) || vs.find(v=>v.lang==='en-US');
      if (v) utt.voice = v;
      setOrbState('speaking');
      utt.onend = () => setOrbState('idle');
      window.speechSynthesis.speak(utt);
    };
    window.speechSynthesis.getVoices().length ? go() : (window.speechSynthesis.onvoiceschanged = go);
  }, []);

  // Send to Azure API
  const send = useCallback(async (text) => {
    const t = (text || input).trim();
    if (!t || orbState === 'thinking') return;
    setInput('');
    setMsgs(prev => [...prev, { role:'user', text:t }]);
    setOrbState('thinking');
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'ngrok-skip-browser-warning':'true' },
        body: JSON.stringify({ user_id:'dashboard_admin', message:t }),
      });
      const data = await res.json();
      const reply = data.reply || 'No response from agent.';
      setMsgs(prev => [...prev, { role:'assistant', text:reply }]);
      speak(reply);
    } catch {
      setOrbState('idle');
      setMsgs(prev => [...prev, { role:'assistant', text:'⚠️ Cannot reach MARK agent. Check API connection.' }]);
    }
  }, [input, orbState, speak]);

  const loading = orbState === 'thinking';

  return (
    <>
      {/* ── Floating button ── */}
      {!open && (
        <button
          id="mark-open-btn"
          onClick={handleOpen}
          title="Open MARK — BMS AI Agent"
          style={{
            position:'fixed', bottom:28, right:28, zIndex:1000,
            width:60, height:60, borderRadius:'50%', border:'none', cursor:'pointer',
            background:'linear-gradient(135deg,#7c3aed,#0ea5e9,#00d4ff)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 0 0 3px rgba(0,212,255,.18), 0 8px 32px rgba(0,212,255,.35), 0 0 60px rgba(124,58,237,.2)',
            transition:'transform .2s, box-shadow .2s',
            animation:'mark-fadeUp .4s both',
            overflow:'hidden',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform='scale(1.1)'; e.currentTarget.style.boxShadow='0 0 0 5px rgba(0,212,255,.28), 0 12px 40px rgba(0,212,255,.5), 0 0 80px rgba(124,58,237,.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform='scale(1)';   e.currentTarget.style.boxShadow='0 0 0 3px rgba(0,212,255,.18), 0 8px 32px rgba(0,212,255,.35), 0 0 60px rgba(124,58,237,.2)'; }}
        >
          {/* mini orb inside button */}
          <div style={{ width:40, height:40, borderRadius:'50%', overflow:'hidden', pointerEvents:'none' }}>
            <OrbCanvas state="idle" />
          </div>

        </button>
      )}

      {/* ── Modal ── */}
      {open && (
        <div
          onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
          style={{
            position:'fixed', inset:0, zIndex:1000,
            background: visible ? 'rgba(2,6,18,.75)' : 'rgba(2,6,18,0)',
            backdropFilter: visible ? 'blur(6px)' : 'none',
            transition:'background .28s, backdrop-filter .28s',
            display:'flex', alignItems:'flex-end', justifyContent:'flex-end',
            padding:28,
          }}
        >
          <div style={{
            width:960, maxHeight:'90vh', maxWidth:'95vw',
            background:'linear-gradient(160deg,rgba(3,6,15,.98),rgba(2,4,10,.99))',
            border:'1px solid rgba(0,212,255,.15)',
            borderRadius:22,
            display:'flex', flexDirection:'column', overflow:'hidden',
            transform: visible ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.96)',
            opacity: visible ? 1 : 0,
            transition:'transform .28s cubic-bezier(.22,1,.36,1), opacity .28s',
            boxShadow:`
              0 40px 100px rgba(0,0,0,.75),
              0 0 0 1px rgba(0,212,255,.1),
              0 0 60px rgba(0,212,255,.08),
              0 0 120px rgba(124,58,237,.06)
            `,
          }}>

            {/* ── Header ── */}
            <div style={{
              background:'linear-gradient(135deg,rgba(0,212,255,.08),rgba(124,58,237,.1))',
              borderBottom:'1px solid rgba(0,212,255,.1)',
              padding:'18px 24px',
              display:'flex', alignItems:'center', gap:18,
              flexShrink:0,
            }}>
              {/* Orb */}
              <div style={{ width:56, height:56, borderRadius:'50%', flexShrink:0, overflow:'hidden',
                boxShadow:'0 0 20px rgba(0,212,255,.3), 0 0 40px rgba(124,58,237,.15)' }}>
                <OrbCanvas state={orbState} />
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:18, fontWeight:700, color:'#00d4ff',
                  fontFamily:"'Orbitron',monospace", letterSpacing:'.1em', textShadow:'0 0 14px rgba(0,212,255,.4)' }}>MARK</div>
                <div style={{ fontSize:12, color:'rgba(0,212,255,.45)', display:'flex',
                  alignItems:'center', gap:5, fontFamily:"'Inter',sans-serif", marginTop:2 }}>
                  {orbState === 'listening' ? 'Listening...' :
                   orbState === 'thinking' ? 'Processing...' :
                   orbState === 'speaking' ? 'Speaking...' : 'Active · monitoring all systems'}
                </div>
              </div>
              <button onClick={handleClose}
                style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(0,212,255,.3)',
                  display:'flex', padding:8, borderRadius:8, transition:'color .15s' }}
                onMouseEnter={e => e.currentTarget.style.color='#00d4ff'}
                onMouseLeave={e => e.currentTarget.style.color='rgba(0,212,255,.3)'}
              >
                <X size={22}/>
              </button>
            </div>

            {/* ── Messages ── */}
            <div style={{
              flex:1, overflowY:'auto', padding:'20px 24px 14px',
              display:'flex', flexDirection:'column', gap:12,
              minHeight:520, maxHeight:680,
            }}>
              {msgs.map((m, i) => {
                const isBot = m.role === 'assistant';
                return (
                  <div key={i} style={{
                    display:'flex', justifyContent: isBot ? 'flex-start' : 'flex-end',
                    animation:'mark-fadeUp .25s both',
                  }}>
                    {isBot && (
                      <div style={{ width:2, background:'linear-gradient(180deg,#7c3aed,#0ea5e9)',
                        borderRadius:1, marginRight:12, flexShrink:0, alignSelf:'stretch',
                        minHeight:20, opacity:.7 }}/>
                    )}
                    <div style={{
                      maxWidth:'75%',
                      background: isBot ? 'rgba(255,255,255,.03)' : 'linear-gradient(135deg,rgba(37,99,235,.45),rgba(29,78,216,.32))',
                      border:`1px solid ${isBot ? 'rgba(0,212,255,.1)' : 'rgba(59,130,246,.28)'}`,
                      borderRadius: isBot ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                      padding:'12px 18px', fontSize:14,
                      color: isBot ? 'rgba(255,255,255,.85)' : '#bfdbfe',
                      lineHeight:1.65, fontFamily:"'Inter',sans-serif",
                      backdropFilter:'blur(16px)',
                    }}>
                      <SimpleMarkdown text={m.text} />
                    </div>
                  </div>
                );
              })}
              {loading && <TypingDots />}
              <div ref={endRef}/>
            </div>

            {/* ── Input row ── */}
            <div style={{ padding:'12px 24px 20px', display:'flex', gap:12, alignItems:'center', flexShrink:0 }}>
              <input
                ref={inputRef}
                id="mark-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Ask MARK about any building system..."
                style={{
                  flex:1, background:'rgba(3,6,15,.85)', border:'1px solid rgba(0,212,255,.15)',
                  borderRadius:12, padding:'12px 16px', fontSize:14, color:'rgba(255,255,255,.8)',
                  fontFamily:"'Inter',sans-serif", outline:'none', transition:'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor='rgba(0,212,255,.45)'}
                onBlur={e => e.target.style.borderColor='rgba(0,212,255,.15)'}
              />
              {/* Voice */}
              <button id="mark-voice-btn" onClick={toggleVoice} title={listening ? 'Stop' : 'Voice input'}
                style={{
                  width:46, height:46, borderRadius:12, cursor:'pointer', flexShrink:0,
                  border: listening ? '1px solid rgba(239,68,68,.45)' : '1px solid rgba(0,212,255,.2)',
                  background: listening ? 'rgba(239,68,68,.15)' : 'rgba(0,212,255,.07)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  transition:'all .2s',
                  boxShadow: listening ? '0 0 16px rgba(239,68,68,.3)' : 'none',
                }}
                onMouseEnter={e => { if (!listening) { e.currentTarget.style.background='rgba(0,212,255,.15)'; e.currentTarget.style.borderColor='rgba(0,212,255,.4)'; } }}
                onMouseLeave={e => { if (!listening) { e.currentTarget.style.background='rgba(0,212,255,.07)'; e.currentTarget.style.borderColor='rgba(0,212,255,.2)'; } }}
              >
                {listening ? <MicOff size={18} color="#ef4444"/> : <Mic size={18} color="#00d4ff"/>}
              </button>
              {/* Send */}
              <button id="mark-send-btn" onClick={() => send()} disabled={loading}
                style={{
                  width:46, height:46, borderRadius:12, border:'none', cursor:'pointer',
                  background:'linear-gradient(135deg,#7c3aed,#0ea5e9,#00d4ff)',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                  opacity: loading ? .5 : 1, transition:'opacity .15s, transform .15s',
                  boxShadow:'0 4px 16px rgba(0,212,255,.3)',
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='scale(1.08)'; }}
                onMouseLeave={e => e.currentTarget.style.transform='scale(1)'}
              >
                {loading
                  ? <div style={{ width:14, height:14, borderRadius:'50%', border:'2px solid rgba(255,255,255,.2)', borderTopColor:'#fff', animation:'mark-spin .8s linear infinite' }}/>
                  : <Send size={18} color="white"/>
                }
              </button>
            </div>

            {/* ── Footer watermark ── */}
            <div style={{ textAlign:'center', paddingBottom:10, fontFamily:"'Orbitron',monospace",
              fontSize:8, letterSpacing:'.14em', color:'rgba(0,212,255,.2)', flexShrink:0 }}>
              MARK · POWERED BY AZURE AI
            </div>
          </div>
        </div>
      )}
    </>
  );
}
