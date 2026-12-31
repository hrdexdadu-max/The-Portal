import { useState } from 'react';
import '../styles/auth.css';
import { apiUrl } from '../api';

export default function AuthPanel({ onLogin }) {
  const [mode, setMode] = useState('login'); // login, register, or provider-setup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('General Store');
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');

  async function handleLogin() {
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Login successful!');
        onLogin(data.token, data.user);
      } else {
        setMessage('Login failed: ' + data.error);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  async function handleRegister() {
    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        if (role === 'provider') {
          setToken(data.token);
          setUser(data.user);
          setMode('provider-setup');
          setMessage('Now set up your provider store!');
        } else {
          setMessage('Registration successful! Please login.');
          setMode('login');
        }
      } else {
        setMessage('Registration failed: ' + data.error);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  async function handleProviderSetup() {
    if (!storeName || !category) {
      setMessage('Please fill all fields');
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/provider/register'), {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ storeName, category })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Provider store created successfully!');
        onLogin(token, user);
      } else {
        setMessage('Provider setup failed: ' + data.error);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{mode === 'login' ? 'Login' : mode === 'register' ? 'Register' : 'Provider Setup'}</h2>
        
        {mode === 'provider-setup' ? (
          <>
            <div className="form-group">
              <label>Store Name</label>
              <input 
                type="text" 
                value={storeName} 
                onChange={e => setStoreName(e.target.value)} 
                placeholder="Your store name"
              />
            </div>
            <div className="form-group">
              <label>Service Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                <option value="General Store">General Store</option>
                <option value="Book Store">Book Store</option>
                <option value="House">House Services</option>
                <option value="Rentals">Rentals</option>
                <option value="Health">Health</option>
                <option value="Workforce">Workforce</option>
              </select>
            </div>
            <button onClick={handleProviderSetup} className="btn-primary">
              Complete Setup
            </button>
            <button onClick={() => setMode('login')} className="btn-link">
              Skip for now (can edit later)
            </button>
          </>
        ) : (
          <>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label>Role</label>
                <select value={role} onChange={e => setRole(e.target.value)}>
                  <option value="customer">Customer</option>
                  <option value="provider">Service Provider</option>
                </select>
              </div>
            )}
            <button onClick={mode === 'login' ? handleLogin : handleRegister} className="btn-primary">
              {mode === 'login' ? 'Login' : 'Register'}
            </button>
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="btn-link">
              {mode === 'login' ? "Don't have an account? Register" : 'Already have an account? Login'}
            </button>
          </>
        )}
        {message && <div className="message">{message}</div>}
        {mode === 'login' && (
          <div className="demo-info">
            <p><strong>Demo Admin:</strong></p>
            <p>Email: admin@example.com</p>
            <p>Password: admin123</p>
          </div>
        )}
      </div>
    </div>
  );
}
