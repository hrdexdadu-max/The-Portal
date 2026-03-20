import { useState, useEffect } from 'react';
import '../styles/marketplace.css';

export default function Marketplace({ token, user }) {
  const [categories, setCategories] = useState({});
  const [selected, setSelected] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    loadCategories();
    loadBookings();
  }, [token]);

  async function loadCategories() {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
      if (Object.keys(data).length > 0) {
        setSelected(Object.keys(data)[0]);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  }

  async function loadBookings() {
    try {
      const res = await fetch('/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error('Failed to load bookings', err);
    }
  }

  return (
    <div className="marketplace">
      <div className="categories-section">
        <h3>Service Categories</h3>
        <div className="category-tabs">
          {Object.keys(categories).map(cat => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`tab ${selected === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {selected && categories[selected] && (
        <BookingForm
          category={selected}
          config={categories[selected]}
          token={token}
          onBookingComplete={loadBookings}
        />
      )}

      <div className="bookings-section">
        <h3>Your Bookings ({bookings.length})</h3>
        <div className="bookings-list">
          {bookings.length === 0 ? (
            <p>No bookings yet</p>
          ) : (
            bookings.map(b => (
              <div key={b.id} className="booking-card">
                <p><strong>{b.category} → {b.subcategory}</strong></p>
                <p>Amount: ₹{b.total}</p>
                <p className={`status status-${b.status}`}>{b.status}</p>
                <p className="date">{new Date(b.timestamp).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function BookingForm({ category, config, token, onBookingComplete }) {
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit() {
    try {
      const payload = {
        category,
        subcategory: Object.keys(config.subcategories)[0],
        deliveryAddress: deliveryAddress || 'Not provided',
        notes,
        total: 500 // Simplified for MVP
      };
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setMessage('Booking created successfully!');
        setDeliveryAddress('');
        setNotes('');
        onBookingComplete();
      } else {
        const err = await res.json();
        setMessage('Booking failed: ' + err.error);
      }
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  }

  return (
    <div className="booking-form">
      <h3>Book {category}</h3>
      <div className="form-group">
        <label>Delivery Address</label>
        <input
          type="text"
          value={deliveryAddress}
          onChange={e => setDeliveryAddress(e.target.value)}
          placeholder="GPS or address"
        />
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Additional instructions"
        />
      </div>
      <button onClick={handleSubmit} className="btn-primary">Book Now</button>
      {message && <div className="message">{message}</div>}
    </div>
  );
}
