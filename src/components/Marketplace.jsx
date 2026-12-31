import { useState, useEffect } from 'react';
import '../styles/marketplace.css';
import { apiUrl } from '../api';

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
      const res = await fetch(apiUrl('/api/categories'));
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
      const res = await fetch(apiUrl('/api/bookings'), {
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
  const [subcategory, setSubcategory] = useState(Object.keys(config.subcategories)[0]);
  const [selectedItems, setSelectedItems] = useState({});
  const [quantity, setQuantity] = useState({});
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSubcategory(Object.keys(config.subcategories)[0]);
    setSelectedItems({});
    setQuantity({});
    setMessage('');
  }, [category, config]);

  function calculateTotal() {
    const subConfig = config.subcategories[subcategory];
    let total = 0;
    if (subConfig.items) {
      subConfig.items.forEach(item => {
        if (selectedItems[item.name]) {
          total += item.price * (quantity[item.name] || 1);
        }
      });
    }
    if (subConfig.fixedDeliveryCharge) {
      total += subConfig.fixedDeliveryCharge;
    }
    if (subConfig.hasRiderCharges && subConfig.riderCharge) {
      total += subConfig.riderCharge;
    }
    return total;
  }

  async function handleSubmit() {
    if (subConfig.items && Object.keys(selectedItems).length === 0) {
      setMessage('Please select at least one item');
      return;
    }
    try {
      const payload = {
        category,
        subcategory,
        deliveryAddress: deliveryAddress || 'Not provided',
        notes,
        total: calculateTotal()
      };
      const res = await fetch(apiUrl('/api/bookings'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setMessage('Booking created successfully!');
        setSubcategory(Object.keys(config.subcategories)[0]);
        setSelectedItems({});
        setQuantity({});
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

  const subConfig = config.subcategories[subcategory] || {};
  const total = calculateTotal();

  return (
    <div className="booking-form">
      <h3>Book {category}</h3>
      <div className="form-group">
        <label>Service Type</label>
        <select value={subcategory} onChange={e => setSubcategory(e.target.value)}>
          {Object.keys(config.subcategories).map(sub => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
      </div>
      {subConfig.items && (
        <div className="form-group">
          <label>Select Items</label>
          <div className="items-list">
            {subConfig.items.map(item => (
              <div key={item.name} className="item-row">
                <input
                  type="checkbox"
                  id={item.name}
                  checked={selectedItems[item.name] || false}
                  onChange={e => setSelectedItems({...selectedItems, [item.name]: e.target.checked})}
                />
                <label htmlFor={item.name}>{item.name} - Rs. {item.price}</label>
                {selectedItems[item.name] && (
                  <input
                    type="number"
                    min="1"
                    value={quantity[item.name] || 1}
                    onChange={e => setQuantity({...quantity, [item.name]: parseInt(e.target.value)})}
                    className="qty-input"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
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
      <div className="price-summary">
        <p><strong>Total: Rs. {total}</strong></p>
      </div>
      <button onClick={handleSubmit} className="btn-primary">Book Now</button>
      {message && <div className="message">{message}</div>}
    </div>
  );
}
