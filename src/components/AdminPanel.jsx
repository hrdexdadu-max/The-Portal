import { useState, useEffect } from 'react';
import '../styles/admin.css';
import { apiUrl } from '../api';

export default function AdminPanel({ token, user }) {
  const [users, setUsers] = useState([]);
  const [adminState, setAdminState] = useState({ users: [], blocked: [] });
  const [newEmail, setNewEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAdminData();
  }, [token]);

  async function loadAdminData() {
    try {
      const res = await fetch(apiUrl('/api/admin/users'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdminState(data);
      }
    } catch (err) {
      console.error('Failed to load admin data', err);
    }
  }

  async function blockUser(email) {
    try {
      const res = await fetch(apiUrl('/api/admin/users/block'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        const data = await res.json();
        setAdminState(data);
        setMessage(`Blocked ${email}`);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  async function unblockUser(email) {
    try {
      const res = await fetch(apiUrl('/api/admin/users/unblock'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        const data = await res.json();
        setAdminState(data);
        setMessage(`Unblocked ${email}`);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  return (
    <div className="admin-panel">
      <h2>Admin Control Panel</h2>

      <div className="admin-section">
        <h3>User Management</h3>
        <div className="form-group">
          <label>Add User</label>
          <input
            type="email"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            placeholder="user@example.com"
          />
          <button 
            onClick={async () => {
              try {
                const res = await fetch(apiUrl('/api/admin/users'), {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                  },
                  body: JSON.stringify({ email: newEmail })
                });
                if (res.ok) {
                  loadAdminData();
                  setNewEmail('');
                  setMessage('User added');
                }
              } catch (err) {
                setMessage('Error: ' + err.message);
              }
            }}
            className="btn-primary"
          >
            Add User
          </button>
        </div>

        <h4>Active Users ({adminState.users.length})</h4>
        <table className="users-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {adminState.users.map(email => (
              <tr key={email}>
                <td>{email}</td>
                <td>
                  <button 
                    onClick={() => blockUser(email)}
                    className={adminState.blocked.includes(email) ? 'btn-disabled' : 'btn-block'}
                  >
                    {adminState.blocked.includes(email) ? 'Blocked' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h4>Blocked Users ({adminState.blocked.length})</h4>
        <div className="blocked-list">
          {adminState.blocked.map(email => (
            <div key={email} className="blocked-item">
              <span>{email}</span>
              <button onClick={() => unblockUser(email)} className="btn-unblock">
                Unblock
              </button>
            </div>
          ))}
        </div>
      </div>

      {message && <div className="message">{message}</div>}
    </div>
  );
}
