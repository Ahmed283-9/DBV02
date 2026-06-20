import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell } from 'recharts';
import { ENERGY_HOURLY, ENERGY_BY_SYSTEM, KPI } from '../data';

const COLORS_PIE = ['#1a6fd4','#0ea5e9','#7c3aed','#059669','#374151'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.25)', borderRadius:8, padding:'7px 11px' }}>
      <div style={{ fontSize:10, color:'#3d6a99', marginBottom:3 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ fontSize:11, color: p.name==='target' ? '#0ea5e9' : '#60b4ff', fontFamily:"'IBM Plex Mono',monospace" }}>
          {p.value.toFixed(1)} kWh {p.name==='target'?'(ceiling)':''}
        </div>
      ))}
    </div>
  );
};

export default function EnergyPanel() {
  const [view, setView] = useState('hourly');
  const tab = (v) => ({
    fontSize:10, padding:'3px 10px', borderRadius:8, border:'none', cursor:'pointer',
    background: view===v ? 'rgba(26,111,212,.2)' : 'transparent',
    color: view===v ? '#60b4ff' : '#2d4a6a',
  });
  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, padding:14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>Energy consumption</span>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ fontSize:10, color:'#22c55e', background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.2)', padding:'2px 8px', borderRadius:8, fontFamily:"'IBM Plex Mono',monospace" }}>
            {KPI.energyToday} kWh today
          </span>
          <span style={{ fontSize:10, color:'#f59e0b', background:'rgba(245,158,11,.08)', border:'1px solid rgba(245,158,11,.2)', padding:'2px 8px', borderRadius:8 }}>
            Est. {KPI.energyEod} kWh EOD
          </span>
          <button style={tab('hourly')} onClick={() => setView('hourly')}>Hourly</button>
          <button style={tab('system')} onClick={() => setView('system')}>By system</button>
        </div>
      </div>
      {view === 'hourly' ? (
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={ENERGY_HOURLY} margin={{top:4,right:4,bottom:0,left:0}}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1a6fd4" stopOpacity={0.4}/>
                <stop offset="100%" stopColor="#1a6fd4" stopOpacity={0.02}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(30,100,200,.06)" strokeDasharray="4 4"/>
            <XAxis dataKey="h" tick={{fill:'#2d4a6a',fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:'#2d4a6a',fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}`}/>
            <Tooltip content={<CustomTooltip/>}/>
            <ReferenceLine y={3} stroke="#0ea5e9" strokeDasharray="5 4" strokeWidth={1.2}/>
            <Area type="monotone" dataKey="kwh" stroke="#1a6fd4" strokeWidth={2} fill="url(#areaGrad)" name="kwh"/>
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={ENERGY_BY_SYSTEM} margin={{top:4,right:4,bottom:0,left:0}} barSize={28}>
            <CartesianGrid stroke="rgba(30,100,200,.06)" strokeDasharray="4 4" vertical={false}/>
            <XAxis dataKey="name" tick={{fill:'#2d4a6a',fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fill:'#2d4a6a',fontSize:9}} axisLine={false} tickLine={false}/>
            <Tooltip content={<CustomTooltip/>}/>
            <Bar dataKey="kwh" radius={[4,4,0,0]} name="kwh">
              {ENERGY_BY_SYSTEM.map((e,i) => <Cell key={i} fill={COLORS_PIE[i]}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
      <div style={{ display:'flex', gap:14, marginTop:8, flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:4, fontSize:10, color:'#2d4a6a' }}>
          <span style={{ width:8, height:8, borderRadius:2, background:'#1a6fd4', display:'inline-block' }}/>
          kWh consumed
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:4, fontSize:10, color:'#2d4a6a' }}>
          <span style={{ width:12, height:2, borderTop:'2px dashed #0ea5e9', display:'inline-block' }}/>
          Target ceiling (3 kWh/hr)
        </div>
      </div>
    </div>
  );
}
