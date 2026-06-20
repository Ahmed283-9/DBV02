import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, Settings, BarChart3, Users, Zap, Building2 } from 'lucide-react';

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', path: '/' },
  { icon: AlertTriangle,   label: 'Alerts',   path: '/alerts' },
  { icon: BarChart3,       label: 'Analytics',path: '/energy' },
  { icon: Zap,             label: 'Energy',   path: '/energy' },
  { icon: Users,           label: 'Users',    path: '/users' },
  { icon: Building2,       label: 'Rooms',    path: '/rooms' },
];

export default function Sidebar() {
  const nav = useNavigate();
  const loc = useLocation();
  const btn = (active) => ({
    width:38, height:38, borderRadius:9, border:'none', cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'center',
    background: active ? 'rgba(26,111,212,.22)' : 'transparent',
    color: active ? '#60b4ff' : '#2d4a6a',
    transition:'all .15s', position:'relative',
  });
  return (
    <aside style={{ width:56, minWidth:56, background:'#020c1b', borderRight:'1px solid rgba(30,100,200,.12)', display:'flex', flexDirection:'column', alignItems:'center', padding:'12px 0', gap:2 }}>
      <div style={{ width:34, height:34, borderRadius:9, marginBottom:14, flexShrink:0, background:'linear-gradient(135deg,#1a6fd4,#0ea5e9)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }} onClick={() => nav('/')}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <rect x="2" y="9" width="14" height="7" rx="1.5" stroke="white" strokeWidth="1.3"/>
          <path d="M5 9V7a4 4 0 0 1 8 0v2" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
          <circle cx="9" cy="12.5" r="1.3" fill="white"/>
        </svg>
      </div>
      {NAV.map((n, i) => {
        const active = loc.pathname === n.path || (n.path !== '/' && loc.pathname.startsWith(n.path));
        return (
          <React.Fragment key={n.label+i}>
            {i === 5 && <div style={{ width:28, height:1, background:'rgba(30,100,200,.12)', margin:'6px 0' }}/>}
            <button style={btn(active)} title={n.label} onClick={() => nav(n.path)}>
              <n.icon size={16}/>
              {active && <span style={{ position:'absolute', left:0, top:'25%', height:'50%', width:2, borderRadius:'0 2px 2px 0', background:'linear-gradient(180deg,#1a6fd4,#0ea5e9)' }}/>}
            </button>
          </React.Fragment>
        );
      })}
      <div style={{ marginTop:'auto' }}>
        <button style={btn(false)} title="Settings"><Settings size={15}/></button>
      </div>
    </aside>
  );
}