import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const co2Color = v => v > 1000 ? '#ef4444' : v > 800 ? '#f59e0b' : '#22c55e';
const tempColor = v => v > 24 ? '#f59e0b' : v < 20 ? '#60b4ff' : '#22c55e';

const ALL_ROOMS = [
  // Floor 1
  { id:'lobby',    name:'Lobby',        floor:1, temp:23, humidity:50, co2:520,  hvac:'Cooling',    light:75,  occupied:true  },
  { id:'lab1',     name:'Lab 101',      floor:1, temp:21, humidity:45, co2:610,  hvac:'Cooling',    light:90,  occupied:true  },
  { id:'office1',  name:'Office 102',   floor:1, temp:22, humidity:48, co2:480,  hvac:'Standby',    light:60,  occupied:true  },
  // Floor 2
  { id:'210d',     name:'Room 210D',    floor:2, temp:22.1, humidity:47, co2:812, hvac:'Cooling',   light:88,  occupied:true  },
  { id:'211',      name:'Room 211',     floor:2, temp:24.3, humidity:52, co2:940, hvac:'Idle',      light:60,  occupied:true  },
  { id:'212',      name:'Room 212',     floor:2, temp:26,   humidity:44, co2:610, hvac:'Standby',   light:0,   occupied:false },
  { id:'halla',    name:'Conf. Hall A', floor:2, temp:21.8, humidity:56, co2:1120,hvac:'Cooling',   light:100, occupied:true  },
  // Floor 3
  { id:'301',      name:'Room 301',     floor:3, temp:20.5, humidity:42, co2:450, hvac:'Standby',   light:0,   occupied:false },
  { id:'lab3',     name:'Lab 302',      floor:3, temp:21.2, humidity:46, co2:580, hvac:'Cooling',   light:70,  occupied:true  },
  { id:'hall3',    name:'Lecture Hall', floor:3, temp:23.5, humidity:51, co2:780, hvac:'Ventilating',light:85, occupied:true  },
];

const FLOORS = [1,2,3];

const s = {
  page: { minHeight:'100vh', background:'#04122a', padding:'20px 24px', color:'#ddeeff', fontFamily:"'Sora',sans-serif" },
  back: { display:'flex', alignItems:'center', gap:8, color:'#3d6a99', fontSize:12, cursor:'pointer', marginBottom:20, background:'none', border:'none', width:'fit-content' },
  title: { fontSize:20, fontWeight:500, color:'#ddeeff', marginBottom:4 },
  sub: { fontSize:12, color:'#3d6a99', marginBottom:20 },
  floorHeader: { fontSize:12, fontWeight:500, color:'#4a7aa8', textTransform:'uppercase', letterSpacing:.8, marginBottom:10, marginTop:20, display:'flex', alignItems:'center', gap:8 },
  floorLine: { flex:1, height:1, background:'rgba(30,100,200,.12)' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:10 },
  card: (occupied) => ({
    background:'#061223',
    border:`1px solid ${occupied?'rgba(26,111,212,.28)':'rgba(30,100,200,.1)'}`,
    borderRadius:10, padding:'12px 14px', cursor:'pointer',
    transition:'border-color .15s, background .15s',
    animation:'fadeUp .35s both',
  }),
};

function RoomCard({ room, delay }) {
  const nav = useNavigate();
  return (
    <div
      style={{ ...s.card(room.occupied), animationDelay:`${delay}ms` }}
      onClick={() => nav(`/room/${room.id}`)}
      onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(26,111,212,.5)'; e.currentTarget.style.background='#0d2040'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor=room.occupied?'rgba(26,111,212,.28)':'rgba(30,100,200,.1)'; e.currentTarget.style.background='#061223'; }}
    >
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
        <span style={{ fontSize:13, fontWeight:500, color:'#b8d4f0' }}>{room.name}</span>
        <span style={{
          width:8, height:8, borderRadius:'50%', marginTop:3,
          background:room.occupied?'#22c55e':'#374151',
          boxShadow:room.occupied?'0 0 6px #22c55e88':'none',
          display:'block', flexShrink:0,
        }}/>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px 10px' }}>
        {[
          { l:'Temp',     v:`${room.temp}°C`,      c:tempColor(room.temp) },
          { l:'Humidity', v:`${room.humidity}%`,   c:'#b8d4f0' },
          { l:'CO₂',      v:`${room.co2} ppm`,     c:co2Color(room.co2) },
          { l:'HVAC',     v:room.hvac,              c:{Cooling:'#60b4ff',Heating:'#fcd34d',Ventilating:'#c4b5fd',Standby:'#374151',Idle:'#f59e0b'}[room.hvac]||'#b8d4f0' },
        ].map(d => (
          <div key={d.l}>
            <div style={{ fontSize:9, color:'#2d4a6a', textTransform:'uppercase', letterSpacing:.3 }}>{d.l}</div>
            <div style={{ fontSize:12, fontWeight:500, color:d.c, fontFamily:"'IBM Plex Mono',monospace" }}>{d.v}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize:9, color:'#1a3a5c', marginTop:8, textAlign:'right' }}>tap for details →</div>
    </div>
  );
}

export default function RoomsPage() {
  const nav = useNavigate();
  const activeCount = ALL_ROOMS.filter(r=>r.occupied).length;

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => nav('/')}><ArrowLeft size={14}/> Back to dashboard</button>
      <div style={s.title}>All Rooms</div>
      <div style={s.sub}>
        {ALL_ROOMS.length} rooms across 3 floors · {activeCount} currently active
      </div>

      {FLOORS.map(floor => {
        const rooms = ALL_ROOMS.filter(r => r.floor === floor);
        return (
          <div key={floor}>
            <div style={s.floorHeader}>
              <span>Floor {floor}</span>
              <div style={s.floorLine}/>
              <span style={{ fontSize:10, color:'#2d4a6a' }}>{rooms.filter(r=>r.occupied).length}/{rooms.length} active</span>
            </div>
            <div style={s.grid}>
              {rooms.map((r, i) => <RoomCard key={r.id} room={r} delay={i*60}/>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
