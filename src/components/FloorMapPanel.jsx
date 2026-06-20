import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── Zone Data per Floor ────────────────────────────────────────────────────
// Each zone has an SVG path/shape (matching the architectural floor plan),
// a display name, a color key, and an optional roomId for navigation.

const ZONE_FILL = {
  amber: { fill: 'rgba(217,160,90,0.22)',  stroke: 'rgba(217,160,90,0.55)',  text: '#fcd9a8' },
  gray:  { fill: 'rgba(160,160,170,0.18)', stroke: 'rgba(160,160,170,0.4)',  text: '#cbd5e1' },
  red:   { fill: 'rgba(220,100,110,0.22)', stroke: 'rgba(220,100,110,0.5)',  text: '#fca5a5' },
  blue:  { fill: 'rgba(120,170,220,0.22)', stroke: 'rgba(120,170,220,0.5)',  text: '#93c5fd' },
  green: { fill: 'rgba(140,210,150,0.22)', stroke: 'rgba(140,210,150,0.5)',  text: '#86efac' },
  teal:  { fill: 'rgba(110,200,200,0.22)', stroke: 'rgba(110,200,200,0.5)',  text: '#5eead4' },
  slate: { fill: 'rgba(100,116,139,0.15)', stroke: 'rgba(100,116,139,0.3)',  text: '#94a3b8' },
  dim:   { fill: 'rgba(15,23,42,0.4)',     stroke: 'rgba(45,212,191,0.5)',   text: '#5eead4' },
};

function buildZones(roomMap) {
  return [
    // Auditorium — large L-shaped block top-left, with stair notch
    {
      id: 'auditorium', name: 'Auditorium', color: 'amber', roomId: roomMap.auditorium,
      path: 'M60 30 L60 195 L40 195 L40 235 L270 235 L270 195 L275 195 L275 30 Z',
      label: [155, 115],
    },
    // Stair (non-clickable, inside auditorium notch)
    {
      id: 'stairW', name: 'Stair', color: 'slate',
      path: 'M40 195 L80 195 L80 250 L40 250 Z',
      label: [60, 226], sub: true,
    },
    // Adv. Mfg. Lab — gray center block
    {
      id: 'mfglab', name: 'Adv. Mfg. Lab', color: 'gray', roomId: roomMap.mfglab,
      path: 'M300 35 L420 35 L420 195 L425 195 L425 215 L300 215 Z',
      label: [362, 125],
    },
    // Shop — pink/red block with notch at bottom
    {
      id: 'shop', name: 'Shop', color: 'red', roomId: roomMap.shop,
      path: 'M425 35 L590 35 L590 185 L455 185 L455 215 L425 215 Z',
      label: [505, 110],
    },
    // 12 Grad WS — blue block top right
    {
      id: 'gradws', name: '12 Grad WS', color: 'blue', roomId: roomMap.gradws,
      path: 'M595 35 L645 35 L645 130 L595 130 Z',
      label: [620, 85], fontSize: 11,
    },
    // Vending (non-clickable)
    {
      id: 'vending', name: 'Vending', color: 'slate',
      path: 'M600 155 L640 155 L640 205 L600 205 Z',
      label: [620, 180], sub: true,
    },
    // Stair E (non-clickable)
    {
      id: 'stairE', name: 'Stair', color: 'slate',
      path: 'M600 210 L640 210 L640 250 L600 250 Z',
      label: [620, 232], sub: true,
    },

    // Bottom row: Learning Community
    {
      id: 'learning', name: 'Learning Community', color: 'green', roomId: roomMap.learning,
      path: 'M38 280 L233 280 L233 380 L38 380 Z',
      label: [135, 332],
    },
    // TA Collaboration
    {
      id: 'tacollab', name: 'TA Collaboration', color: 'teal', roomId: roomMap.tacollab,
      path: 'M238 280 L303 280 L303 380 L238 380 Z',
      label: [270, 332], fontSize: 11,
    },
    // Classroom
    {
      id: 'classroom', name: 'Classroom', color: 'amber', roomId: roomMap.classroom,
      path: 'M308 278 L423 278 L423 393 L308 393 Z',
      label: [365, 335],
    },
    // Stair (vertical, between Classroom and Computer Lab)
    {
      id: 'stairMid', name: 'Stair', color: 'slate',
      path: 'M423 345 L443 345 L443 393 L423 393 Z',
      label: [433, 375], sub: true, vertical: true,
    },
    // Computer Lab — L-shaped block with notch at bottom-left
    {
      id: 'complab', name: 'Computer Lab', color: 'red', roomId: roomMap.complab,
      path: 'M448 278 L575 278 L575 415 L480 415 L480 393 L448 393 Z',
      label: [520, 345],
    },
    // Lobby — "YOU ARE HERE"
    {
      id: 'lobby', name: 'Lobby', color: 'dim', roomId: roomMap.lobby, here: true,
      path: 'M580 280 L645 280 L645 380 L580 380 Z',
      label: [612, 350],
    },
  ];
}

