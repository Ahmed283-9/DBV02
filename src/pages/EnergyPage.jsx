import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Thermometer, Droplets, Wind, Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

// ─── Config ────────────────────────────────────────────────────────────────
const API_URL = 'https://campusweb-fsfqerb9aqbca6c0.italynorth-01.azurewebsites.net/api/Energy';

// ─── API helpers ───────────────────────────────────────────────────────────
const api = {
  getAll:    ()       => fetch(API_URL).then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
  getById:   (id)     => fetch(`${API_URL}/${id}`).then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
  getByRoom: (roomId) => fetch(`${API_URL}/room/${roomId}`).then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
  filter:    (params) => {
    const q = new URLSearchParams();
    if (params.zoneName)  q.set('zoneName',  params.zoneName);
    if (params.startTime) q.set('startTime', params.startTime);
    if (params.endTime)   q.set('endTime',   params.endTime);
    return fetch(`${API_URL}/filter?${q}`).then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`));
  },
  add: (body) => fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(r => r.ok ? r.json() : Promise.reject(`HTTP ${r.status}`)),
  update: (body) => fetch(API_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(r => r.ok ? (r.status === 204 ? {} : r.json()) : Promise.reject(`HTTP ${r.status}`)),
  delete: (id) => fetch(`${API_URL}/${id}`, { method: 'DELETE' })
    .then(r => r.ok ? true : Promise.reject(`HTTP ${r.status}`)),
};

// ─── Tooltip ───────────────────────────────────────────────────────────────
const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#061223', border:'1px solid rgba(30,100,200,.3)', borderRadius:8, padding:'8px 12px' }}>
      <div style={{ fontSize:10, color:'#3d6a99', marginBottom:4 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ fontSize:11, color: p.color || '#60b4ff', fontFamily:"'IBM Plex Mono',monospace" }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
        </div>
      ))}
    </div>
  );
};

// ─── Styles ────────────────────────────────────────────────────────────────
const s = {
  page:       { minHeight:'100vh', background:'#04122a', padding:'20px 24px', color:'#ddeeff', fontFamily:"'Sora',sans-serif" },
  back:       { display:'flex', alignItems:'center', gap:8, color:'#3d6a99', fontSize:12, cursor:'pointer', marginBottom:20, background:'none', border:'none' },
  title:      { fontSize:20, fontWeight:500, color:'#ddeeff', marginBottom:4 },
  sub:        { fontSize:12, color:'#3d6a99', marginBottom:20 },
  kpiRow:     { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:16 },
  kpi:    c  => ({ background:'#0a1a2e', border:'1px solid rgba(30,100,200,.15)', borderRadius:10, padding:'14px 16px', borderTop:`2px solid ${c}` }),
  kpiL:       { fontSize:10, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 },
  kpiV:       { fontSize:22, fontWeight:500, fontFamily:"'IBM Plex Mono',monospace", color:'#ddeeff' },
  kpiD:   c  => ({ fontSize:10, marginTop:4, color:c }),
  panel:      { background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, padding:'16px', marginBottom:14 },
  panelHead:  { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 },
  panelTitle: { fontSize:11, fontWeight:500, color:'#6a9ac4', textTransform:'uppercase', letterSpacing:.5 },
  twoCol:     { display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:14 },
  reloadBtn:  { background:'none', border:'none', color:'#3d6a99', cursor:'pointer', display:'flex', alignItems:'center', gap:4, fontSize:10 },
  skeleton:   { borderRadius:8, background:'linear-gradient(90deg,#0a1a2e 25%,#0d2040 50%,#0a1a2e 75%)', animation:'pulse 1.5s ease-in-out infinite' },
  filterBar:  { display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' },
  select:     { background:'#0a1a2e', border:'1px solid rgba(30,100,200,.25)', borderRadius:8, color:'#ddeeff', fontSize:11, padding:'7px 10px', outline:'none' },
  input:      { background:'#0a1a2e', border:'1px solid rgba(30,100,200,.25)', borderRadius:8, color:'#ddeeff', fontSize:11, padding:'7px 10px', outline:'none' },
  table:      { width:'100%', borderCollapse:'collapse', fontSize:11 },
  th:         { color:'#3d6a99', textAlign:'left', padding:'8px 10px', borderBottom:'1px solid rgba(30,100,200,.12)', fontWeight:500, fontSize:10, textTransform:'uppercase' },
  td:         { padding:'8px 10px', borderBottom:'1px solid rgba(30,100,200,.06)', color:'#b0cfe8', fontFamily:"'IBM Plex Mono',monospace", fontSize:11 },
  badge:  c  => ({ fontSize:9, padding:'2px 7px', borderRadius:4, background:c+'22', color:c, border:`1px solid ${c}44` }),
  empty:      { fontSize:11, color:'#3d6a99', textAlign:'center', padding:'30px 0' },
  // modal
  overlay:    { position:'fixed', inset:0, background:'rgba(0,0,0,.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 },
  modal:      { background:'#061223', border:'1px solid rgba(30,100,200,.25)', borderRadius:14, padding:'24px', width:460, maxWidth:'90vw', maxHeight:'85vh', overflowY:'auto' },
  modalTitle: { fontSize:14, fontWeight:600, color:'#ddeeff', marginBottom:18, display:'flex', justifyContent:'space-between', alignItems:'center' },
  formGrid:   { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:16 },
  label:      { fontSize:10, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:4, display:'block' },
  formInput:  { width:'100%', background:'#0a1a2e', border:'1px solid rgba(30,100,200,.25)', borderRadius:8, color:'#ddeeff', fontSize:12, padding:'8px 10px', outline:'none', boxSizing:'border-box' },
  btnRow:     { display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 },
  btn:    (c,bg) => ({ background:bg||'transparent', border:`1px solid ${c}`, color:c, borderRadius:8, padding:'8px 16px', fontSize:11, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }),
  iconBtn:    { background:'none', border:'none', cursor:'pointer', padding:'4px 6px', borderRadius:6, display:'flex', alignItems:'center' },
  errBox:     { background:'#1a0a0a', border:'1px solid #ef4444', borderRadius:8, padding:'10px 14px', marginBottom:14, fontSize:12, color:'#ef4444' },
  successBox: { background:'#0a1a0a', border:'1px solid #059669', borderRadius:8, padding:'10px 14px', marginBottom:14, fontSize:12, color:'#059669' },
};

const Skeleton = ({ h = 160 }) => <div style={{ ...s.skeleton, height:h }}/>;
const COLORS = ['#1a6fd4','#0ea5e9','#7c3aed','#059669','#f59e0b','#ef4444','#10b981','#8b5cf6'];

const EMPTY_FORM = { roomId:'', temperature:'', humidity:'', cO2:'', coolingEnergy:'', heatingEnergy:'', lightsEnergy:'', dateTime:'' };

// ─── Modal ─────────────────────────────────────────────────────────────────
function RecordModal({ mode, record, onClose, onSaved }) {
  const isEdit = mode === 'edit';
  const [form, setForm]     = useState(isEdit ? { ...record, dateTime: record.dateTime?.slice(0,16) } : { ...EMPTY_FORM, dateTime: new Date().toISOString().slice(0,16) });
  const [saving, setSaving] = useState(false);
  const [err, setErr]       = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const num = (k, v) => set(k, v === '' ? '' : parseFloat(v));

  const submit = async () => {
    setSaving(true); setErr(null);
    try {
      const body = {
        ...(isEdit ? { id: record.id } : {}),
        roomId:        parseInt(form.roomId)        || 0,
        temperature:   parseFloat(form.temperature) || 0,
        humidity:      parseFloat(form.humidity)    || 0,
        cO2:           parseFloat(form.cO2)         || 0,
        coolingEnergy: parseFloat(form.coolingEnergy)||0,
        heatingEnergy: parseFloat(form.heatingEnergy)||0,
        lightsEnergy:  parseFloat(form.lightsEnergy) ||0,
        dateTime:      form.dateTime ? new Date(form.dateTime).toISOString() : new Date().toISOString(),
      };
      isEdit ? await api.update(body) : await api.add(body);
      onSaved();
    } catch (e) { setErr(String(e)); }
    finally { setSaving(false); }
  };

  const fields = [
    { k:'roomId',        label:'Room ID',        type:'number' },
    { k:'temperature',   label:'Temperature °C', type:'number' },
    { k:'humidity',      label:'Humidity %',     type:'number' },
    { k:'cO2',           label:'CO₂ ppm',        type:'number' },
    { k:'coolingEnergy', label:'Cooling kWh',    type:'number' },
    { k:'heatingEnergy', label:'Heating kWh',    type:'number' },
    { k:'lightsEnergy',  label:'Lights kWh',     type:'number' },
    { k:'dateTime',      label:'Date & Time',    type:'datetime-local' },
  ];

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.modalTitle}>
          <span>{isEdit ? '✏️ Edit Record' : '➕ Add New Record'}</span>
          <button style={{ ...s.iconBtn, color:'#3d6a99' }} onClick={onClose}><X size={16}/></button>
        </div>
        {err && <div style={s.errBox}>{err}</div>}
        <div style={s.formGrid}>
          {fields.map(({ k, label, type }) => (
            <div key={k}>
              <label style={s.label}>{label}</label>
              <input
                style={s.formInput}
                type={type}
                value={form[k]}
                onChange={e => type === 'number' ? num(k, e.target.value) : set(k, e.target.value)}
              />
            </div>
          ))}
        </div>
        <div style={s.btnRow}>
          <button style={s.btn('#3d6a99')} onClick={onClose} disabled={saving}>Cancel</button>
          <button style={s.btn('#ddeeff','#1a6fd4')} onClick={submit} disabled={saving}>
            <Save size={12}/> {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete confirm ─────────────────────────────────────────────────────────
function DeleteModal({ record, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [err, setErr]           = useState(null);

  const confirm = async () => {
    setDeleting(true); setErr(null);
    try { await api.delete(record.id); onDeleted(); }
    catch (e) { setErr(String(e)); setDeleting(false); }
  };

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ ...s.modal, width:360 }}>
        <div style={s.modalTitle}>
          <span>🗑️ Delete Record #{record.id}</span>
          <button style={{ ...s.iconBtn, color:'#3d6a99' }} onClick={onClose}><X size={16}/></button>
        </div>
        <div style={{ fontSize:12, color:'#b0cfe8', marginBottom:18 }}>
          Are you sure you want to delete this energy record for <strong style={{ color:'#ddeeff' }}>{record.roomName}</strong>? This cannot be undone.
        </div>
        {err && <div style={s.errBox}>{err}</div>}
        <div style={s.btnRow}>
          <button style={s.btn('#3d6a99')} onClick={onClose} disabled={deleting}>Cancel</button>
          <button style={s.btn('#ef4444','#3a0a0a')} onClick={confirm} disabled={deleting}>
            <Trash2 size={12}/> {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function EnergyPage() {
  const nav = useNavigate();

  // ── data state ────────────────────────────────────────────────────────────
  const [records, setRecords] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [toast,   setToast]   = useState(null);

  // ── filters ──────────────────────────────────────────────────────────────
  const [zoneFilter, setZoneFilter] = useState('');
  const [startDate,  setStartDate]  = useState('');
  const [endDate,    setEndDate]    = useState('');
  const hasFilter = zoneFilter || startDate || endDate;

  // ── modal state ───────────────────────────────────────────────────────────
  const [modal, setModal] = useState(null); // { type: 'add'|'edit'|'delete', record? }

  // ── load data ─────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      let data;
      if (hasFilter) {
        data = await api.filter({
          zoneName:  zoneFilter || undefined,
          startTime: startDate  ? new Date(startDate).toISOString()              : undefined,
          endTime:   endDate    ? new Date(endDate + 'T23:59:59').toISOString()  : undefined,
        });
      } else {
        data = await api.getAll();
      }
      setRecords(Array.isArray(data) ? data : [data]);
    } catch (e) { setError(String(e)); }
    finally { setLoading(false); }
  }, [zoneFilter, startDate, endDate, hasFilter]);

  useEffect(() => { load(); }, [load]);

  // auto-refresh every 10 minutes
  useEffect(() => {
    const id = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(id);
  }, [load]);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaved = () => {
    setModal(null);
    showToast(modal?.type === 'edit' ? 'Record updated.' : 'Record added.');
    load();
  };

  const handleDeleted = () => {
    setModal(null);
    showToast('Record deleted.', false);
    load();
  };

  // ── unique room names for zone dropdown ───────────────────────────────────
  const zones = useMemo(() => {
    if (!records) return [];
    return Array.from(new Set(records.map(r => r.roomName).filter(Boolean))).sort();
  }, [records]);

  // ── KPIs ──────────────────────────────────────────────────────────────────
  const conv = v => v / 6000; // × (1/6) ÷ 1000
  const kpis = useMemo(() => {
    if (!records?.length) return null;
    const total = v => records.reduce((a, r) => a + (r[v] || 0), 0);
    const avg   = v => total(v) / records.length;
    return {
      records:     records.length,
      cooling:     conv(total('coolingEnergy')).toFixed(2),
      heating:     conv(total('heatingEnergy')).toFixed(2),
      lights:      conv(total('lightsEnergy')).toFixed(2),
      avgTemp:     avg('temperature').toFixed(1),
      avgHumid:    avg('humidity').toFixed(1),
      avgCO2:      avg('cO2').toFixed(1),
      totalEnergy: conv(total('coolingEnergy') + total('heatingEnergy') + total('lightsEnergy')).toFixed(2),
    };
  }, [records]);

  // ── chart: energy over time ───────────────────────────────────────────────
  const timeChart = useMemo(() => {
    if (!records?.length) return [];

    // Decide grouping resolution based on date range
    const dates = records.map(r => new Date(r.dateTime)).filter(d => !isNaN(d));
    if (!dates.length) return [];
    const minD = dates.reduce((a, b) => a < b ? a : b);
    const maxD = dates.reduce((a, b) => a > b ? a : b);
    const spanDays = (maxD - minD) / (1000 * 60 * 60 * 24);

    const keyFor = dt => {
      const d = new Date(dt);
      if (isNaN(d)) return null;
      if (spanDays <= 2) {
        // 10-minute buckets: round minutes down to nearest 10
        const m = Math.floor(d.getMinutes() / 10) * 10;
        return `${d.toISOString().slice(0,11)}${String(d.getHours()).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
      } else if (spanDays <= 14) {
        // hourly buckets
        return `${d.toISOString().slice(0,11)}${String(d.getHours()).padStart(2,'0')}:00`;
      } else {
        // daily buckets
        return d.toISOString().slice(0, 10);
      }
    };

    const map = {};
    records.forEach(r => {
      const key = keyFor(r.dateTime);
      if (!key) return;
      if (!map[key]) map[key] = { date: key, cooling:0, heating:0, lights:0 };
      map[key].cooling += r.coolingEnergy || 0;
      map[key].heating += r.heatingEnergy || 0;
      map[key].lights  += r.lightsEnergy  || 0;
    });
    return Object.values(map)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({ ...d, cooling: conv(d.cooling), heating: conv(d.heating), lights: conv(d.lights) }));
  }, [records]);

  // ── chart: top zones ──────────────────────────────────────────────────────
  const zoneChart = useMemo(() => {
    if (!records?.length) return [];
    const map = {};
    records.forEach(r => {
      const key = r.roomName || `Room ${r.roomId}`;
      const cleanName = key
        .replace(/_ZN_\d+_FLR_\d+$/, '')
        .replace(/_/g, ' ')
        .replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      if (!map[key]) map[key] = { zone: cleanName, cooling:0, heating:0, lights:0 };
      map[key].cooling += r.coolingEnergy || 0;
      map[key].heating += r.heatingEnergy || 0;
      map[key].lights  += r.lightsEnergy  || 0;
    });
    return Object.values(map)
      .map(z => ({ ...z, total: conv(z.cooling + z.heating + z.lights) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [records]);

  return (
    <div style={s.page}>
      <style>{`@keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}`}</style>

      {/* Modals */}
      {modal?.type === 'add'    && <RecordModal mode="add"  onClose={() => setModal(null)} onSaved={handleSaved}/>}
      {modal?.type === 'edit'   && <RecordModal mode="edit" record={modal.record} onClose={() => setModal(null)} onSaved={handleSaved}/>}
      {modal?.type === 'delete' && <DeleteModal record={modal.record} onClose={() => setModal(null)} onDeleted={handleDeleted}/>}

      {/* Header */}
      <button style={s.back} onClick={() => nav('/')}><ArrowLeft size={14}/> Back to dashboard</button>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:4 }}>
        <div style={s.title}>Energy Records</div>

      </div>
      <div style={s.sub}>Live data from Azure · {records ? `${records.length} record${records.length !== 1 ? 's' : ''}` : '…'}</div>

      {/* Toast */}
      {toast && (
        <div style={{ ...( toast.ok ? s.successBox : s.errBox ), display:'flex', justifyContent:'space-between' }}>
          {toast.msg}
          <button style={{ ...s.iconBtn, color: toast.ok ? '#059669' : '#ef4444' }} onClick={() => setToast(null)}><X size={12}/></button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={s.errBox}>Failed to load: {error}</div>
      )}

      {/* Filters */}
      <div style={s.filterBar}>
        <select
          style={s.select}
          value={zoneFilter}
          onChange={e => setZoneFilter(e.target.value)}
        >
          <option value="">All zones</option>
          {zones.map(z => <option key={z} value={z}>{z.replace(/_/g,' ')}</option>)}
        </select>
        <div style={{ display:'flex', alignItems:'center', gap:6, background:'#0a1a2e', border:'1px solid rgba(30,100,200,.25)', borderRadius:8, padding:'4px 10px' }}>
          <input style={{ ...s.input, border:'none', background:'transparent', padding:'3px 0' }} type="date" value={startDate} onChange={e => setStartDate(e.target.value)}/>
          <span style={{ color:'#3d6a99', fontSize:11 }}>→</span>
          <input style={{ ...s.input, border:'none', background:'transparent', padding:'3px 0' }} type="date" value={endDate}   onChange={e => setEndDate(e.target.value)}/>
        </div>
        {hasFilter && (
          <button style={{ ...s.reloadBtn, color:'#ef4444' }}
            onClick={() => { setZoneFilter(''); setStartDate(''); setEndDate(''); }}>
            ✕ Clear
          </button>
        )}
        <button style={{ ...s.reloadBtn, marginLeft:'auto' }} onClick={load}>
          <RefreshCw size={10}/> Refresh
        </button>
      </div>

      {/* KPI row */}
      <div style={s.kpiRow}>
        {[
          { label:'Total energy (kWh)', val: kpis?.totalEnergy, sub: `${kpis?.records ?? 0} records`, color:'#1a6fd4' },
          { label:'Cooling (kWh)',      val: kpis?.cooling,     sub: 'total cooling',                  color:'#0ea5e9' },
          { label:'Heating (kWh)',      val: kpis?.heating,     sub: 'total heating',                  color:'#7c3aed' },
          { label:'Lights (kWh)',       val: kpis?.lights,      sub: 'total lighting',                 color:'#f59e0b' },
        ].map(({ label, val, sub, color }) => (
          <div key={label} style={s.kpi(color)}>
            <div style={s.kpiL}>{label}</div>
            <div style={s.kpiV}>{loading ? '…' : val ?? '—'}</div>
            <div style={s.kpiD('#3d6a99')}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Environment row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:16 }}>
        <div style={s.kpi('#059669')}>
          <div style={s.kpiL}><Thermometer size={10} style={{ display:'inline', marginRight:4 }}/>Avg Temperature</div>
          <div style={s.kpiV}>{loading ? '…' : kpis ? `${kpis.avgTemp}°C` : '—'}</div>
        </div>
        <div style={s.kpi('#06b6d4')}>
          <div style={s.kpiL}><Droplets size={10} style={{ display:'inline', marginRight:4 }}/>Avg Humidity</div>
          <div style={s.kpiV}>{loading ? '…' : kpis ? `${kpis.avgHumid}%` : '—'}</div>
        </div>
        <div style={s.kpi('#8b5cf6')}>
          <div style={s.kpiL}><Wind size={10} style={{ display:'inline', marginRight:4 }}/>Avg CO₂</div>
          <div style={s.kpiV}>{loading ? '…' : kpis ? kpis.avgCO2 : '—'}</div>
          <div style={s.kpiD('#3d6a99')}>ppm</div>
        </div>
      </div>

      {/* Charts */}
      <div style={s.twoCol}>
        <div style={s.panel}>
          <div style={{ ...s.panelTitle, marginBottom:14 }}>Energy over time (kWh)</div>
          {loading ? <Skeleton/> : timeChart.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={timeChart} margin={{ top:4, right:4, bottom:0, left:0 }}>
                <defs>
                  {['#1a6fd4','#ef4444','#f59e0b'].map((c,i) => (
                    <linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c} stopOpacity={.4}/>
                      <stop offset="100%" stopColor={c} stopOpacity={.02}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid stroke="rgba(30,100,200,.06)" strokeDasharray="4 4"/>
                <XAxis dataKey="date" tick={{ fill:'#2d4a6a', fontSize:9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v?.length > 10 ? v.slice(11, 16) : v}
                  interval="preserveStartEnd"/>
                <YAxis tick={{ fill:'#2d4a6a', fontSize:9 }} axisLine={false} tickLine={false}/>
                <Tooltip content={<Tip/>}/>
                <Area type="monotone" dataKey="cooling" stroke="#1a6fd4" fill="url(#g0)" strokeWidth={1.5} name="Cooling"/>
                <Area type="monotone" dataKey="heating" stroke="#ef4444" fill="url(#g1)" strokeWidth={1.5} name="Heating"/>
                <Area type="monotone" dataKey="lights"  stroke="#f59e0b" fill="url(#g2)" strokeWidth={1.5} name="Lights"/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <div style={s.empty}>No data</div>}
          <div style={{ display:'flex', gap:14, marginTop:8 }}>
            {[['#1a6fd4','Cooling'],['#ef4444','Heating'],['#f59e0b','Lights']].map(([c,l]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:5, fontSize:10, color:'#3d6a99' }}>
                <div style={{ width:8, height:8, borderRadius:2, background:c }}/>  {l}
              </div>
            ))}
          </div>
        </div>

        <div style={s.panel}>
          <div style={{ ...s.panelTitle, marginBottom:14 }}>Top 10 zones by energy (kWh)</div>
          {loading ? <Skeleton/> : zoneChart.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={zoneChart} layout="vertical" margin={{ top:4, right:20, bottom:0, left:130 }} barSize={14}>
                <CartesianGrid stroke="rgba(30,100,200,.06)" strokeDasharray="4 4" horizontal={false}/>
                <XAxis type="number" tick={{ fill:'#2d4a6a', fontSize:9 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(1)}K` : v.toFixed(1)}/>
                <YAxis type="category" dataKey="zone" tick={{ fill:'#6a9ac4', fontSize:10 }} axisLine={false} tickLine={false} width={130}/>
                <Tooltip content={<Tip/>}/>
                <Bar dataKey="total" radius={[0,4,4,0]} name="Total kWh">
                  {zoneChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={s.empty}>No data</div>}
        </div>
      </div>

      {/* Records table */}
      <div style={s.panel}>
        <div style={s.panelHead}>
          <span style={s.panelTitle}>Records ({records?.length ?? 0})</span>
        </div>
        {loading ? <Skeleton h={200}/> : records?.length ? (
          <div style={{ overflowX:'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {['ID','Room','Date','Temp °C','Humidity %','CO₂ ppm','Cooling','Heating','Lights','Actions'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 100).map(r => (
                  <tr key={r.id} style={{ transition:'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(30,100,200,.04)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                    <td style={s.td}>{r.id}</td>
                    <td style={{ ...s.td, color:'#ddeeff', fontFamily:'Sora,sans-serif' }}>{r.roomName?.replace(/_/g,' ') || `Room ${r.roomId}`}</td>
                    <td style={s.td}>{r.dateTime?.slice(0,16).replace('T',' ')}</td>
                    <td style={s.td}>{r.temperature?.toFixed(1)}</td>
                    <td style={s.td}>{r.humidity?.toFixed(1)}</td>
                    <td style={s.td}>{r.cO2?.toFixed(1)}</td>
                    <td style={s.td}><span style={s.badge('#1a6fd4')}>{r.coolingEnergy?.toFixed(2)}</span></td>
                    <td style={s.td}><span style={s.badge('#ef4444')}>{r.heatingEnergy?.toFixed(2)}</span></td>
                    <td style={s.td}><span style={s.badge('#f59e0b')}>{r.lightsEnergy?.toFixed(2)}</span></td>
                    <td style={s.td}>
                      <div style={{ display:'flex', gap:4 }}>
                        <button
                          style={{ ...s.iconBtn, color:'#3d6a99' }}
                          title="Edit"
                          onClick={() => setModal({ type:'edit', record: r })}>
                          <Pencil size={13}/>
                        </button>
                        <button
                          style={{ ...s.iconBtn, color:'#ef4444' }}
                          title="Delete"
                          onClick={() => setModal({ type:'delete', record: r })}>
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {records.length > 100 && (
              <div style={{ fontSize:10, color:'#3d6a99', textAlign:'center', padding:'10px 0' }}>
                Showing first 100 of {records.length} records
              </div>
            )}
          </div>
        ) : <div style={s.empty}>No records match your filters</div>}
      </div>
    </div>
  );
}