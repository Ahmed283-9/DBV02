import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Thermometer,
  Droplets,
  Wind,
  Lock,
  Unlock,
  Lightbulb,
  Calendar,
  AlertCircle,
  Loader2,
  Layers,
  Users,
  Clock,
  Zap,
  Wifi,
  WifiOff,
} from 'lucide-react';

const API_HOST = 'campusweb-fsfqerb9aqbca6c0.italynorth-01.azurewebsites.net';
const API_BASE = `https://${API_HOST}/api`;
const WS_BASE = `wss://${API_HOST}/api`;

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const co2Color = (v) => (v > 1000 ? '#ef4444' : v > 800 ? '#f59e0b' : '#22c55e');
const tempColor = (v) => (v > 24 ? '#f59e0b' : v < 20 ? '#60b4ff' : '#22c55e');

function authHeaders(json = false) {
  const token = localStorage.getItem('token');
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Backend serializes inconsistently (camelCase vs PascalCase) depending on endpoint —
// this picks whichever key is present so the UI doesn't care which one shows up.
function pick(obj, ...keys) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

const s = {
  page: { minHeight: '100vh', background: '#04122a', padding: '20px 24px', color: '#ddeeff', fontFamily: "'Sora',sans-serif" },
  back: { display: 'flex', alignItems: 'center', gap: 8, color: '#3d6a99', fontSize: 14, cursor: 'pointer', marginBottom: 20, background: 'none', border: 'none', width: 'fit-content', fontFamily: "'Sora',sans-serif" },
  hd: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  title: { fontSize: 24, fontWeight: 600, color: '#ddeeff', marginBottom: 4 },
  subRow: { display: 'flex', alignItems: 'center', gap: 14, fontSize: 14, color: '#3d6a99' },
  badge: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#5fb8e8', background: 'rgba(14,165,233,.1)', border: '1px solid rgba(14,165,233,.25)', borderRadius: 20, padding: '3px 12px' },
  liveBadge: (on) => ({
    display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600,
    color: on ? '#22c55e' : '#f59e0b',
    background: on ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)',
    border: `1px solid ${on ? 'rgba(34,197,94,.3)' : 'rgba(245,158,11,.3)'}`,
    borderRadius: 20, padding: '5px 12px', flexShrink: 0,
  }),

  bigGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 16 },
  sensorCard: (accent) => ({ background: '#0a1a2e', border: '1px solid rgba(30,100,200,.15)', borderRadius: 12, padding: '16px', borderTop: `2px solid ${accent}` }),
  sLabel: { fontSize: 12, color: '#3d6a99', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 8 },
  sVal: { fontSize: 30, fontWeight: 500, fontFamily: "'IBM Plex Mono',monospace", marginBottom: 4 },
  sStatus: { fontSize: 12 },
  sMeta: { fontSize: 11, color: '#2d4a6a', marginTop: 6 },

  midGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 },
  hvacRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid rgba(30,100,200,.07)' },
  hvacLabel: { fontSize: 13, color: '#5b9bd5' },
  hvacVal: { fontSize: 13, color: '#b8d4f0', fontFamily: "'IBM Plex Mono',monospace" },

  controlGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 },
  controlCard: { background: '#061223', border: '1px solid rgba(30,100,200,.15)', borderRadius: 12, padding: '16px' },
  controlHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  controlLabel: { fontSize: 13, fontWeight: 500, color: '#6a9ac4', textTransform: 'uppercase', letterSpacing: .5, display: 'flex', alignItems: 'center', gap: 7 },

  lockToggleRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  lockStatusText: (locked) => ({ fontSize: 15, fontWeight: 500, color: locked ? '#22c55e' : '#f59e0b' }),
  toggleSwitch: (on) => ({
    width: 46, height: 26, borderRadius: 14, position: 'relative', cursor: 'pointer',
    background: on ? 'linear-gradient(135deg, #0ea5e9, #1a6fd4)' : '#0d2040',
    border: `1px solid ${on ? 'rgba(14,165,233,.4)' : 'rgba(30,100,200,.25)'}`,
    transition: 'all .2s',
  }),
  toggleKnob: (on) => ({
    position: 'absolute', top: 2, left: on ? 22 : 2,
    width: 20, height: 20, borderRadius: '50%', background: 'white',
    transition: 'left .2s', boxShadow: '0 1px 4px rgba(0,0,0,.4)',
  }),

  lightRow: { display: 'flex', alignItems: 'center', gap: 12 },
  lightSlider: { flex: 1, accentColor: '#f59e0b', cursor: 'pointer' },
  lightValue: { fontSize: 18, fontFamily: "'IBM Plex Mono',monospace", color: '#fcd34d', width: 50, textAlign: 'right' },

  savingHint: { fontSize: 12, color: '#2d4a6a', marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 },

  scheduleCard: { background: '#061223', border: '1px solid rgba(30,100,200,.15)', borderRadius: 12, padding: '16px' },
  panelTitle: { fontSize: 13, fontWeight: 500, color: '#6a9ac4', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 },
  dayBlock: { marginBottom: 16 },
  dayHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 },
  dayName: { fontSize: 14, fontWeight: 600, color: '#4a7aa8' },
  dayLine: { flex: 1, height: 1, background: 'rgba(30,100,200,.1)' },
  classRow: { display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 12px', borderRadius: 8, background: 'rgba(26,111,212,.05)', marginBottom: 7, borderLeft: '2px solid #1a6fd4' },
  classTime: { fontSize: 12, color: '#2d4a6a', width: 104, flexShrink: 0, fontFamily: "'IBM Plex Mono',monospace", paddingTop: 2 },
  classDate: { fontSize: 12, color: '#4a7aa8', fontWeight: 500, marginBottom: 3 },
  classHours: { fontSize: 12, color: '#2d4a6a', fontFamily: "'IBM Plex Mono',monospace" },
  className: { fontSize: 14, fontWeight: 500, color: '#b8d4f0' },
  classMeta: { fontSize: 12, color: '#3d6a99', marginTop: 3 },
  typeBadge: (type) => ({
    fontSize: 11, padding: '2px 9px', borderRadius: 10, marginLeft: 8,
    background: type === 'Lab' ? 'rgba(168,85,247,.12)' : type === 'Tutorial' ? 'rgba(245,158,11,.12)' : 'rgba(14,165,233,.12)',
    color: type === 'Lab' ? '#c4b5fd' : type === 'Tutorial' ? '#fcd34d' : '#7dd3fc',
    border: `1px solid ${type === 'Lab' ? 'rgba(168,85,247,.25)' : type === 'Tutorial' ? 'rgba(245,158,11,.25)' : 'rgba(14,165,233,.25)'}`,
  }),
  emptyDay: { fontSize: 13, color: '#2d4a6a', padding: '4px 0' },

  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 14, color: '#3d6a99' },
  spinner: { width: 28, height: 28, border: '2px solid rgba(30,100,200,.2)', borderTop: '2px solid #1a6fd4', borderRadius: '50%', animation: 'detail-spin 0.9s linear infinite' },
  errorBox: { background: 'rgba(220,38,38,.08)', border: '1px solid rgba(220,38,38,.2)', borderRadius: 10, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#fca5a5', marginBottom: 16 },
};

