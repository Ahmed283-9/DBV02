import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ROOMS } from '../data';

const co2Color = (v) => v > 1000 ? '#ef4444' : v > 800 ? '#f59e0b' : '#22c55e';
const tempColor = (v) => v > 24 ? '#f59e0b' : v < 20 ? '#60b4ff' : '#22c55e';

function RoomCard({ room }) {
  const nav = useNavigate();
  return (
    <div
      onClick={() => nav(`/room/${room.id}`)}
      style={{
        background:'#061223', borderRadius:8, padding:'10px 11px', cursor:'pointer',
        border:`1px solid ${room.occupied ? 'rgba(26,111,212,.28)' : 'rgba(30,100,200,.1)'}`,
        transition:'border-color .15s, background .15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(26,111,212,.5)'; e.currentTarget.style.background='#0d2040'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor=room.occupied?'rgba(26,111,212,.28)':'rgba(30,100,200,.1)'; e.currentTarget.style.background='#061223'; }}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
        <span style={{ fontSize:11, fontWeight:500, color:'#b8d4f0' }}>{room.name}</span>
        <span style={{ width:7, height:7, borderRadius:'50%', marginTop:2, background:room.occupied?'#22c55e':'#374151', boxShadow:room.occupied?'0 0 5px #22c55e88':'none' }}/>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'5px 8px' }}>
        {[
          { l:'Temp', v:`${room.temp}°C`, c:tempColor(room.temp) },
          { l:'Humidity', v:`${room.humidity}%`, c:'#b8d4f0' },
          { l:'CO₂', v:`${room.co2} ppm`, c:co2Color(room.co2) },
          { l:'HVAC', v:room.hvac, c:{Cooling:'#60b4ff',Heating:'#fcd34d',Ventilating:'#c4b5fd',Standby:'#374151',Idle:'#f59e0b'}[room.hvac]||'#b8d4f0' },
        ].map(d => (
          <div key={d.l}>
            <div style={{ fontSize:9, color:'#2d4a6a', textTransform:'uppercase', letterSpacing:.3 }}>{d.l}</div>
            <div style={{ fontSize:12, fontWeight:500, color:d.c, fontFamily:"'IBM Plex Mono',monospace" }}>{d.v}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize:9, color:'#1a3a5c', marginTop:6, textAlign:'right' }}>tap for details →</div>
    </div>
  );
}

function FloorCell({ room }) {
  const nav = useNavigate();
  const bg = room.co2 > 1000 ? 'rgba(220,38,38,.12)' : room.occupied ? 'rgba(26,111,212,.1)' : 'rgba(10,26,46,.6)';
  const bc = room.co2 > 1000 ? 'rgba(220,38,38,.4)' : room.occupied ? 'rgba(26,111,212,.35)' : 'rgba(30,100,200,.08)';
  const tc = room.co2 > 1000 ? '#fca5a5' : room.occupied ? '#93c5fd' : '#2d4a6a';
  return (
    <div onClick={() => nav(`/room/${room.id}`)} style={{ background:bg, border:`1px solid ${bc}`, borderRadius:5, padding:'5px 6px', textAlign:'center', flex:1, cursor:'pointer', transition:'opacity .15s' }}
      onMouseEnter={e => e.currentTarget.style.opacity='.75'}
      onMouseLeave={e => e.currentTarget.style.opacity='1'}
    >
      <div style={{ fontSize:9, fontWeight:500, color:tc }}>{room.name.replace('Room ','').replace('Conf. ','')}</div>
      <div style={{ fontSize:9, color:tc, opacity:.75, fontFamily:"'IBM Plex Mono',monospace" }}>{room.temp}°C</div>
      {room.co2 > 1000 && <div style={{ fontSize:8, color:'#fca5a5' }}>CO₂!</div>}
    </div>
  );
}

export default function RoomPanel() {
  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, padding:14, display:'flex', flexDirection:'column', gap:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>Room status</span>
        <span style={{ fontSize:10, color:'#22c55e', background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.2)', padding:'2px 8px', borderRadius:8 }}>Live</span>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
        {ROOMS.slice(0,4).map(r => <RoomCard key={r.id} room={r}/>)}
      </div>
      <div style={{ background:'rgba(4,14,30,.7)', border:'1px solid rgba(30,100,200,.1)', borderRadius:8, padding:'10px' }}>
        <div style={{ fontSize:9, color:'#2d4a6a', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 }}>Floor 2 — live map</div>
        <div style={{ display:'flex', gap:5, marginBottom:5 }}>
          {ROOMS.slice(0,3).map(r => <FloorCell key={r.id} room={r}/>)}
        </div>
        <div style={{ display:'flex', gap:5 }}>
          <div style={{ flex:2 }}><FloorCell room={ROOMS[3]}/></div>
          <div style={{ flex:1 }}><FloorCell room={ROOMS[4]}/></div>
          <div style={{ flex:1 }}><FloorCell room={ROOMS[5]}/></div>
        </div>
      </div>
    </div>
  );
}
