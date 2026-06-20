import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Mail, Phone, User, GraduationCap, BookOpen, RefreshCw, AlertCircle } from 'lucide-react';

const BASE_URL = 'https://campusweb-fsfqerb9aqbca6c0.italynorth-01.azurewebsites.net/api/User';

const avatarColors = [
  '#1a6fd4','#7c3aed','#059669','#d97706','#dc2626',
  '#0891b2','#9333ea','#16a34a','#0e7490','#b45309',
];

const roleStyle = {
  Instructor: { bg:'rgba(14,165,233,.12)', bc:'rgba(14,165,233,.3)', c:'#7dd3fc' },
  Student:    { bg:'rgba(168,85,247,.12)',  bc:'rgba(168,85,247,.3)', c:'#c4b5fd' },
};

function getInitials(name = '') {
  return name.trim().split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function getAvatarColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

const s = {
  page: {
    minHeight: '100vh',
    background: '#04122a',
    padding: '24px',
    color: '#ddeeff',
    fontFamily: "'Sora', sans-serif",
    boxSizing: 'border-box',
  },
  back: {
    display: 'flex', alignItems: 'center', gap: 8,
    color: '#3d6a99', fontSize: 12, cursor: 'pointer',
    marginBottom: 24, background: 'none', border: 'none',
    padding: 0, fontFamily: "'Sora', sans-serif",
  },
  header: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 24,
  },
  title: { fontSize: 20, fontWeight: 600, color: '#ddeeff', marginBottom: 3 },
  sub: { fontSize: 12, color: '#3d6a99' },
  refreshBtn: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 11, color: '#3d6a99', cursor: 'pointer',
    background: '#0a1a2e', border: '1px solid rgba(30,100,200,.2)',
    borderRadius: 8, padding: '7px 12px', fontFamily: "'Sora', sans-serif",
    transition: 'all .15s',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
    gap: 12, marginBottom: 20,
  },
  stat: (color, active) => ({
    background: active ? 'rgba(26,111,212,.15)' : '#0a1a2e',
    border: `1px solid ${active ? 'rgba(26,111,212,.4)' : 'rgba(30,100,200,.15)'}`,
    borderTop: `2px solid ${color}`,
    borderRadius: 10, padding: '12px 14px',
    cursor: 'pointer', transition: 'all .15s',
  }),
  statLabel: { fontSize: 10, color: '#3d6a99', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: 500, fontFamily: "'IBM Plex Mono', monospace", color: '#ddeeff' },
  searchBar: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: '#0a1a2e', border: '1px solid rgba(30,100,200,.2)',
    borderRadius: 10, padding: '9px 14px', marginBottom: 12,
  },
  searchInput: {
    flex: 1, background: 'none', border: 'none', outline: 'none',
    fontSize: 12, color: '#b8d4f0', fontFamily: "'Sora', sans-serif",
  },
  resultCount: { fontSize: 11, color: '#2d4a6a', marginBottom: 16 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 12,
  },
  card: {
    background: '#061223',
    border: '1px solid rgba(30,100,200,.15)',
    borderRadius: 12, padding: 16,
  },
  cardTop: { display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 },
  avatar: (name) => ({
    width: 46, height: 46, borderRadius: 12,
    background: getAvatarColor(name),
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 14, fontWeight: 600, color: 'white',
    flexShrink: 0, letterSpacing: .5,
  }),
  userName: { fontSize: 14, fontWeight: 500, color: '#ddeeff', marginBottom: 2 },
  userMajor: { fontSize: 11, color: '#3d6a99', marginBottom: 6 },
  badge: (role) => {
    const st = roleStyle[role] || { bg:'rgba(100,100,100,.1)', bc:'rgba(100,100,100,.2)', c:'#999' };
    return {
      fontSize: 10, padding: '2px 9px', borderRadius: 10,
      background: st.bg, border: `1px solid ${st.bc}`, color: st.c,
    };
  },
  divider: { height: 1, background: 'rgba(30,100,200,.08)', margin: '12px 0' },
  infoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  infoLabel: { fontSize: 10, color: '#2d4a6a', textTransform: 'uppercase', letterSpacing: .3 },
  infoVal: { fontSize: 11, color: '#6a9ac4', fontFamily: "'IBM Plex Mono', monospace", maxWidth: '65%', textAlign: 'right', wordBreak: 'break-all' },
  actions: { display: 'flex', gap: 6, marginTop: 4 },
  actionBtn: (variant) => ({
    flex: 1, fontSize: 11, padding: '7px 8px', borderRadius: 8,
    cursor: 'pointer', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 5, transition: 'background .15s',
    fontFamily: "'Sora', sans-serif",
    ...(variant === 'email'
      ? { border: '1px solid rgba(26,111,212,.25)', background: 'rgba(26,111,212,.08)', color: '#60b4ff' }
      : { border: '1px solid rgba(34,197,94,.2)',   background: 'rgba(34,197,94,.06)',  color: '#6ee7b7' }
    ),
  }),

  // Loading / Error states
  center: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    minHeight: 300, gap: 16, color: '#3d6a99',
  },
  spinner: {
    width: 32, height: 32, border: '2px solid rgba(30,100,200,.2)',
    borderTop: '2px solid #1a6fd4', borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorBox: {
    background: 'rgba(220,38,38,.08)', border: '1px solid rgba(220,38,38,.2)',
    borderRadius: 10, padding: '16px 20px', display: 'flex',
    alignItems: 'center', gap: 12, maxWidth: 400,
  },
  errorText: { fontSize: 12, color: '#fca5a5', lineHeight: 1.5 },
  emptyBox: {
    gridColumn: '1 / -1', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '60px 20px', gap: 12, color: '#2d4a6a',
  },
};