function ClassRow({ item }) {
  const start = item.startTime?.slice(11, 16) || item.time?.split('-')[0] || '';
  const end = item.endTime?.slice(11, 16) || item.time?.split('-')[1] || '';

  let dateLabel = '';
  if (item.startTime) {
    const d = new Date(item.startTime);
    if (!Number.isNaN(d.getTime())) {
      dateLabel = d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
    }
  }

  return (
    <div style={s.classRow}>
      <div style={s.classTime}>
        {dateLabel && <div style={s.classDate}>{dateLabel}</div>}
        <div style={s.classHours}>{start}{end ? `–${end}` : ''}</div>
      </div>
      <div style={{ flex: 1 }}>
        <div style={s.className}>
          {item.courseName || 'Untitled'}
          {item.type && <span style={s.typeBadge(item.type)}>{item.type}</span>}
        </div>
        <div style={s.classMeta}>
          {item.instructorName || 'Unassigned instructor'}
          {item.secondInstructorName ? `, ${item.secondInstructorName}` : ''}
        </div>
      </div>
    </div>
  );
}

export default function RoomDetail() {
  const { id } = useParams();
  const nav = useNavigate();

  const [room, setRoom] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [hvac, setHvac] = useState(null);       // temp/humidity/co2 — pushed via Energy WS
  const [energy, setEnergy] = useState(null);   // cooling/heating/lights kW — pushed via Energy WS
  const [control, setControl] = useState(null); // setpoints + fan speed — pushed via HVAControl WS
  const [status, setStatus] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [lockBusy, setLockBusy] = useState(false);
  const [lightBusy, setLightBusy] = useState(false);
  const [lightValue, setLightValue] = useState(0);

  const statusSocketRef = useRef(null);
  const energySocketRef = useRef(null);
  const controlSocketRef = useRef(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomRes, scheduleRes, statusRes] = await Promise.all([
        fetch(`${API_BASE}/Rooms/${id}`, { headers: authHeaders() }),
        fetch(`${API_BASE}/Schedules/room/${id}`, { headers: authHeaders() }),
        fetch(`${API_BASE}/RoomStatus/GetByRoomId/${id}`, { headers: authHeaders() }),
      ]);

      if (!roomRes.ok) throw new Error(`Failed to load room (HTTP ${roomRes.status})`);
      const roomData = await roomRes.json();
      setRoom(roomData);

      const scheduleData = scheduleRes.ok ? await scheduleRes.json() : [];
      setSchedule(Array.isArray(scheduleData) ? scheduleData : []);

      // Initial snapshot — live updates afterward come from the RoomStatus WS
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setStatus(statusData);
        const initialLight = pick(statusData, 'lightning', 'Lightning');
        setLightValue(typeof initialLight === 'number' ? initialLight : 0);
      }
    } catch (err) {
      setError(err.message || 'Could not load this room.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // --- Live WebSocket feeds: room status, energy/sensors, HVAC control ---
  useEffect(() => {
    if (!id) return;

    let openCount = 0;
    const markOpen = () => { openCount += 1; setWsConnected(true); };
    const markClose = () => { openCount = Math.max(0, openCount - 1); if (openCount === 0) setWsConnected(false); };

    // Global room-status feed — filter to this room only
    const statusSocket = new WebSocket(`${WS_BASE}/RoomStatus/ws`);
    statusSocketRef.current = statusSocket;
    statusSocket.onopen = markOpen;
    statusSocket.onclose = markClose;
    statusSocket.onerror = markClose;
    statusSocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const roomId = pick(data, 'roomId', 'RoomId');
        if (String(roomId) !== String(id)) return;
        const doorLock = pick(data, 'doorLock', 'DoorLock');
        const lightning = pick(data, 'lightning', 'Lightning');
        setStatus((prev) => ({ ...prev, doorLock, lightning }));
        if (typeof lightning === 'number') setLightValue(lightning);
      } catch (_) {
        // ignore malformed frame
      }
    };

    // Per-room energy + sensor feed (temp/humidity/co2/cooling/heating/lights kW)
    const energySocket = new WebSocket(`${WS_BASE}/Energy/ws/${id}`);
    energySocketRef.current = energySocket;
    energySocket.onopen = markOpen;
    energySocket.onclose = markClose;
    energySocket.onerror = markClose;
    energySocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setHvac({
          temperature: pick(data, 'temperature', 'Temperature'),
          humidity: pick(data, 'humidity', 'Humidity'),
          co2: pick(data, 'co2', 'CO2', 'cO2') ?? 0,
          dateTime: pick(data, 'dateTime', 'DateTime') || new Date().toISOString(),
        });
        setEnergy({
          coolingEnergy: pick(data, 'coolingEnergy', 'CoolingEnergy'),
          heatingEnergy: pick(data, 'heatingEnergy', 'HeatingEnergy'),
          lightsEnergy: pick(data, 'lightsEnergy', 'LightsEnergy'),
        });
      } catch (_) {
        // ignore malformed frame
      }
    };

    // Per-room HVAC control feed (setpoints + fan speed)
    const controlSocket = new WebSocket(`${WS_BASE}/HVAControl/ws/${id}`);
    controlSocketRef.current = controlSocket;
    controlSocket.onopen = markOpen;
    controlSocket.onclose = markClose;
    controlSocket.onerror = markClose;
    controlSocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setControl({
          coolingSetPoint: pick(data, 'coolingSetPoint', 'CoolingSetPoint'),
          heatingSetPoint: pick(data, 'heatingSetPoint', 'HeatingSetPoint'),
          fanSpeed: pick(data, 'fanSpeed', 'FanSpeed'),
        });
      } catch (_) {
        // ignore malformed frame
      }
    };

    return () => {
      statusSocket.close();
      energySocket.close();
      controlSocket.close();
    };
  }, [id]);

  const scheduleByDay = useMemo(() => {
    const map = {};
    for (const item of schedule) {
      const day = item.day || 'Unspecified';
      if (!map[day]) map[day] = [];
      map[day].push(item);
    }
    for (const day of Object.keys(map)) {
      map[day].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
    }
    return map;
  }, [schedule]);

  const orderedDays = useMemo(() => {
    const present = Object.keys(scheduleByDay);
    return DAY_ORDER.filter((d) => present.includes(d)).concat(
      present.filter((d) => !DAY_ORDER.includes(d))
    );
  }, [scheduleByDay]);

  const toggleLock = async () => {
    if (!status) return;
    const next = !status.doorLock;
    setLockBusy(true);
    try {
      const res = await fetch(`${API_BASE}/RoomStatus/ChangeDoorLock/${id}`, {
        method: 'PATCH',
        headers: authHeaders(true),
        body: JSON.stringify({ doorLock: next }),
      });
      if (!res.ok) throw new Error(`Failed to update lock (HTTP ${res.status})`);
      setStatus((prev) => ({ ...prev, doorLock: next }));
    } catch (err) {
      setError(err.message || 'Could not update door lock.');
    } finally {
      setLockBusy(false);
    }
  };

  const commitLight = async (value) => {
    setLightBusy(true);
    try {
      const res = await fetch(`${API_BASE}/RoomStatus/ChangeLightning/${id}`, {
        method: 'PATCH',
        headers: authHeaders(true),
        body: JSON.stringify({ lightning: value }),
      });
      if (!res.ok) throw new Error(`Failed to update lighting (HTTP ${res.status})`);
      setStatus((prev) => ({ ...prev, lightning: value }));
    } catch (err) {
      setError(err.message || 'Could not update lighting.');
    } finally {
      setLightBusy(false);
    }
  };

  if (loading) {
    return (
      <div style={s.page}>
        <button style={s.back} onClick={() => nav('/rooms')}><ArrowLeft size={14} /> Back to rooms</button>
        <div style={s.center}>
          <div style={s.spinner} />
          <span style={{ fontSize: 14 }}>Loading room…</span>
        </div>
        <style>{`@keyframes detail-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!room) {
    return (
      <div style={s.page}>
        <button style={s.back} onClick={() => nav('/rooms')}><ArrowLeft size={14} /> Back to rooms</button>
        <div style={s.errorBox}>
          <AlertCircle size={16} />
          <span>{error || 'Room not found.'}</span>
        </div>
      </div>
    );
  }

  const sensors = hvac
    ? [
        { label: 'Temperature', value: `${hvac.temperature}°C`, color: tempColor(hvac.temperature), icon: <Thermometer size={16} /> },
        { label: 'Humidity', value: `${hvac.humidity}%`, color: '#60b4ff', icon: <Droplets size={16} /> },
        { label: 'CO₂ level', value: `${hvac.co2} ppm`, color: co2Color(hvac.co2), icon: <Wind size={16} /> },
      ]
    : [];

  return (
    <div style={s.page}>
      <style>{`@keyframes detail-spin { to { transform: rotate(360deg); } }`}</style>

      <button style={s.back} onClick={() => nav('/rooms')}><ArrowLeft size={14} /> Back to rooms</button>

      {error && (
        <div style={s.errorBox}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div style={s.hd}>
        <div>
          <div style={s.title}>{room.roomName}</div>
          <div style={s.subRow}>
            <span style={s.badge}><Layers size={13} /> Floor {room.floor}</span>
            <span style={s.badge}><Users size={13} /> Capacity {room.capacity}</span>
          </div>
        </div>
        <span style={s.liveBadge(wsConnected)}>
          {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {wsConnected ? 'Live' : 'Connecting…'}
        </span>
      </div>

      {sensors.length > 0 ? (
        <div style={s.bigGrid}>
          {sensors.map((sen) => (
            <div key={sen.label} style={s.sensorCard(sen.color)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={s.sLabel}>{sen.label}</span>
                <span style={{ color: sen.color }}>{sen.icon}</span>
              </div>
              <div style={{ ...s.sVal, color: sen.color }}>{sen.value}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ ...s.errorBox, background: 'rgba(30,100,200,.05)', border: '1px solid rgba(30,100,200,.15)', color: '#3d6a99' }}>
          <Wind size={15} />
          <span>{wsConnected ? 'Waiting for sensor data…' : 'Connecting to live sensor feed…'}</span>
        </div>
      )}

      <div style={s.midGrid}>
        <div style={s.scheduleCard}>
          <div style={s.panelTitle}><Zap size={13} /> Energy Usage</div>
          {energy ? (
            <>
              <div style={s.hvacRow}><span style={s.hvacLabel}>Cooling</span><span style={{ ...s.hvacVal, color: '#60b4ff' }}>{energy.coolingEnergy?.toFixed?.(2) ?? '—'} kW</span></div>
              <div style={s.hvacRow}><span style={s.hvacLabel}>Heating</span><span style={{ ...s.hvacVal, color: '#f59e0b' }}>{energy.heatingEnergy?.toFixed?.(2) ?? '—'} kW</span></div>
              <div style={{ ...s.hvacRow, borderBottom: 'none' }}><span style={s.hvacLabel}>Lights</span><span style={{ ...s.hvacVal, color: '#fcd34d' }}>{energy.lightsEnergy?.toFixed?.(2) ?? '—'} kW</span></div>
            </>
          ) : (
            <div style={s.emptyDay}>{wsConnected ? 'Waiting for energy data…' : 'Connecting…'}</div>
          )}
        </div>

        <div style={s.scheduleCard}>
          <div style={s.panelTitle}><Thermometer size={13} /> HVAC Control</div>
          {control ? (
            <>
              <div style={s.hvacRow}><span style={s.hvacLabel}>Cooling setpoint</span><span style={s.hvacVal}>{control.coolingSetPoint?.toFixed?.(1) ?? '—'}°C</span></div>
              <div style={s.hvacRow}><span style={s.hvacLabel}>Heating setpoint</span><span style={s.hvacVal}>{control.heatingSetPoint?.toFixed?.(1) ?? '—'}°C</span></div>
              <div style={{ ...s.hvacRow, borderBottom: 'none' }}><span style={s.hvacLabel}>Fan speed</span><span style={s.hvacVal}>{control.fanSpeed?.toFixed?.(0) ?? '—'}%</span></div>
            </>
          ) : (
            <div style={s.emptyDay}>{wsConnected ? 'Waiting for control data…' : 'Connecting…'}</div>
          )}
        </div>
      </div>

      <div style={s.controlGrid}>
        <div style={s.controlCard}>
          <div style={s.controlHead}>
            <span style={s.controlLabel}>{status?.doorLock ? <Lock size={13} /> : <Unlock size={13} />} Door Lock</span>
          </div>
          <div style={s.lockToggleRow}>
            <span style={s.lockStatusText(status?.doorLock)}>
              {status ? (status.doorLock ? 'Locked' : 'Unlocked') : 'Unknown'}
            </span>
            <div
              style={s.toggleSwitch(status?.doorLock)}
              onClick={() => !lockBusy && status && toggleLock()}
            >
              <div style={s.toggleKnob(status?.doorLock)} />
            </div>
          </div>
          {lockBusy && (
            <div style={s.savingHint}><Loader2 size={11} style={{ animation: 'detail-spin .8s linear infinite' }} /> Updating…</div>
          )}
        </div>

        <div style={s.controlCard}>
          <div style={s.controlHead}>
            <span style={s.controlLabel}><Lightbulb size={13} /> Lighting</span>
          </div>
          <div style={s.lightRow}>
            <input
              type="range"
              min="0"
              max="100"
              value={lightValue}
              onChange={(e) => setLightValue(Number(e.target.value))}
              onMouseUp={(e) => commitLight(Number(e.target.value))}
              onTouchEnd={(e) => commitLight(Number(e.target.value))}
              style={s.lightSlider}
              disabled={!status}
            />
            <span style={s.lightValue}>{lightValue}%</span>
          </div>
          {lightBusy && (
            <div style={s.savingHint}><Loader2 size={11} style={{ animation: 'detail-spin .8s linear infinite' }} /> Updating…</div>
          )}
        </div>
      </div>

      <div style={s.scheduleCard}>
        <div style={s.panelTitle}><Calendar size={13} /> Weekly Schedule</div>
        {orderedDays.length === 0 ? (
          <div style={s.emptyDay}>No classes scheduled for this room.</div>
        ) : (
          orderedDays.map((day) => (
            <div key={day} style={s.dayBlock}>
              <div style={s.dayHeader}>
                <span style={s.dayName}>{day}</span>
                <div style={s.dayLine} />
                <span style={{ fontSize: 12, color: '#2d4a6a' }}>
                  <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {scheduleByDay[day].length} class{scheduleByDay[day].length !== 1 ? 'es' : ''}
                </span>
              </div>
              {scheduleByDay[day].map((item) => (
                <ClassRow key={item.id} item={item} />
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}