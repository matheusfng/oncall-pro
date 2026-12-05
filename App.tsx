import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoginScreen } from './screens/LoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { HospitalsScreen } from './screens/HospitalsScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AddShiftScreen } from './screens/AddShiftScreen';

function App() {
  return (
    <HashRouter>
        <Routes>
            <Route path="/" element={<LoginScreen />} />
            <Route path="/calendar" element={<Layout><CalendarScreen /></Layout>} />
            <Route path="/hospitals" element={<Layout><HospitalsScreen /></Layout>} />
            <Route path="/dashboard" element={<Layout><DashboardScreen /></Layout>} />
            <Route path="/reports" element={<Layout><ReportsScreen /></Layout>} />
            <Route path="/settings" element={<Layout><SettingsScreen /></Layout>} />
            <Route path="/add-shift" element={<AddShiftScreen />} />
        </Routes>
    </HashRouter>
  );
}

export default App;
