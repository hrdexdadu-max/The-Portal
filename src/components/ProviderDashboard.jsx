import { useState, useEffect } from 'react';
import '../styles/provider.css';
import { apiUrl } from '../api';

export default function ProviderDashboard({ token, user }) {
  const [provider, setProvider] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0 });

  useEffect(() => {
    loadProviderData();
  }, [token]);

  async function loadProviderData() {
    try {
      const res = await fetch(apiUrl('/api/provider/dashboard'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProvider(data.provider);
        setBookings(data.bookings);
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to load provider data', err);
    }
  }

  async function acceptBooking(bookingId) {
    try {
      const res = await fetch(apiUrl(`/api/provider/bookings/${bookingId}/accept`), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        loadProviderData();
      }
    } catch (err) {
      console.error('Error accepting booking', err);
    }
  }

  if (!provider) {
    return <div className="provider-dashboard"><p>Loading provider data...</p></div>;
  }

  return (
    <div className="provider-dashboard">
      <div className="provider-header">
        <h2>{provider.storeName}</h2>
        <p>Category: {provider.category}</p>
        <div className="stats-grid">
          <div className="stat">
            <strong>Total Earnings</strong>
            <p>₹{provider.totalEarnings}</p>
          </div>
          <div className="stat">
            <strong>Rating</strong>
            <p>⭐ {provider.rating.toFixed(1)}</p>
          </div>
          <div className="stat">
            <strong>Pending Bookings</strong>
            <p>{stats.pending}</p>
          </div>
          <div className="stat">
            <strong>Accepted</strong>
            <p>{stats.accepted}</p>
          </div>
        </div>
      </div>

      <div className="bookings-section">
        <h3>Available Bookings</h3>
        <div className="bookings-grid">
          {bookings.length === 0 ? (
            <p>No bookings available</p>
          ) : (
            bookings.map(b => (
              <div key={b.id} className="booking-item">
                <h4>{b.category} → {b.subcategory}</h4>
                <p>Customer: {b.userEmail}</p>
                <p>Amount: ₹{b.total}</p>
                <p>Delivery: {b.deliveryAddress}</p>
                {b.status === 'pending' && (
                  <button onClick={() => acceptBooking(b.id)} className="btn-accept">
                    Accept Booking
                  </button>
                )}
                <span className={`badge status-${b.status}`}>{b.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
