import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KPI } from '../data';

const CARDS = [
  { label:'Active zones',    value:`${KPI.activeZones}`, unit:`/ ${KPI.totalZones}`, delta:'↑ 2 since 09:00',       deltaType:'good',    accent:'linear-gradient(90deg,#1a6fd4,#0ea5e9)', path:'/rooms' },
  { label:'Avg temperature', value:KPI.avgTemp.toFixed(1), unit:'°C',               delta:'Within setpoint ±0.5',  deltaType:'good',    accent:'linear-gradient(90deg,#059669,#10b981)', path:'/' },
  { label:'Power demand',    value:KPI.powerDemand.toFixed(1), unit:'kW',           delta:'Peak: 56.2 kW at 11AM', deltaType:'neutral', accent:'linear-gradient(90deg,#7c3aed,#a78bfa)', path:'/energy' },
  { label:'Energy today',    value:KPI.energyToday.toFixed(1), unit:'kWh',          delta:'↑ 9% vs yesterday',     deltaType:'warn',    accent:'linear-gradient(90deg,#d97706,#f59e0b)', path:'/energy' },
  { label:'Open alerts',     value:`${KPI.alerts}`,      unit:`(${KPI.criticalAlerts} crit)`, delta:'Conf Hall A critical', deltaType:'bad', accent:'linear-gradient(90deg,#dc2626,#ef4444)', path:'/alerts' },
  { label:'Occupancy',       value:`${KPI.occupancy}`,   unit:'%',                  delta:`${KPI.occupiedSeats} / ${KPI.totalSeats} seats`, deltaType:'good', accent:'linear-gradient(90deg,#0891b2,#22d3ee)', path:'/users' },
];

const deltaColor = { good:'#22c55e', warn:'#f59e0b', bad:'#ef4444', neutral:'#5b9bd5' };

export default function KpiRow() {
  const nav = useNavigate();
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10, flexShrink:0 }}>
      {CARDS.map((c, i) => (
        <div key={c.label} onClick={() => nav(c.path)}
          style={{
            background:'#0a1a2e', borderRadius:10, padding:'12px 14px',
            border:'1px solid rgba(30,100,200,.15)', position:'relative', overflow:'hidden',
            animation:'fadeUp .4s both', animationDelay:`${i*60}ms`,
            cursor:'pointer', transition:'border-color .15s, background .15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(26,111,212,.4)'; e.currentTarget.style.background='#0d2040'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(30,100,200,.15)'; e.currentTarget.style.background='#0a1a2e'; }}
        >
          <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:c.accent, borderRadius:'10px 10px 0 0' }}/>
          <div style={{ fontSize:11, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 }}>{c.label}</div>
          <div style={{ display:'flex', alignItems:'baseline', gap:4 }}>
            <span style={{ fontSize:26, fontWeight:600, color:'#ddeeff', lineHeight:1, fontFamily:"'IBM Plex Mono',monospace" }}>{c.value}</span>
            <span style={{ fontSize:12, color:'#3d6a99' }}>{c.unit}</span>
          </div>
          <div style={{ fontSize:11, marginTop:5, color:deltaColor[c.deltaType] }}>{c.delta}</div>
          <div style={{ position:'absolute', bottom:7, right:9, fontSize:9, color:'#1a3a5c' }}>tap →</div>
        </div>
      ))}
    </div>
  );
}
