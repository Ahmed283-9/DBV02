import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Mail, MessageSquare } from 'lucide-react';

const avatarColors = ['#1a6fd4','#7c3aed','#059669','#d97706','#dc2626','#0891b2','#9333ea','#16a34a','#0e7490','#b45309','#6d28d9','#047857'];

const accessColor = {
  Admin:     { bg:'rgba(168,85,247,.12)', bc:'rgba(168,85,247,.3)', c:'#c4b5fd' },
  Dr:        { bg:'rgba(14,165,233,.12)', bc:'rgba(14,165,233,.3)', c:'#7dd3fc' },
  Student:   { bg:'rgba(26,111,212,.1)',  bc:'rgba(26,111,212,.25)', c:'#93c5fd' },
  Assistant: { bg:'rgba(5,150,105,.1)',   bc:'rgba(5,150,105,.25)', c:'#6ee7b7' },
};

const DEPARTMENTS = ['Computer Science','Software Engineering','Electrical Engineering','Mechanical Engineering','Architecture','AI & Data Science','Cybersecurity','Civil Engineering'];

// Generate 49 users: 7 Drs, 30 Students, 5 Assistants, 7 Admins
function makeUsers() {
  const users = [];
  let id = 1;

  const drs = [
    { name:'Dr. Ahmed Mostafa', dept:'Computer Science', email:'a.mostafa@campus.edu' },
    { name:'Dr. Sara Hassan',   dept:'AI & Data Science', email:'s.hassan@campus.edu' },
    { name:'Dr. Omar Khalil',   dept:'Software Engineering', email:'o.khalil@campus.edu' },
    { name:'Dr. Nour El-Din',   dept:'Electrical Engineering', email:'n.eldin@campus.edu' },
    { name:'Dr. Karim Saad',    dept:'Architecture', email:'k.saad@campus.edu' },
    { name:'Dr. Mona Farouk',   dept:'Cybersecurity', email:'m.farouk@campus.edu' },
    { name:'Dr. Layla Ibrahim', dept:'Mechanical Engineering', email:'l.ibrahim@campus.edu' },
  ];

  const studentFirstNames = ['Youssef','Ali','Mariam','Hassan','Nada','Khaled','Rania','Tarek','Dina','Amr','Salma','Mohamed','Hana','Adel','Rana','Samy','Heba','Walid','Lina','Fady','Sara','Bassem','Noha','Sherif','Asmaa','Ibrahim','Mira','Osama','Yasmin','Tamer'];
  const studentLastNames = ['Mahmoud','Elshamy','Nasser','Badawi','Zaki','Gaber','Mostafa','Selim','Ragab','Hamed','Fawzy','Amin','Saeed','Mansour','Osman','Wahba','Morsy','Saber','Khalifa','Tawfik','Gouda','Diab','Abou El Ela','Ezz','Rashad','Sultan','Abdel Aziz','Lotfy','Shalaby','Yehia'];

  const adminNames = [
    { name:'Prof. Karim Ibrahim', dept:'Dean Office', email:'k.ibrahim@campus.edu' },
    { name:'Eng. Hany Salah',     dept:'IT Administration', email:'h.salah@campus.edu' },
    { name:'Ms. Dina Fouad',      dept:'Facility Management', email:'d.fouad@campus.edu' },
    { name:'Mr. Wael Hamdi',      dept:'Security Office', email:'w.hamdi@campus.edu' },
    { name:'Dr. Reem Adel',       dept:'Academic Affairs', email:'r.adel@campus.edu' },
    { name:'Eng. Yasser Maher',   dept:'Maintenance Dept.', email:'y.maher@campus.edu' },
    { name:'Ms. Amira Ziad',      dept:'Student Affairs', email:'a.ziad@campus.edu' },
  ];

  const assistantNames = [
    { name:'Eng. Mina Aziz',    dept:'Computer Science', email:'m.aziz@campus.edu' },
    { name:'Eng. Hana Saleh',   dept:'Software Engineering', email:'h.saleh@campus.edu' },
    { name:'Eng. Bishoy Samir', dept:'AI & Data Science', email:'b.samir@campus.edu' },
    { name:'Eng. Farah Nabil',  dept:'Electrical Engineering', email:'f.nabil@campus.edu' },
    { name:'Eng. Seif Tarek',   dept:'Architecture', email:'s.tarek@campus.edu' },
  ];

  const presentToday = () => Math.random() > 0.25;

  drs.forEach((d, i) => {
    users.push({
      id: `u${id++}`, type:'Dr', name:d.name, dept:d.dept, email:d.email,
      phone:`+20 10${i} 234 56${String(70+i).padStart(2,'0')}`,
      present:presentToday(), avatar: d.name.split(' ').slice(-2).map(n=>n[0]).join(''),
      avatarIdx: i,
    });
  });

  for (let i = 0; i < 30; i++) {
    const fn = studentFirstNames[i];
    const ln = studentLastNames[i];
    users.push({
      id: `u${id++}`, type:'Student',
      name:`${fn} ${ln}`,
      dept: DEPARTMENTS[i % DEPARTMENTS.length],
      email:`${fn.toLowerCase()}.${ln.toLowerCase().replace(/\s/g,'')}@student.campus.edu`,
      phone:`+20 1${Math.floor(Math.random()*3)} ${String(100+i).padStart(3,'0')} ${String(4000+i).padStart(4,'0')}`,
      present:presentToday(), avatar:`${fn[0]}${ln[0]}`,
      avatarIdx: i + 7,
    });
  }

  assistantNames.forEach((a, i) => {
    users.push({
      id: `u${id++}`, type:'Assistant', name:a.name, dept:a.dept, email:a.email,
      phone:`+20 10${i+7} 567 89${String(10+i).padStart(2,'0')}`,
      present:presentToday(), avatar: a.name.split(' ').slice(-2).map(n=>n[0]).join(''),
      avatarIdx: i + 37,
    });
  });

  adminNames.forEach((a, i) => {
    users.push({
      id: `u${id++}`, type:'Admin', name:a.name, dept:a.dept, email:a.email,
      phone:`+20 10${i+2} 789 01${String(20+i).padStart(2,'0')}`,
      present:presentToday(), avatar: a.name.split(' ').slice(-2).map(n=>n[0]).join(''),
      avatarIdx: i + 42,
    });
  });

  return users;
}

