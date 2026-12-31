import { useState, useEffect } from 'react';
import AuthPanel from './components/AuthPanel';
import Marketplace from './components/Marketplace';
import ProviderDashboard from './components/ProviderDashboard';
import AdminPanel from './components/AdminPanel';
import { apiUrl } from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('portal_token') || null);
  const [view, setView] = useState('marketplace');

  useEffect(() => {
    if (token) {
      verifyToken();
    }
  }, [token]);

  async function verifyToken() {
    try {
      const res = await fetch(apiUrl('/api/auth/me'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        logout();
      }
    } catch (err) {
      console.error('Token verification failed', err);
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('portal_token');
    setView('marketplace');
  }

  if (!user) {
    return <AuthPanel onLogin={(token, user) => {
      setToken(token);
      setUser(user);
      localStorage.setItem('portal_token', token);
    }} />;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🛍️ The Portal</h1>
        <nav className="nav">
          <button onClick={() => setView('marketplace')} className={view === 'marketplace' ? 'active' : ''}>
            Marketplace
          </button>
          {user.role === 'provider' && (
            <button onClick={() => setView('provider')} className={view === 'provider' ? 'active' : ''}>
              My Earnings
            </button>
          )}
          {user.role === 'admin' && (
            <button onClick={() => setView('admin')} className={view === 'admin' ? 'active' : ''}>
              Admin
            </button>
          )}
          <span className="user-info">{user.email} ({user.role})</span>
          <button onClick={logout} className="logout">Logout</button>
        </nav>
      </header>
      <main className="main">
        {view === 'marketplace' && <Marketplace token={token} user={user} />}
        {view === 'provider' && user.role === 'provider' && <ProviderDashboard token={token} user={user} />}
        {view === 'admin' && user.role === 'admin' && <AdminPanel token={token} user={user} />}
      </main>
    </div>
  );
}
