export const ROOMS = [
  { id: 'r210d', name: 'Room 210D', temp: 22.1, humidity: 47, co2: 812,  hvac: 'Cooling',    light: 80,  occupied: true,  setpoint: 21 },
  { id: 'r211',  name: 'Room 211',  temp: 24.3, humidity: 52, co2: 940,  hvac: 'Idle',       light: 60,  occupied: true,  setpoint: 22 },
  { id: 'r212',  name: 'Room 212',  temp: 26.0, humidity: 44, co2: 610,  hvac: 'Standby',    light: 0,   occupied: false, setpoint: 22 },
  { id: 'rconf', name: 'Conf. Hall A', temp: 21.8, humidity: 50, co2: 1120, hvac: 'Cooling', light: 100, occupied: true,  setpoint: 20 },
  { id: 'rlob',  name: 'Lobby',     temp: 23.0, humidity: 55, co2: 680,  hvac: 'Ventilating',light: 70,  occupied: true,  setpoint: 23 },
  { id: 'rcorr', name: 'Corridor',  temp: 25.2, humidity: 48, co2: 590,  hvac: 'Standby',    light: 35,  occupied: false, setpoint: 24 },
];

export const AHU_UNITS = [
  { id: 'AHU-01', zone: 'Floor 2 East',  state: 'Cooling',     setpoint: 21, flow: 1800 },
  { id: 'AHU-02', zone: 'Conf. Hall A',  state: 'Cooling',     setpoint: 20, flow: 2400 },
  { id: 'FCU-03', zone: 'Room 211',      state: 'Ventilating', setpoint: 22, flow: 900  },
  { id: 'FCU-04', zone: 'Room 212',      state: 'Standby',     setpoint: 22, flow: 0    },
  { id: 'AHU-05', zone: 'Lobby',         state: 'Cooling',     setpoint: 23, flow: 1500 },
  { id: 'FCU-06', zone: 'Corridor',      state: 'Standby',     setpoint: 24, flow: 0    },
];

export const ALERTS = [
  { id: 1, level: 'critical', room: 'Conf. Hall A', msg: 'CO₂ at 1120 ppm — threshold exceeded (1000 ppm)', age: '2 min ago', action: 'Auto-ventilation triggered' },
  { id: 2, level: 'warning',  room: 'Room 211',     msg: 'HVAC idle while occupied — temperature rising',   age: '8 min ago', action: 'Agent reviewing schedule' },
  { id: 3, level: 'info',     room: 'Room 212',     msg: 'Pre-condition starts 20 min before 1:00 PM meeting', age: 'Just now', action: 'Awaiting confirmation' },
];

export const MEETINGS = [
  { time: '09:00', name: 'Graduation committee review', room: 'Room 210D',    status: 'done'   },
  { time: '11:00', name: 'BMS demo & agent walkthrough', room: 'Conf. Hall A', status: 'active' },
  { time: '13:00', name: 'AI integration review',        room: 'Room 212',    status: 'next'   },
  { time: '15:30', name: 'Voice interface testing',      room: 'Room 210D',   status: 'upcoming'},
  { time: '17:00', name: 'Facilities weekly sync',       room: 'Conf. Hall A', status: 'upcoming'},
];

export const ENERGY_HOURLY = [
  { h: '6AM', kwh: 0.4, target: 3.0 },
  { h: '7AM', kwh: 0.9, target: 3.0 },
  { h: '8AM', kwh: 1.4, target: 3.0 },
  { h: '9AM', kwh: 2.2, target: 3.0 },
  { h: '10AM',kwh: 2.6, target: 3.0 },
  { h: '11AM',kwh: 2.9, target: 3.0 },
  { h: '12PM',kwh: 2.4, target: 3.0 },
  { h: '1PM', kwh: 2.1, target: 3.0 },
  { h: '2PM', kwh: 2.6, target: 3.0 },
  { h: '3PM', kwh: 2.8, target: 3.0 },
  { h: '4PM', kwh: 2.0, target: 3.0 },
  { h: '5PM', kwh: 1.5, target: 3.0 },
];

export const ENERGY_BY_SYSTEM = [
  { name: 'HVAC', kwh: 14.2 },
  { name: 'Lighting', kwh: 4.8 },
  { name: 'Elevators', kwh: 2.1 },
  { name: 'IT/AV', kwh: 2.6 },
  { name: 'Other', kwh: 1.1 },
];

export const KPI = {
  activeZones: 8,
  totalZones: 12,
  avgTemp: 22.4,
  energyToday: 24.8,
  energyEod: 38,
  alerts: 3,
  criticalAlerts: 1,
  occupancy: 67,
  occupiedSeats: 34,
  totalSeats: 51,
  avgHumidity: 48,
  avgCO2: 896,
  avgNoise: 41,
  powerDemand: 48.2,
  waterToday: 1240,
};