// Per-floor room ID mapping (real D-block rooms tied to each zone)
const FLOOR_ROOM_MAP = {
  1: { auditorium:'d203', mfglab:'d105', shop:'d106', gradws:'d104', learning:'d112', tacollab:'d113', classroom:'d114', complab:'d115', lobby:'d119' },
  2: { auditorium:'d203', mfglab:'d205', shop:'d206', gradws:'d204', learning:'d212', tacollab:'d213', classroom:'d214', complab:'d215', lobby:'d219' },
  3: { auditorium:'d303', mfglab:'d305', shop:'d306', gradws:'d304', learning:'d312', tacollab:'d313', classroom:'d314', complab:'d315', lobby:'d319' },
};

const FLOOR_LABELS = { 1: 'Floor 1', 2: 'Floor 2', 3: 'Floor 3' };

// ─── Zone Shape Component ──────────────────────────────────────────────────
function ZoneShape({ zone }) {
  const nav = useNavigate();
  const c = ZONE_FILL[zone.color] || ZONE_FILL.slate;
  const clickable = !!zone.roomId;

  return (
    <g
      onClick={() => clickable && nav(`/room/${zone.roomId}`)}
      style={{ cursor: clickable ? 'pointer' : 'default' }}
      onMouseEnter={e => { if (clickable) e.currentTarget.style.filter = 'brightness(1.3)'; }}
      onMouseLeave={e => { if (clickable) e.currentTarget.style.filter = 'brightness(1)'; }}
    >
      <path
        d={zone.path}
        fill={c.fill}
        stroke={c.stroke}
        strokeWidth={zone.here ? 1.5 : 1}
        strokeDasharray={zone.here ? '5 4' : undefined}
      />
      {zone.here ? (
        <>
          <text x={zone.label[0]} y={zone.label[1] - 14} textAnchor="middle" fontSize={9}
            fontFamily="'IBM Plex Mono',monospace" fill="#2dd4bf" letterSpacing="1.5">
            YOU ARE HERE
          </text>
          <circle cx={zone.label[0]} cy={zone.label[1] - 2} r="6" fill="rgba(45,212,191,0.25)" stroke="#2dd4bf" strokeWidth="2"/>
          <text x={zone.label[0]} y={zone.label[1] + 18} textAnchor="middle" fontSize={zone.fontSize || 12}
            fontFamily="'Sora',sans-serif" fontWeight="600" fill={c.text}>
            {zone.name}
          </text>
        </>
      ) : zone.vertical ? (
        <text x={zone.label[0]} y={zone.label[1]} textAnchor="middle" fontSize={8}
          fontFamily="'Sora',sans-serif" fill={c.text}
          transform={`rotate(-90 ${zone.label[0]} ${zone.label[1]})`}>
          {zone.name}
        </text>
      ) : (
        <text x={zone.label[0]} y={zone.label[1]} textAnchor="middle"
          fontSize={zone.fontSize || (zone.sub ? 9 : 13)}
          fontFamily="'Sora',sans-serif" fontWeight={zone.sub ? 400 : 600}
          fill={c.text}>
          {zone.name}
        </text>
      )}
    </g>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function FloorMapPanel() {
  const [activeFloor, setActiveFloor] = useState(2);
  const zones = buildZones(FLOOR_ROOM_MAP[activeFloor]);
  const clickableCount = zones.filter(z => z.roomId).length;

  return (
    <div style={{
      background: '#061223',
      border: '1px solid rgba(30,100,200,.15)',
      borderRadius: 12,
      padding: 16,
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
    }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 500, color: '#6a9ac4', textTransform: 'uppercase', letterSpacing: .5 }}>
            Building Map — D Block
          </span>
          <div style={{ display: 'flex', gap: 12, marginTop: 5 }}>
            <span style={{ fontSize: 10, color: '#3d6a99' }}>
              {clickableCount} interactive zones
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, background: 'rgba(4,14,30,0.8)', border: '1px solid rgba(30,100,200,.12)', borderRadius: 10, padding: 3 }}>
          {[1, 2, 3].map(f => (
            <button key={f} onClick={() => setActiveFloor(f)} style={{
              fontSize: 11, fontWeight: 500,
              padding: '5px 14px', borderRadius: 7, border: 'none', cursor: 'pointer',
              background: activeFloor === f ? 'linear-gradient(135deg,rgba(26,111,212,.35),rgba(14,165,233,.22))' : 'transparent',
              color: activeFloor === f ? '#60b4ff' : '#2d4a6a',
              boxShadow: activeFloor === f ? '0 0 12px rgba(26,111,212,.2)' : 'none',
              transition: 'all .15s',
              borderBottom: activeFloor === f ? '1px solid rgba(14,165,233,.4)' : '1px solid transparent',
            }}>
              Floor {f}
            </button>
          ))}
        </div>
      </div>

      {/* ── Floor label strip ── */}
      <div style={{
        background: 'linear-gradient(90deg,rgba(26,111,212,.08),rgba(14,165,233,.04))',
        border: '1px solid rgba(26,111,212,.12)',
        borderRadius: 6, padding: '5px 12px',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1a6fd4', boxShadow: '0 0 8px #1a6fd4aa' }}/>
        <span style={{ fontSize: 10, color: '#5b9bd5', fontFamily: "'IBM Plex Mono', monospace", letterSpacing: .5 }}>
          {FLOOR_LABELS[activeFloor]} · D Building · Canadian International College
        </span>
        <span style={{ marginLeft: 'auto', fontSize: 10, color: '#22c55e', background: 'rgba(34,197,94,.08)', border: '1px solid rgba(34,197,94,.15)', padding: '1px 8px', borderRadius: 6 }}>
          Live
        </span>
      </div>

      {/* ══════════════════════════════════════════════════════
          SVG ARCHITECTURAL FLOOR PLAN (irregular zone shapes)
      ════════════════════════════════════════════════════════════════ */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 680 }}>
          <svg viewBox="0 0 680 430" width="100%" style={{ display: 'block' }}>
            {/* Main corridor divider */}
            <line x1="38" y1="260" x2="645" y2="260" stroke="rgba(30,100,200,0.2)" strokeWidth="1" strokeDasharray="4 4"/>
            <text x="341" y="252" textAnchor="middle" fontSize="9" fontFamily="'IBM Plex Mono',monospace"
              fill="#3d6a99" letterSpacing="3">
              MAIN CORRIDOR
            </text>

            {zones.map(zone => <ZoneShape key={zone.id} zone={zone} />)}
          </svg>
        </div>
      </div>

      {/* ── Legend ── */}
      <div style={{
        display: 'flex', gap: 16, paddingTop: 8,
        borderTop: '1px solid rgba(30,100,200,.08)',
        flexWrap: 'wrap',
      }}>
        {[
          { color: '#fcd9a8', label: 'Shared / event spaces' },
          { color: '#fca5a5', label: 'Shop / Computer Lab' },
          { color: '#86efac', label: 'Learning Community' },
          { color: '#5eead4', label: 'TA Collaboration' },
          { color: '#93c5fd', label: 'Workspaces' },
          { color: '#2dd4bf', label: 'You are here' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: l.color, display: 'inline-block', opacity: .8 }}/>
            <span style={{ fontSize: 10, color: '#3d6a99' }}>{l.label}</span>
          </div>
        ))}
        <span style={{ fontSize: 10, color: '#1a3a5c', marginLeft: 'auto' }}>tap a zone for details →</span>
      </div>
    </div>
  );
}