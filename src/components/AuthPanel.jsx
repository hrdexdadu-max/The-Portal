import { useState } from 'react';
import '../styles/auth.css';

export default function AuthPanel({ onLogin }) {
  const [mode, setMode] = useState('login'); // login or register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [message, setMessage] = useState('');

  async function handleLogin() {
    try {
      const res = await fetch('/api/auth/login', {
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
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Registration successful! Please login.');
        setMode('login');
      } else {
        setMessage('Registration failed: ' + data.error);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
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
        {message && <div className="message">{message}</div>}
        <div className="demo-info">
          <p><strong>Demo Admin:</strong></p>
          <p>Email: admin@example.com</p>
          <p>Password: admin123</p>
        </div>
      </div>
    </div>
  );
}
