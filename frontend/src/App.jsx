import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import PredictForm from './components/PredictForm';
import BulkUpload from './components/BulkUpload';
import HistoryTable from './components/HistoryTable';
import AboutDeveloper from './components/AboutDeveloper';
import Footer from './components/Footer';
import Login from './components/Login';
import Register from './components/Register';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('sentify_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sentify_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [isRegistering, setIsRegistering] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize theme from local storage
  const [theme, setTheme] = useState(() => localStorage.getItem('sentify_theme') || 'dark');

  // Sync theme changes with body class
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('sentify_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Fetch stats with JWT authorization
  const fetchStats = async () => {
    if (!token) return;
    setLoading(true);
    try {
      setError(null);
      const response = await fetch('http://127.0.0.1:5000/api/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleLogout();
          throw new Error('Your session expired. Please log in again.');
        }
        throw new Error('Failed to retrieve statistics.');
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Ensure the Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStats();
    }
  }, [token]);

  const handleAuthSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setIsRegistering(false);
    setActiveTab('overview');
  };

  const handleLogout = () => {
    localStorage.removeItem('sentify_token');
    localStorage.removeItem('sentify_user');
    setToken(null);
    setUser(null);
    setStats(null);
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <DashboardOverview 
            stats={stats} 
            loading={loading} 
            error={error} 
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'analyze':
        return <PredictForm onPredictionComplete={fetchStats} />;
      case 'upload':
        return <BulkUpload onUploadComplete={fetchStats} />;
      case 'history':
        return <HistoryTable onHistoryChanged={fetchStats} />;
      case 'developer':
        return <AboutDeveloper />;
      default:
        return (
          <DashboardOverview 
            stats={stats} 
            loading={loading} 
            error={error} 
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
    }
  };

  // If not logged in, render authentication flow
  if (!token) {
    if (isRegistering) {
      return <Register onToggleLogin={() => setIsRegistering(false)} />;
    }
    return (
      <Login 
        onAuthSuccess={handleAuthSuccess} 
        onToggleRegister={() => setIsRegistering(true)} 
      />
    );
  }

  // If logged in, render full workspace dashboard
  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
      />
      
      {/* Main Content Pane */}
      <main className="main-content">
        {renderActivePage()}
        
        {/* Project Footer */}
        <Footer theme={theme} toggleTheme={toggleTheme} />
      </main>
    </div>
  );
}

export default App;