const FILTERS = [
  { key: 'all',        label: 'All Users',   color: '#1a6fd4', icon: User },
  { key: 'Instructor', label: 'Instructors', color: '#0ea5e9', icon: BookOpen },
  { key: 'Student',    label: 'Students',    color: '#a78bfa', icon: GraduationCap },
];

export default function UsersPage() {
  const nav = useNavigate();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [filter, setFilter]   = useState('all');
  const [q, setQ]             = useState('');
  const [spinning, setSpinning] = useState(false);

  async function fetchUsers() {
    setLoading(true);
    setError(null);
    try {
      // Step 1: get the list to know all IDs
      const listRes = await fetch(BASE_URL);
      if (!listRes.ok) throw new Error(`Server returned ${listRes.status}`);
      const list = await listRes.json();
      if (!Array.isArray(list)) { setUsers([]); return; }

      // Step 2: fetch each user by ID to get full data (incl. phoneNumber)
      const detailed = await Promise.all(
        list.map(u =>
          fetch(`${BASE_URL}/${u.id}`)
            .then(r => r.ok ? r.json() : u) // fallback to list data if individual fails
            .catch(() => u)
        )
      );
      setUsers(detailed);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
      setSpinning(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  function handleRefresh() {
    setSpinning(true);
    fetchUsers();
  }

  const counts = {
    all:        users.length,
    Instructor: users.filter(u => u.role === 'Instructor').length,
    Student:    users.filter(u => u.role === 'Student').length,
  };

  const filtered = users.filter(u => {
    const matchRole = filter === 'all' || u.role === filter;
    const search = q.toLowerCase();
    const matchQ  = !q
      || (u.name  || '').toLowerCase().includes(search)
      || (u.email || '').toLowerCase().includes(search)
      || (u.major || '').toLowerCase().includes(search);
    return matchRole && matchQ;
  });

  const roleLabel = filter === 'Instructor' ? 'instructors' : filter === 'Student' ? 'students' : 'users';

  return (
    <div style={s.page}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      {/* Back */}
      <button style={s.back} onClick={() => nav('/')}>
        <ArrowLeft size={14}/> Back to dashboard
      </button>

      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={s.title}>Campus Users</div>
          <div style={s.sub}>
            {loading ? 'Loading…' : error ? 'Could not load users' : `${counts.all} registered · ${counts.Instructor} instructors · ${counts.Student} students`}
          </div>
        </div>
        <button
          style={s.refreshBtn}
          onClick={handleRefresh}
          onMouseEnter={e => e.currentTarget.style.color='#7dd3fc'}
          onMouseLeave={e => e.currentTarget.style.color='#3d6a99'}
        >
          <RefreshCw size={12} style={spinning ? { animation:'spin .8s linear infinite' } : {}}/>
          Refresh
        </button>
      </div>

      {/* Filter cards */}
      <div style={s.statsRow}>
        {FILTERS.map(f => (
          <div
            key={f.key}
            style={s.stat(f.color, filter === f.key)}
            onClick={() => setFilter(f.key)}
            onMouseEnter={e => { if (filter !== f.key) e.currentTarget.style.background='rgba(26,111,212,.08)'; }}
            onMouseLeave={e => { if (filter !== f.key) e.currentTarget.style.background='#0a1a2e'; }}
          >
            <div style={s.statLabel}>{f.label}</div>
            <div style={s.statValue}>{loading ? '—' : counts[f.key]}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={s.searchBar}>
        <Search size={14} color="#3d6a99"/>
        <input
          style={s.searchInput}
          placeholder="Search by name, email or major…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {q && (
          <button
            style={{ background:'none', border:'none', color:'#3d6a99', cursor:'pointer', fontSize:16, lineHeight:1 }}
            onClick={() => setQ('')}
          >×</button>
        )}
      </div>

      {/* Body */}
      {loading ? (
        <div style={s.center}>
          <div style={s.spinner}/>
          <span style={{ fontSize: 12 }}>Loading users from API…</span>
        </div>
      ) : error ? (
        <div style={s.center}>
          <div style={s.errorBox}>
            <AlertCircle size={18} color="#f87171"/>
            <div style={s.errorText}>
              <strong style={{ color:'#fca5a5' }}>Could not reach the server</strong><br/>
              {error}<br/>
              <span
                style={{ color:'#60b4ff', cursor:'pointer', textDecoration:'underline' }}
                onClick={handleRefresh}
              >Try again</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={s.resultCount}>
            Showing {filtered.length} {roleLabel}{q ? ` matching "${q}"` : ''}
          </div>

          <div style={s.grid}>
            {filtered.length === 0 ? (
              <div style={s.emptyBox}>
                <Search size={28} color="#2d4a6a"/>
                <span style={{ fontSize: 12 }}>No {roleLabel} match your search.</span>
              </div>
            ) : filtered.map((u, i) => (
              <div
                key={u.id}
                style={{ ...s.card, animation:`fadeUp .3s ${i * 25}ms both` }}
              >
                {/* Top row */}
                <div style={s.cardTop}>
                  <div style={s.avatar(u.name)}>{getInitials(u.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={s.userName}>{u.name || '—'}</div>
                    <div style={s.userMajor}>{u.major || 'No major listed'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      {u.instructorTitle && (
                        <span style={{ fontSize: 10, color: '#4a7aa8' }}>{u.instructorTitle}</span>
                      )}
                      {!u.instructorTitle && <span/>}
                      <span style={s.badge(u.role)}>{u.role || 'Unknown'}</span>
                    </div>
                  </div>
                </div>

                <div style={s.divider}/>

                {/* Info rows */}
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>ID</span>
                  <span style={{ ...s.infoVal, color:'#a0aec0' }}>#{u.id}</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Email</span>
                  <span style={{ ...s.infoVal, color:'#4a7aa8', fontSize:10 }}>{u.email || '—'}</span>
                </div>
                <div style={s.infoRow}>
                  <span style={s.infoLabel}>Phone</span>
                  <span style={s.infoVal}>
                    {u.phoneNumber != null && String(u.phoneNumber).trim() !== ''
                      ? String(u.phoneNumber)
                      : '—'}
                  </span>
                </div>
                {u.address && (
                  <div style={s.infoRow}>
                    <span style={s.infoLabel}>Address</span>
                    <span style={s.infoVal}>{u.address}</span>
                  </div>
                )}
                {u.gender && (
                  <div style={s.infoRow}>
                    <span style={s.infoLabel}>Gender</span>
                    <span style={s.infoVal}>{u.gender}</span>
                  </div>
                )}

                <div style={s.divider}/>

                {/* Actions */}
                <div style={s.actions}>
                  <button
                    style={s.actionBtn('email')}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(26,111,212,.18)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(26,111,212,.08)'}
                    onClick={() => { if (u.email) window.location.href = `mailto:${u.email}`; }}
                    disabled={!u.email}
                  >
                    <Mail size={12}/> Send Email
                  </button>
                  <button
                    style={s.actionBtn('phone')}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(34,197,94,.14)'}
                    onMouseLeave={e => e.currentTarget.style.background='rgba(34,197,94,.06)'}
                    onClick={() => {
                      const phone = u.phoneNumber != null ? String(u.phoneNumber).trim() : '';
                      if (phone) window.location.href = `tel:${phone}`;
                    }}
                    disabled={u.phoneNumber == null || String(u.phoneNumber).trim() === ''}
                  >
                    <Phone size={12}/> Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}