require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db, initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'portal-secret-key';

app.use(cors());
app.use(bodyParser.json());
// Serve React build in production
app.use(express.static(path.join(__dirname, 'dist')));

function decodeToken(req) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET); } catch (err) { return null; }
}

function requireAdmin(req, res) {
  const user = decodeToken(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Admin required' });
    return null;
  }
  return user;
}

const categories = {
  'General Store': {
    description: 'Combined Shopping & Grocery flows',
    subcategories: {
      Grocery: {
        items: [{name:'Rice', price:120}, {name:'Wheat', price:80}, {name:'Sugar', price:110}, {name:'Milk', price:75}],
        fixedDeliveryCharge:150,
        providerName:'General Grocery Provider', storeName:'General Mart', hasRiderCharges:false
      },
      Accessories: {
        items:[{name:'Charger',price:150},{name:'Headset',price:1200},{name:'Wallet',price:450},{name:'Belt',price:250}],
        fixedDeliveryCharge:150,
        providerName:'General Accessories Provider', storeName:'Accessory Hub', hasRiderCharges:true,
        riderCharge:80
      }
    }
  },
  'Book Store': {
    description:'Former Stationary Shop',
    subcategories:{
      'Book Store': {
        items:[{name:'Notebook',price:80},{name:'Pen',price:20},{name:'Textbook',price:450},{name:'Sketchbook',price:220}],
        fixedDeliveryCharge:100,
        providerName:'Book Spot', storeName:'Book Store', hasRiderCharges:true, riderCharge:70
      }
    }
  },
  House: {
    description:'House services',
    subcategories:{
      'Drinking Water': { items:[{name:'Aquafina',price:30},{name:'Nestle',price:32},{name:'Local',price:20}], sizes:['500ml','1L','1.5L','6L','16L'], fixedDeliveryCharge:150, providerName:'Water Service', storeName:'Drinking Water'},
      'Gas Cylinder': { gasTypes:['LPG','LNG','CNG'], sizes:['1kg','2kg','3kg','4kg','5kg','10kg'], pricePerKg:60, fixedDeliveryCharge:150, providerName:'Gas Service', storeName:'Gas Cylinder'}
    }
  },
  Rentals: {
    description:'Vehicle and Property rental services',
    subcategories:{
      'Passenger Vehicle': { vehicles:['Bike','Rikshaw','Car','Van'], comforts:['AC','Non-AC'], baseFare:{Bike:100,Rikshaw:200,Car:450,Van:650}},
      'Commercial Vehicle': { vehicles:['Mazsah','Loader','Truck','Trolley','Pickup'], baseFare:{Mazsah:800,Loader:950,Truck:1800,Trolley:650,Pickup:1250} },
      'Property Residential': { propertyTypes:['Flat','House','Guest House','Hostel'], ratePerRoom:12000 },
      'Property Commercial': { propertyTypes:['Office','School','Showroom','Warehouse','Coaching Centre','Shop'], ratePerRoom:18000 }
    }
  },
  Health: {
    description:'Medical store services',
    subcategories:{
      'Medical Store': { items:[{name:'Paracetamol',price:25},{name:'Cough Syrup',price:120},{name:'Bandage',price:55},{name:'Antibiotic',price:170}], fixedDeliveryCharge:150, providerName:'HealthPlus', storeName:'Medical Store'}
    }
  },
  Workforce: {
    description:'Skilled and Unskilled workforce',
    subcategories:{
      'Skilled': { roles:['Plumber','Electrician','AC Technician','Mason','Solar Technician','Carpenter','Painter'], baseRate:500 },
      'Unskilled': { roles:['Cleaner','Gardener','Labour'], baseRate:300 }
    }
  }
};

app.get('/api/categories', (req, res) => res.json(categories));

