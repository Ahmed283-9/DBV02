import React from 'react';
import { MEETINGS } from '../data';

const statusStyle = {
  done:     { bc:'rgba(30,100,200,.08)', barBg:'rgba(30,100,200,.1)', tc:'#2d4a6a', barC:'rgba(30,100,200,.2)' },
  active:   { bc:'rgba(26,111,212,.1)',  barBg:'rgba(26,111,212,.08)', tc:'#b8d4f0', barC:'#1a6fd4' },
  next:     { bc:'rgba(14,165,233,.07)', barBg:'rgba(14,165,233,.06)', tc:'#93c5fd', barC:'#0ea5e9' },
  upcoming: { bc:'rgba(30,100,200,.05)', barBg:'rgba(30,100,200,.03)', tc:'#2d4a6a', barC:'rgba(30,100,200,.15)' },
};

export default function SchedulePanel() {
  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, padding:14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <span style={{ fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 }}>Meeting schedule</span>
        <span style={{ fontSize:10, color:'#3d6a99' }}>Today · {MEETINGS.length} events</span>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {MEETINGS.map((m, i) => {
          const s = statusStyle[m.status];
          return (
            <div key={i} style={{ display:'flex', gap:10, alignItems:'stretch' }}>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2, width:36, flexShrink:0 }}>
                <span style={{ fontSize:10, color:'#2d4a6a', fontFamily:"'IBM Plex Mono',monospace", whiteSpace:'nowrap' }}>{m.time}</span>
                <div style={{ width:2, flex:1, background:s.barC, borderRadius:1 }}/>
              </div>
              <div style={{ flex:1, padding:'7px 9px', borderRadius:7, background:s.barBg, border:`1px solid ${s.bc}`, borderLeft:`2px solid ${s.barC}` }}>
                <div style={{ fontSize:11, fontWeight:500, color:s.tc, lineHeight:1.3 }}>{m.name}</div>
                <div style={{ display:'flex', justifyContent:'space-between', marginTop:3 }}>
                  <span style={{ fontSize:10, color:'#2d4a6a' }}>{m.room}</span>
                  {m.status === 'active' && (
                    <span style={{ fontSize:9, color:'#22c55e', background:'rgba(34,197,94,.1)', padding:'1px 6px', borderRadius:6 }}>In progress</span>
                  )}
                  {m.status === 'next' && (
                    <span style={{ fontSize:9, color:'#60b4ff', background:'rgba(26,111,212,.1)', padding:'1px 6px', borderRadius:6 }}>Up next</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
