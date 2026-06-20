import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle, Clock, Filter } from 'lucide-react';
import { ALERTS, ROOMS } from '../data';

const ALL_ALERTS = [
  ...ALERTS,
  { id: 4, level: 'warning',  room: 'Room 211',     msg: 'Temperature setpoint deviation > 2°C for 15 min', age: '22 min ago', action: 'Manual review required' },
  { id: 5, level: 'info',     room: 'Lobby',        msg: 'Occupancy sensor recalibration due in 3 days',   age: '1 hr ago',  action: 'Schedule maintenance' },
  { id: 6, level: 'info',     room: 'Corridor',     msg: 'Motion sensor — no activity for 2 hours',        age: '2 hr ago',  action: 'Lights dimmed to 20%' },
  { id: 7, level: 'critical', room: 'AHU-02',       msg: 'Filter pressure drop abnormal — service needed', age: '3 hr ago',  action: 'Maintenance ticket created' },
  { id: 8, level: 'warning',  room: 'Room 212',     msg: 'Scheduled pre-conditioning not yet confirmed',   age: '5 min ago', action: 'Awaiting agent approval' },
];

const RESOLVED = [
  { id: 9,  level: 'critical', room: 'Conf. Hall A', msg: 'CO₂ spike to 1340 ppm — all occupants notified', resolvedAt: 'Yesterday 14:22', resolvedBy: 'Auto-agent' },
  { id: 10, level: 'warning',  room: 'FCU-03',       msg: 'Fan speed below setpoint for 30 min',           resolvedAt: 'Yesterday 09:15', resolvedBy: 'Eng. Sara Hassan' },
];

const levelStyle = {
  critical: { bg:'rgba(220,38,38,.08)',  bc:'rgba(220,38,38,.25)',  dot:'#ef4444', label:'Critical', lbg:'rgba(220,38,38,.12)', lc:'#fca5a5' },
  warning:  { bg:'rgba(217,119,6,.08)',  bc:'rgba(217,119,6,.22)',  dot:'#f59e0b', label:'Warning',  lbg:'rgba(245,158,11,.12)', lc:'#fcd34d' },
  info:     { bg:'rgba(26,111,212,.07)', bc:'rgba(26,111,212,.18)', dot:'#3b82f6', label:'Info',     lbg:'rgba(26,111,212,.12)', lc:'#93c5fd' },
};

const s = {
  page: { minHeight:'100vh', background:'#04122a', padding:'20px 24px', color:'#ddeeff', fontFamily:"'Sora',sans-serif" },
  back: { display:'flex', alignItems:'center', gap:8, color:'#3d6a99', fontSize:12, cursor:'pointer', marginBottom:20, width:'fit-content', background:'none', border:'none' },
  hd: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 },
  title: { fontSize:20, fontWeight:500, color:'#ddeeff' },
  sub: { fontSize:12, color:'#3d6a99', marginTop:3 },
  statRow: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 },
  stat: (accent) => ({ background:'#0a1a2e', border:'1px solid rgba(30,100,200,.15)', borderRadius:10, padding:'14px 16px', borderTop:`2px solid ${accent}` }),
  statLabel: { fontSize:10, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 },
  statVal: { fontSize:26, fontWeight:500, color:'#ddeeff', fontFamily:"'IBM Plex Mono',monospace" },
  filters: { display:'flex', gap:8, marginBottom:16 },
  filterBtn: (active) => ({ fontSize:11, padding:'5px 14px', borderRadius:8, border:`1px solid ${active?'rgba(26,111,212,.4)':'rgba(30,100,200,.15)'}`, background:active?'rgba(26,111,212,.15)':'transparent', color:active?'#60b4ff':'#3d6a99', cursor:'pointer' }),
  card: (s) => ({ background:s.bg, border:`1px solid ${s.bc}`, borderRadius:10, padding:'14px 16px', marginBottom:10, display:'flex', gap:12, alignItems:'flex-start', animation:'fadeUp .3s both' }),
  dot: (c) => ({ width:8, height:8, borderRadius:'50%', background:c, marginTop:5, flexShrink:0, boxShadow:`0 0 6px ${c}88` }),
  badge: (s) => ({ fontSize:10, padding:'2px 9px', borderRadius:10, background:s.lbg, color:s.lc, border:`1px solid ${s.bc}`, display:'inline-block', marginBottom:6 }),
  msg: { fontSize:13, color:'#b8d4f0', lineHeight:1.5, marginBottom:4 },
  meta: { fontSize:11, color:'#2d4a6a' },
  sectionTitle: { fontSize:12, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:12, marginTop:4 },
  resolvedCard: { background:'rgba(5,150,105,.05)', border:'1px solid rgba(5,150,105,.15)', borderRadius:10, padding:'12px 16px', marginBottom:8, display:'flex', gap:12, alignItems:'flex-start' },
};

