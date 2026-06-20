import React from 'react';
import { ALERTS } from '../data';

const levelStyle = {
  critical: { bg:'rgba(220,38,38,.07)',  bc:'rgba(220,38,38,.22)',  dot:'#ef4444', tc:'#fca5a5' },
  warning:  { bg:'rgba(217,119,6,.07)',  bc:'rgba(217,119,6,.22)',  dot:'#f59e0b', tc:'#fcd34d' },
  info:     { bg:'rgba(26,111,212,.07)', bc:'rgba(26,111,212,.18)', dot:'#3b82f6', tc:'#93c5fd' },
};

function AlertItem({ alert }) {
  const s = levelStyle[alert.level];
  return (
    <div style={{
      display:'flex', gap:10, padding:'11px 12px', borderRadius:9, marginBottom:8,
      background:s.bg, border:`1px solid ${s.bc}`, alignItems:'flex-start',
    }}>
      <span style={{
        width:7, height:7, borderRadius:'50%', background:s.dot,
        marginTop:5, flexShrink:0, boxShadow:`0 0 6px ${s.dot}99`,
      }}/>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:12, color:'#b8d4f0', lineHeight:1.5, marginBottom:4 }}>{alert.msg}</div>
        <div style={{ display:'flex', gap:8, marginTop:2 }}>
          <span style={{ fontSize:11, color:s.tc, fontFamily:"'IBM Plex Mono',monospace" }}>{alert.room}</span>
          <span style={{ fontSize:10, color:'#2d4a6a' }}>{alert.age} · {alert.action}</span>
        </div>
      </div>
    </div>
  );
}

export default function AlertsEnvPanel() {
  return (
    <div style={{
      background:'#061223', border:'1px solid rgba(30,100,200,.15)',
      borderRadius:12, padding:14, display:'flex', flexDirection:'column',
    }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>
          Alerts &amp; notifications
        </span>
        <span style={{
          fontSize:10, color:'#fca5a5', background:'rgba(220,38,38,.1)',
          border:'1px solid rgba(220,38,38,.22)', padding:'2px 8px', borderRadius:8,
        }}>
          {ALERTS.length} open
        </span>
      </div>
      <div style={{ display:'flex', flexDirection:'column' }}>
        {ALERTS.map(a => <AlertItem key={a.id} alert={a}/>)}
      </div>
    </div>
  );
}
