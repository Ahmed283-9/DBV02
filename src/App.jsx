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
import FloorMapPanel from './components/FloorMapPanel';
import AlertsPage from './pages/AlertsPage';
import UsersPage from './pages/UsersPage';
import EnergyPage from './pages/EnergyPage';
import RoomDetail from './pages/RoomDetail';
import Rooms from './pages/Rooms';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';


function DashboardHome() {
  return (
    <div style={{
      flex: 1, overflow: 'auto', padding: '12px 14px',
      display: 'flex', flexDirection: 'column', gap: 12,
      background: '#04122a',
    }}>
      {/* Row 1: KPIs */}
      <KpiRow />

      {/* Row 2: Room Status + Alerts (2 columns) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 12 }}>
        <RoomPanel />
        <AlertsEnvPanel />
      </div>

      {/* Row 3: Energy Chart + HVAC/Lights (2 columns) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
        <EnergyPanel />
        <HvacLightPanel />
      </div>

      {/* Row 4: Floor Map — full width */}
      <FloorMapPanel />
    </div>
  );
}

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar />
        <div style={{ flex: 1, overflow: 'auto' }}>
          {children}
        </div>
      </div>
      <FloatingAI />
    </div>
  );
}

function DashboardLayout() {
  return (
    <Layout>
      <Routes>
        <Route path="/"         element={<DashboardHome />} />
        <Route path="/alerts"   element={<AlertsPage />} />
        <Route path="/users"    element={<UsersPage />} />
        <Route path="/energy"   element={<EnergyPage />} />
        <Route path="/rooms"    element={<Rooms />} />
        <Route path="/room/:id" element={<RoomDetail />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}