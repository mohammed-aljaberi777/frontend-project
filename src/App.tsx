import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { Toaster } from './components/ui/sonner';
import { UserProvider, useUser } from './contexts/UserContext';
import { MeetingsProvider } from './contexts/MeetingsContext';
import { NotificationsProvider } from './contexts/NotificationsContext';
import { ReportsProvider } from './contexts/ReportsContext';

function AppContent() {
  const { userProfile, isLoading } = useUser();
  const [isDarkMode, setIsDarkMode] = useState(true);

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-[#0a0e1a]' : 'bg-[#f8f9fa]'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3b82f6] mx-auto mb-4"></div>
          <p className={isDarkMode ? 'text-white' : 'text-[#1a1a1a]'}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <LoginPage isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
  }

  const getUserType = () => {
    if (userProfile.role.includes('admin')) return 'admin';
    if (userProfile.role.includes('dean')) return 'dean';
    return 'director';
  };

  return (
    <NotificationsProvider>
      <MeetingsProvider>
        <ReportsProvider>
          <Dashboard 
            user={{
              name: userProfile.name,
              email: userProfile.email,
              department: userProfile.department,
              phone: userProfile.phone,
            }}
            onLogout={() => {
              localStorage.clear();
              window.location.href = '/login';
            }}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            userType={getUserType()}
          />
          <Toaster />
        </ReportsProvider>
      </MeetingsProvider>
    </NotificationsProvider>
  );
}

export default function App() {
  return (
    <Router>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </Router>
  );
}