export default function AlertsPage() {
  const nav = useNavigate();
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? ALL_ALERTS : ALL_ALERTS.filter(a => a.level === filter);
  const counts = { critical: ALL_ALERTS.filter(a=>a.level==='critical').length, warning: ALL_ALERTS.filter(a=>a.level==='warning').length, info: ALL_ALERTS.filter(a=>a.level==='info').length };

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => nav('/')}><ArrowLeft size={14}/> Back to dashboard</button>
      <div style={s.hd}>
        <div><div style={s.title}>Alerts & Notifications</div><div style={s.sub}>Real-time system alerts — Block C, Floor 2</div></div>
      </div>
      <div style={s.statRow}>
        <div style={s.stat('#ef4444')}><div style={s.statLabel}>Critical</div><div style={s.statVal}>{counts.critical}</div></div>
        <div style={s.stat('#f59e0b')}><div style={s.statLabel}>Warnings</div><div style={s.statVal}>{counts.warning}</div></div>
        <div style={s.stat('#3b82f6')}><div style={s.statLabel}>Info</div><div style={s.statVal}>{counts.info}</div></div>
        <div style={s.stat('#22c55e')}><div style={s.statLabel}>Resolved today</div><div style={s.statVal}>{RESOLVED.length}</div></div>
      </div>
      <div style={s.filters}>
        {['all','critical','warning','info'].map(f => (
          <button key={f} style={s.filterBtn(filter===f)} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase()+f.slice(1)} {f==='all'?`(${ALL_ALERTS.length})`:f==='critical'?`(${counts.critical})`:f==='warning'?`(${counts.warning})`:`(${counts.info})`}
          </button>
        ))}
      </div>
      <div style={s.sectionTitle}>Active alerts — {filtered.length} shown</div>
      {filtered.map((a, i) => {
        const ls = levelStyle[a.level];
        return (
          <div key={a.id} style={{ ...s.card(ls), animationDelay:`${i*50}ms` }}>
            <span style={s.dot(ls.dot)}/>
            <div style={{ flex:1 }}>
              <span style={s.badge(ls)}>{ls.label}</span>
              <div style={s.msg}>{a.msg}</div>
              <div style={s.meta}><b style={{color:'#4a7aa8'}}>{a.room}</b> · {a.age} · {a.action}</div>
            </div>
            <button style={{ fontSize:10, padding:'4px 12px', borderRadius:8, border:'1px solid rgba(5,150,105,.3)', background:'rgba(5,150,105,.08)', color:'#6ee7b7', cursor:'pointer', flexShrink:0 }}>
              Acknowledge
            </button>
          </div>
        );
      })}
      <div style={{ marginTop:20 }}>
        <div style={s.sectionTitle}>Resolved today — {RESOLVED.length} alerts</div>
        {RESOLVED.map(a => (
          <div key={a.id} style={s.resolvedCard}>
            <CheckCircle size={14} color="#22c55e" style={{ marginTop:3, flexShrink:0 }}/>
            <div>
              <div style={{ fontSize:12, color:'#6a9ac4', marginBottom:3 }}>{a.msg}</div>
              <div style={{ fontSize:10, color:'#2d4a6a' }}>{a.room} · Resolved {a.resolvedAt} by {a.resolvedBy}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