app.get('/api/bookings', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  try {
    let bookings;
    if (user.role === 'admin') {
      bookings = db.prepare('SELECT * FROM bookings ORDER BY timestamp DESC').all();
    } else {
      bookings = db.prepare('SELECT * FROM bookings WHERE userId = ? ORDER BY timestamp DESC').all(user.id);
    }
    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/bookings', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  try {
    const { category, subcategory, deliveryAddress, notes, total } = req.body;
    const stmt = db.prepare(`
      INSERT INTO bookings (userId, userEmail, category, subcategory, deliveryAddress, notes, total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    `);
    const result = stmt.run(user.id, user.email, category, subcategory, deliveryAddress, notes, total);
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json(booking);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.get('/api/admin/users', (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  try {
    const users = db.prepare('SELECT id, email, role FROM users').all();
    const blocked = db.prepare('SELECT email FROM admin_state').all().map(b => b.email);
    return res.json({ users: users.map(u => u.email), blocked });
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/admin/users', (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!existing) {
      const hash = bcrypt.hashSync(Math.random().toString(), 8);
      db.prepare('INSERT INTO users (email, passwordHash, role) VALUES (?, ?, ?)').run(email, hash, 'customer');
    }
    const users = db.prepare('SELECT email FROM users').all().map(u => u.email);
    const blocked = db.prepare('SELECT email FROM admin_state').all().map(b => b.email);
    return res.json({ users, blocked });
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/admin/users/block', (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const adminState = db.prepare('SELECT blockedUsers FROM admin_state WHERE id = 1').get();
    const blocked = adminState ? JSON.parse(adminState.blockedUsers || '[]') : [];
    if (!blocked.includes(email)) {
      blocked.push(email);
      db.prepare('UPDATE admin_state SET blockedUsers = ? WHERE id = 1').run(JSON.stringify(blocked));
    }
    const users = db.prepare('SELECT email FROM users').all().map(u => u.email);
    return res.json({ users, blocked });
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/admin/users/unblock', (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    const adminState = db.prepare('SELECT blockedUsers FROM admin_state WHERE id = 1').get();
    let blocked = adminState ? JSON.parse(adminState.blockedUsers || '[]') : [];
    blocked = blocked.filter(b => b !== email);
    db.prepare('UPDATE admin_state SET blockedUsers = ? WHERE id = 1').run(JSON.stringify(blocked));
    const users = db.prepare('SELECT email FROM users').all().map(u => u.email);
    return res.json({ users, blocked });
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { email, password, role = 'customer' } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email + password required' });
  if (!['customer', 'provider'].includes(role)) {
    return res.status(403).json({ error: 'Invalid registration role' });
  }
  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: 'Email taken' });
    const passwordHash = bcrypt.hashSync(password, 8);
    const result = db.prepare('INSERT INTO users (email, passwordHash, role) VALUES (?, ?, ?)').run(email, passwordHash, role);
    const newUser = db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    return res.json({ token, user: newUser });
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email + password required' });
  try {
    const user = db.prepare('SELECT id, email, role, passwordHash FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) return res.status(401).json({ error: 'Invalid credentials' });
    const adminState = db.prepare('SELECT blockedUsers FROM admin_state WHERE id = 1').get();
    const blocked = adminState ? JSON.parse(adminState.blockedUsers || '[]') : [];
    if (blocked.includes(email)) return res.status(403).json({ error: 'User is blocked' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
    return res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return res.json({ user: decoded });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

app.post('/api/provider/register', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  if (user.role !== 'provider') return res.status(403).json({ error: 'Only providers can register store' });
  const { storeName, category } = req.body;
  if (!storeName || !category) return res.status(400).json({ error: 'Store name and category required' });
  try {
    const existing = db.prepare('SELECT id FROM providers WHERE userId = ?').get(user.id);
    if (existing) return res.status(400).json({ error: 'Provider store already exists' });
    const result = db.prepare('INSERT INTO providers (userId, storeName, category, rating, totalEarnings) VALUES (?, ?, ?, ?, ?)').run(user.id, storeName, category, 0, 0);
    const provider = db.prepare('SELECT * FROM providers WHERE id = ?').get(result.lastInsertRowid);
    return res.json(provider);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.delete('/api/admin/users/:email', (req, res) => {
  const user = requireAdmin(req, res);
  if (!user) return;
  const { email } = req.params;
  try {
    db.prepare('DELETE FROM users WHERE email = ?').run(email);
    const users = db.prepare('SELECT email FROM users').all().map(u => u.email);
    const blocked = db.prepare('SELECT email FROM admin_state').all().map(b => b.email);
    return res.json({ users, blocked });
  } catch (err) {
    return res.status(500).json({ error: 'Database error' });
  }
});

app.get('/api/provider/dashboard', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  try {
    const provider = db.prepare('SELECT * FROM providers WHERE userId = ?').get(user.id);
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    const availableBookings = db.prepare(`
      SELECT b.* FROM bookings b
      WHERE b.category = ? AND b.status = 'pending'
      LIMIT 10
    `).all(provider.category);
    const acceptedBookings = db.prepare(`
      SELECT b.*, pb.status as providerStatus, pb.earnings
      FROM bookings b
      JOIN provider_bookings pb ON b.id = pb.bookingId
      WHERE pb.providerId = ?
    `).all(provider.id);
    return res.json({
      provider: {
        storeName: provider.storeName,
        category: provider.category,
        rating: provider.rating,
        totalEarnings: provider.totalEarnings
      },
      availableBookings,
      acceptedBookings,
      bookings: [...availableBookings, ...acceptedBookings],
      stats: { pending: availableBookings.length, accepted: acceptedBookings.length }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.post('/api/provider/bookings/:id/accept', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  const { id } = req.params;
  try {
    const provider = db.prepare('SELECT id FROM providers WHERE userId = ?').get(user.id);
    if (!provider) return res.status(404).json({ error: 'Provider not found' });
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    const earnings = booking.total * 0.2;
    const stmt = db.prepare(`
      INSERT INTO provider_bookings (bookingId, providerId, status, earnings, acceptedAt)
      VALUES (?, ?, 'accepted', ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(id, provider.id, earnings);
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('accepted', id);
    db.prepare('UPDATE providers SET totalEarnings = totalEarnings + ? WHERE id = ?').run(earnings, provider.id);
    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.post('/api/bookings/:id/reject', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  const { id } = req.params;
  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('rejected', id);
    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.post('/api/bookings/:id/complete', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  const { id } = req.params;
  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'accepted') return res.status(400).json({ error: 'Only accepted bookings can be completed' });
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('completed', id);
    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

app.post('/api/bookings/:id/rate', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  let user;
  try { user = jwt.verify(token, JWT_SECRET); } catch (err) { return res.status(401).json({ error: 'Invalid token' }); }
  const { id } = req.params;
  const { rating } = req.body;
  if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });
  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'completed') return res.status(400).json({ error: 'Only completed bookings can be rated' });
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('rated', id);
    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: 'Database error: ' + err.message });
  }
});

// SPA fallback for client-side routes in production
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  return res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Initialize database and start server
initDatabase();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
