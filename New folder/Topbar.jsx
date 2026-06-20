import React, { useState, useEffect } from 'react';
import { Wind } from 'lucide-react';

function useClock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
      const ap = h >= 12 ? 'PM' : 'AM', hh = h % 12 || 12;
      setT(`${String(hh).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')} ${ap}`);
    };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  return t;
}

const S = {
  bar: {
    height: 50, background: '#020c1b',
    borderBottom: '1px solid rgba(30,100,200,.12)',
    display: 'flex', alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 18px', flexShrink: 0,
  },
  left: { display: 'flex', flexDirection: 'column', gap: 1 },
  title: { fontSize: 14, fontWeight: 500, color: '#ddeeff', letterSpacing: .2 },
  sub: { fontSize: 10, color: '#3d6a99', letterSpacing: .3 },
  right: { display: 'flex', alignItems: 'center', gap: 12 },
  clock: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: '#5b9bd5', letterSpacing: 1 },
  weather: {
    fontSize: 11, color: '#5b9bd5', padding: '3px 10px', borderRadius: 10,
    background: 'rgba(26,111,212,.08)', border: '1px solid rgba(26,111,212,.18)',
    display: 'flex', alignItems: 'center', gap: 5,
  },
  live: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 11, color: '#22c55e',
    padding: '3px 10px', borderRadius: 10,
    background: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.2)',
  },
  dot: {
    width: 6, height: 6, borderRadius: '50%', background: '#22c55e',
    animation: 'pulse-dot 2s infinite',
  },
};

export default function Topbar() {
  const clock = useClock();
  return (
    <header style={S.bar}>
      <div style={S.left}>
        <span style={S.title}>University Smart Building Management</span>
        <span style={S.sub}>AI-Powered Control System · LangChain Agents · Real-time Monitoring</span>
      </div>
      <div style={S.right}>
        <div style={S.weather}>
          <Wind size={12}/> Cairo · 33°C · Sunny
        </div>
        <span style={S.clock}>{clock}</span>
        <div style={S.live}><span style={S.dot}/> Live</div>
      </div>
    </header>
  );
}