export const BUILDING_CONTEXT = `You are an intelligent BMS AI assistant managing a smart building called Block C, Floor 2.
Live sensor data:
- 8 of 12 zones active, avg temperature 22.4°C, energy consumed today 24.8 kWh (est. 38 kWh EOD)
- Occupancy: 67% (34 of 51 seats), avg humidity 48%, avg CO₂ 896 ppm, avg noise 41 dB
- Rooms: 210D (22.1°C, occ, cooling, CO₂ 812), 211 (24.3°C, occ, HVAC idle, CO₂ 940), 212 (26°C, empty, standby, CO₂ 610), Conf Hall A (21.8°C, occ, cooling, CO₂ 1120 CRITICAL), Lobby (23°C, occ, ventilating), Corridor (25.2°C, empty, standby)
- HVAC: AHU-01 cooling Floor 2 East at 21°C, AHU-02 cooling Conf Hall at 20°C, FCU-03 ventilating Room 211, FCU-04 standby Room 212, AHU-05 cooling Lobby
- Alerts: CO₂ critical in Conf Hall A (auto-ventilation active), Room 211 HVAC idle while occupied, Room 212 pre-conditioning pending for 1PM meeting
- Meetings: 9AM graduation review (done, 210D), 11AM BMS demo (active, Conf Hall A), 1PM AI review (upcoming, 212), 3:30PM voice testing (upcoming, 210D)
Respond as an expert AI facility manager. Be concise (1-3 sentences). When asked to perform actions, confirm with specific details of what will happen.`;

export const USERS = [
  { id: 1, name: 'Dr. Ahmed Mostafa',   role: 'Facility Manager',    email: 'a.mostafa@campus.edu',  phone: '+20 100 123 4567', room: 'Room 210D', access: 'Admin',    status: 'active',   lastSeen: '2 min ago',   avatar: 'AM' },
  { id: 2, name: 'Eng. Sara Hassan',    role: 'BMS Engineer',        email: 's.hassan@campus.edu',   phone: '+20 101 234 5678', room: 'Room 211',  access: 'Engineer', status: 'active',   lastSeen: '5 min ago',   avatar: 'SH' },
  { id: 3, name: 'Omar Khalil',         role: 'IT Administrator',    email: 'o.khalil@campus.edu',   phone: '+20 102 345 6789', room: 'Conf. Hall A', access: 'Admin', status: 'active',lastSeen: 'Just now',    avatar: 'OK' },
  { id: 4, name: 'Nour El-Din',         role: 'Security Officer',    email: 'n.eldin@campus.edu',    phone: '+20 103 456 7890', room: 'Lobby',     access: 'Security', status: 'active',   lastSeen: '12 min ago',  avatar: 'NE' },
  { id: 5, name: 'Layla Ibrahim',       role: 'Research Assistant',  email: 'l.ibrahim@campus.edu',  phone: '+20 104 567 8901', room: 'Room 212',  access: 'Standard', status: 'inactive', lastSeen: '1 hour ago',  avatar: 'LI' },
  { id: 6, name: 'Prof. Karim Saad',    role: 'Department Head',     email: 'k.saad@campus.edu',     phone: '+20 105 678 9012', room: 'Room 210D', access: 'Admin',    status: 'active',   lastSeen: '30 min ago',  avatar: 'KS' },
  { id: 7, name: 'Mona Farouk',         role: 'Office Coordinator',  email: 'm.farouk@campus.edu',   phone: '+20 106 789 0123', room: 'Conf. Hall A', access: 'Standard', status: 'active', lastSeen: '8 min ago', avatar: 'MF' },
  { id: 8, name: 'Youssef Mahmoud',     role: 'Maintenance Tech',    email: 'y.mahmoud@campus.edu',  phone: '+20 107 890 1234', room: 'Corridor',  access: 'Maintenance', status: 'active', lastSeen: '45 min ago', avatar: 'YM' },
];

export const ROOM_HISTORY = {
  r210d: [
    { time: '06:00', temp: 26.5, humidity: 42, co2: 580 },
    { time: '07:00', temp: 25.8, humidity: 43, co2: 600 },
    { time: '08:00', temp: 24.2, humidity: 45, co2: 680 },
    { time: '09:00', temp: 22.8, humidity: 46, co2: 750 },
    { time: '10:00', temp: 22.3, humidity: 47, co2: 800 },
    { time: '11:00', temp: 22.1, humidity: 47, co2: 812 },
    { time: '12:00', temp: 22.0, humidity: 48, co2: 820 },
  ],
  r211: [
    { time: '06:00', temp: 27.0, humidity: 48, co2: 560 },
    { time: '07:00', temp: 26.5, humidity: 49, co2: 590 },
    { time: '08:00', temp: 25.8, humidity: 50, co2: 660 },
    { time: '09:00', temp: 25.0, humidity: 51, co2: 780 },
    { time: '10:00', temp: 24.6, humidity: 52, co2: 860 },
    { time: '11:00', temp: 24.3, humidity: 52, co2: 940 },
    { time: '12:00', temp: 24.5, humidity: 53, co2: 960 },
  ],
  r212: [
    { time: '06:00', temp: 28.0, humidity: 41, co2: 540 },
    { time: '07:00', temp: 27.5, humidity: 42, co2: 555 },
    { time: '08:00', temp: 27.0, humidity: 43, co2: 570 },
    { time: '09:00', temp: 26.8, humidity: 43, co2: 590 },
    { time: '10:00', temp: 26.5, humidity: 44, co2: 600 },
    { time: '11:00', temp: 26.2, humidity: 44, co2: 610 },
    { time: '12:00', temp: 26.0, humidity: 44, co2: 610 },
  ],
  rconf: [
    { time: '06:00', temp: 25.0, humidity: 44, co2: 600 },
    { time: '07:00', temp: 24.2, humidity: 45, co2: 650 },
    { time: '08:00', temp: 23.0, humidity: 47, co2: 720 },
    { time: '09:00', temp: 22.5, humidity: 48, co2: 820 },
    { time: '10:00', temp: 22.0, humidity: 49, co2: 950 },
    { time: '11:00', temp: 21.8, humidity: 50, co2: 1120 },
    { time: '12:00', temp: 21.8, humidity: 50, co2: 1140 },
  ],
};
