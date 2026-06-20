import React from 'react';
import { ROOMS, KPI } from '../data';

const ENV = [
  { label:'Avg temp',     value:`${KPI.avgTemp}°C`,      status:'ok',   note:'In range',   accent:'#f59e0b' },
  { label:'Humidity',     value:`${KPI.avgHumidity}%`,   status:'ok',   note:'Optimal',    accent:'#1a6fd4' },
  { label:'Avg CO₂',      value:`${KPI.avgCO2} ppm`,     status:'warn', note:'Moderate',   accent:'#f59e0b' },
  { label:'Noise',        value:`${KPI.avgNoise} dB`,    status:'ok',   note:'Normal',     accent:'#22c55e' },
  { label:'Water today',  value:`${KPI.waterToday} L`,   status:'ok',   note:'On track',   accent:'#0ea5e9' },
  { label:'Power demand', value:`${KPI.powerDemand} kW`, status:'warn', note:'↑ 12% peak', accent:'#a78bfa' },
];
const statusColor = { ok:'#22c55e', warn:'#f59e0b' };

function LightBar({ room }) {
  const pct = room.light;
  const barColor = pct === 0 ? '#1e2a3a' : pct > 80
    ? 'linear-gradient(90deg,#1a6fd4,#60b4ff)'
    : 'linear-gradient(90deg,#854f0b,#f59e0b)';
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
      <span style={{ fontSize:11, color:'#3d6a99', width:82, flexShrink:0 }}>{room.name}</span>
      <div style={{ flex:1, height:5, background:'rgba(30,100,200,.1)', borderRadius:3, overflow:'hidden' }}>
        <div style={{ width:`${pct}%`, height:'100%', borderRadius:3, background:barColor, transition:'width .3s' }}/>
      </div>
      <span style={{ fontSize:11, color:pct===0?'#2d4a6a':'#7aabdc', width:32, textAlign:'right', fontFamily:"'IBM Plex Mono',monospace" }}>
        {pct===0?'Off':`${pct}%`}
      </span>
    </div>
  );
}

export default function HvacLightPanel() {
  return (
    <div style={{
      background:'#061223', border:'1px solid rgba(30,100,200,.15)',
      borderRadius:12, padding:14, display:'flex', flexDirection:'column', gap:14,
    }}>
      {/* Environment Overview */}
      <div>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>
            Environment overview
          </span>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
          {ENV.map(e => (
            <div key={e.label} style={{
              background:'rgba(4,14,30,.6)', border:'1px solid rgba(30,100,200,.1)',
              borderRadius:8, padding:'9px 11px',
              borderTop:`2px solid ${e.accent}22`,
            }}>
              <div style={{ fontSize:9, color:'#2d4a6a', textTransform:'uppercase', letterSpacing:.4, marginBottom:3 }}>
                {e.label}
              </div>
              <div style={{ fontSize:14, fontWeight:500, color:'#b8d4f0', fontFamily:"'IBM Plex Mono',monospace" }}>
                {e.value}
              </div>
              <div style={{ fontSize:9, marginTop:2, color:statusColor[e.status] }}>{e.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Lighting Zones */}
      <div style={{ borderTop:'1px solid rgba(30,100,200,.08)', paddingTop:12 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
          <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>
            Lighting zones
          </span>
          <span style={{ fontSize:10, color:'#f59e0b', background:'rgba(245,158,11,.08)', border:'1px solid rgba(245,158,11,.2)', padding:'2px 8px', borderRadius:8 }}>
            5 on
          </span>
        </div>
        {ROOMS.map(r => <LightBar key={r.id} room={r}/>)}
      </div>
    </div>
  );
}
