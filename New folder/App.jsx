import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import FloatingAI from './components/FloatingAI';
import KpiRow from './components/KpiRow';
import RoomPanel from './components/RoomPanel';
import HvacLightPanel from './components/HvacLightPanel';
import AlertsEnvPanel from './components/AlertsEnvPanel';
import EnergyPanel from './components/EnergyPanel';
import SchedulePanel from './components/SchedulePanel';
import AlertsPage from './pages/AlertsPage';
import UsersPage from './pages/UsersPage';
import EnergyPage from './pages/EnergyPage';
import RoomPage from './pages/RoomPage';
import RoomsPage from './pages/RoomsPage';

function DashboardHome() {
  return (
    <div style={{ flex:1, overflow:'auto', padding:'12px 14px', display:'flex', flexDirection:'column', gap:12, background:'#04122a' }}>
      <KpiRow/>
      <div style={{ display:'grid', gridTemplateColumns:'1.05fr 1fr 1fr', gap:12 }}>
        <RoomPanel/>
        <HvacLightPanel/>
        <AlertsEnvPanel/>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1.5fr 0.85fr', gap:12 }}>
        <EnergyPanel/>
        <SchedulePanel/>
      </div>
    </div>
  );
}

function Layout({ children }) {
  return (
    <div style={{ display:'flex', height:'100vh', width:'100vw', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <Topbar/>
        <div style={{ flex:1, overflow:'auto' }}>
          {children}
        </div>
      </div>
      <FloatingAI/>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"         element={<DashboardHome/>}/>
          <Route path="/alerts"   element={<AlertsPage/>}/>
          <Route path="/users"    element={<UsersPage/>}/>
          <Route path="/energy"   element={<EnergyPage/>}/>
          <Route path="/rooms"    element={<RoomsPage/>}/>
          <Route path="/room/:id" element={<RoomPage/>}/>
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
