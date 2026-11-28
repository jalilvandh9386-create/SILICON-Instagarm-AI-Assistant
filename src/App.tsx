import React from 'react';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/Feedback';
import { AppProvider, useApp } from './context/AppContext';
import { AuthPage } from './pages/AuthPage';
import { BusinessPage } from './pages/BusinessPage';
import { DashboardPage } from './pages/DashboardPage';
import { InstagramPage } from './pages/InstagramPage';
import { PersonalityPage } from './pages/PersonalityPage';
import { SettingsPage } from './pages/SettingsPage';

const AppRouter: React.FC = () => {
  const { session, currentRoute } = useApp();

  if (!session) {
    return <AuthPage />;
  }

  return (
    <AppShell>
      {currentRoute === 'dashboard' && <DashboardPage />}
      {currentRoute === 'instagram' && <InstagramPage />}
      {currentRoute === 'personality' && <PersonalityPage />}
      {currentRoute === 'business' && <BusinessPage />}
      {currentRoute === 'settings' && <SettingsPage />}
    </AppShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