const ALL_USERS = makeUsers();

const s = {
  page: { minHeight:'100vh', background:'#04122a', padding:'20px 24px', color:'#ddeeff', fontFamily:"'Sora',sans-serif" },
  back: { display:'flex', alignItems:'center', gap:8, color:'#3d6a99', fontSize:12, cursor:'pointer', marginBottom:20, background:'none', border:'none', width:'fit-content' },
  hd: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
  title: { fontSize:20, fontWeight:500, color:'#ddeeff' },
  sub: { fontSize:12, color:'#3d6a99', marginTop:3 },
  statsRow: { display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 },
  stat: (c, active) => ({
    background: active ? 'rgba(26,111,212,.15)' : '#0a1a2e',
    border: `1px solid ${active ? 'rgba(26,111,212,.45)' : 'rgba(30,100,200,.15)'}`,
    borderRadius:10, padding:'12px 14px',
    borderTop:`2px solid ${c}`,
    cursor:'pointer', transition:'all .15s',
  }),
  statL: { fontSize:10, color:'#3d6a99', textTransform:'uppercase', letterSpacing:.5, marginBottom:5 },
  statV: { fontSize:22, fontWeight:500, fontFamily:"'IBM Plex Mono',monospace", color:'#ddeeff' },
  searchBar: { display:'flex', alignItems:'center', gap:8, background:'#0a1a2e', border:'1px solid rgba(30,100,200,.2)', borderRadius:10, padding:'8px 14px', marginBottom:16 },
  searchInput: { flex:1, background:'none', border:'none', outline:'none', fontSize:12, color:'#b8d4f0', fontFamily:"'Sora',sans-serif" },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:12 },
  card: { background:'#061223', border:'1px solid rgba(30,100,200,.15)', borderRadius:12, padding:'16px', animation:'fadeUp .3s both' },
  cardTop: { display:'flex', alignItems:'flex-start', gap:12, marginBottom:14 },
  avatar: (i) => ({
    width:46, height:46, borderRadius:12,
    background:avatarColors[i % avatarColors.length],
    display:'flex', alignItems:'center', justifyContent:'center',
    fontSize:14, fontWeight:600, color:'white', flexShrink:0,
    letterSpacing:.5,
  }),
  name: { fontSize:14, fontWeight:500, color:'#ddeeff', marginBottom:2 },
  role: { fontSize:11, color:'#3d6a99', marginBottom:5 },
  presenceDot: (here) => ({
    width:8, height:8, borderRadius:'50%',
    background: here ? '#22c55e' : '#374151',
    display:'inline-block', marginRight:5,
    boxShadow: here ? '0 0 5px #22c55e88' : 'none',
  }),
  presenceTxt: (here) => ({ fontSize:10, color: here ? '#22c55e' : '#374151' }),
  divider: { height:1, background:'rgba(30,100,200,.08)', margin:'12px 0' },
  row: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:7 },
  rowLabel: { fontSize:10, color:'#2d4a6a', textTransform:'uppercase', letterSpacing:.3 },
  rowVal: { fontSize:11, color:'#6a9ac4', fontFamily:"'IBM Plex Mono',monospace" },
  badge: (type) => {
    const a = accessColor[type] || accessColor.Student;
    return { fontSize:10, padding:'2px 9px', borderRadius:10, background:a.bg, border:`1px solid ${a.bc}`, color:a.c };
  },
};

const FILTER_CARDS = [
  { key:'all',       label:'All Users',  color:'#1a6fd4', count: ALL_USERS.length },
  { key:'Dr',        label:'Drs',        color:'#0ea5e9', count: ALL_USERS.filter(u=>u.type==='Dr').length },
  { key:'Student',   label:'Students',   color:'#a78bfa', count: ALL_USERS.filter(u=>u.type==='Student').length },
  { key:'Assistant', label:'Assistants', color:'#6ee7b7', count: ALL_USERS.filter(u=>u.type==='Assistant').length },
  { key:'Admin',     label:'Admins',     color:'#f59e0b', count: ALL_USERS.filter(u=>u.type==='Admin').length },
];

export default function UsersPage() {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = ALL_USERS.filter(u => {
    const matchType = filter === 'all' || u.type === filter;
    const matchQ = !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.dept.toLowerCase().includes(q.toLowerCase());
    return matchType && matchQ;
  });

  const presentCount = ALL_USERS.filter(u => u.present).length;

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => nav('/')}><ArrowLeft size={14}/> Back to dashboard</button>
      <div style={s.hd}>
        <div>
          <div style={s.title}>Building Users</div>
          <div style={s.sub}>{ALL_USERS.length} registered users · {presentCount} on campus today</div>
        </div>
      </div>

      {/* Filter Cards */}
      <div style={s.statsRow}>
        {FILTER_CARDS.map(fc => (
          <div
            key={fc.key}
            style={s.stat(fc.color, filter === fc.key)}
            onClick={() => setFilter(fc.key)}
            onMouseEnter={e => { if (filter !== fc.key) e.currentTarget.style.background='rgba(26,111,212,.08)'; }}
            onMouseLeave={e => { if (filter !== fc.key) e.currentTarget.style.background='#0a1a2e'; }}
          >
            <div style={s.statL}>{fc.label}</div>
            <div style={s.statV}>{fc.count}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={s.searchBar}>
        <Search size={14} color="#3d6a99"/>
        <input
          style={s.searchInput}
          placeholder="Search by name or department..."
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </div>

      {/* Results count */}
      <div style={{ fontSize:11, color:'#2d4a6a', marginBottom:12 }}>
        Showing {filtered.length} {filter === 'all' ? 'users' : filter === 'Dr' ? 'doctors' : filter === 'Student' ? 'students' : filter === 'Assistant' ? 'assistants' : 'admins'}
      </div>

      {/* Grid */}
      <div style={s.grid}>
        {filtered.map((u, i) => (
          <div key={u.id} style={{ ...s.card, animationDelay:`${i*30}ms` }}>
            <div style={s.cardTop}>
              <div style={s.avatar(u.avatarIdx)}>{u.avatar}</div>
              <div style={{ flex:1 }}>
                <div style={s.name}>{u.name}</div>
                <div style={s.role}>{u.dept}</div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div>
                    <span style={s.presenceDot(u.present)}/>
                    <span style={s.presenceTxt(u.present)}>
                      {u.present ? 'On campus today' : 'Not on campus today'}
                    </span>
                  </div>
                  <span style={s.badge(u.type)}>{u.type}</span>
                </div>
              </div>
            </div>
            <div style={s.divider}/>
            <div style={s.row}>
              <span style={s.rowLabel}>Email</span>
              <span style={{ ...s.rowVal, color:'#4a7aa8', fontSize:10 }}>{u.email}</span>
            </div>
            <div style={s.row}>
              <span style={s.rowLabel}>Phone</span>
              <span style={s.rowVal}>{u.phone}</span>
            </div>
            <div style={s.divider}/>
            <div style={{ display:'flex', gap:6 }}>
              <button
                style={{
                  flex:1, fontSize:11, padding:'7px 8px', borderRadius:8,
                  border:'1px solid rgba(26,111,212,.25)', background:'rgba(26,111,212,.08)',
                  color:'#60b4ff', cursor:'pointer', display:'flex', alignItems:'center',
                  justifyContent:'center', gap:5, transition:'background .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(26,111,212,.18)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(26,111,212,.08)'}
                onClick={() => window.open(`mailto:${u.email}`)}
              >
                <Mail size={12}/> Send Email
              </button>
              <button
                style={{
                  flex:1, fontSize:11, padding:'7px 8px', borderRadius:8,
                  border:'1px solid rgba(34,197,94,.2)', background:'rgba(34,197,94,.06)',
                  color:'#6ee7b7', cursor:'pointer', display:'flex', alignItems:'center',
                  justifyContent:'center', gap:5, transition:'background .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background='rgba(34,197,94,.14)'}
                onMouseLeave={e => e.currentTarget.style.background='rgba(34,197,94,.06)'}
              >
                <MessageSquare size={12}/> Message
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
