# The Portal - Service Marketplace Platform

## 🚀 Overview

The Portal is a full-stack service marketplace platform built with:
- **Backend**: Node.js + Express + SQLite
- **Frontend**: React + Vite
- **Authentication**: JWT + bcryptjs
- **Database**: SQLite (better-sqlite3)

## 📋 Features

### For Customers
- Browse service categories (General Store, Book Store, House, Rentals, Health, Workforce)
- Book services with real-time pricing
- Track booking history
- User authentication & profile

### For Service Providers
- Register as a provider
- View available bookings
- Accept/reject bookings
- Track earnings and ratings
- Provider dashboard with statistics

### For Admins
- User management (add, block, unblock)
- View all bookings across platform
- System statistics
- Admin portal

## 📦 Installation

### Prerequisites
- Node.js 16+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Install additional packages if needed
npm install better-sqlite3 vite @vitejs/plugin-react react react-dom

# Start backend server (runs on port 3000)
npm start

# In separate terminal, start React development server (port 5173)
npm run dev
```

## 🏗️ Project Structure

```
The POrtal/
├── server.js                 # Express backend
├── database.js              # SQLite initialization
├── portal.db                # SQLite database file
├── data.json                # Legacy data (can be removed)
├── vite.config.js           # Vite configuration
├── package.json             # Dependencies & scripts
├── public/
│   └── index.html           # React HTML template
└── src/
    ├── main.jsx             # React entry point
    ├── App.jsx              # Main App component
    ├── index.css            # Global styles
    ├── components/
    │   ├── AuthPanel.jsx    # Login/Register
    │   ├── Marketplace.jsx  # Main booking interface
    │   ├── ProviderDashboard.jsx  # Provider view
    │   └── AdminPanel.jsx   # Admin controls
    └── styles/
        ├── auth.css
        ├── marketplace.css
        ├── provider.css
        └── admin.css
```

## 🔐 Authentication

### Default Admin Account
- Email: `admin@example.com`
- Password: `admin123`

### API Endpoints

#### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

#### Bookings
- `GET /api/bookings` - Get user's bookings (or all if admin)
- `POST /api/bookings` - Create new booking

#### Provider
- `GET /api/provider/dashboard` - Get provider stats
- `POST /api/provider/bookings/:id/accept` - Accept booking

#### Admin
- `GET /api/admin/users` - List users
- `POST /api/admin/users` - Add user
- `POST /api/admin/users/block` - Block user
- `POST /api/admin/users/unblock` - Unblock user
- `DELETE /api/admin/users/:email` - Remove user

## 🌐 Deployment

### Heroku Deployment

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Environment Variables

Create `.env` file for production:

```
PORT=3000
JWT_SECRET=your-secret-key
NODE_ENV=production
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t the-portal .
docker run -p 3000:3000 the-portal
```

## 🗄️ Database Migration

The app uses SQLite with better-sqlite3. Database initializes automatically on first run.

To reset database:
```bash
rm portal.db
npm start
```

## 📱 Development

### Start Development Servers

Terminal 1 (Backend):
```bash
npm start
```

Terminal 2 (Frontend dev server):
```bash
npm run dev
```

Frontend will be available at `http://localhost:5173` with API proxy to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

Builds React app to `dist/` folder.

## 🧪 Testing

### Test API with curl

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","role":"customer"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Get categories
curl http://localhost:3000/api/categories
```

## 📊 Architecture

```
User Browser
    ↓
React Frontend (Vite)
    ↓
Express Backend (Node.js)
    ↓
SQLite Database
```

## 🔒 Security Features

- JWT-based authentication
- Bcrypt password hashing
- CORS protection
- Role-based access control (RBAC)
- Admin-only protected endpoints

## 🚀 Future Enhancements

- [ ] Email notifications
- [ ] Payment integration (Stripe/PayPal)
- [ ] Real-time notifications (WebSocket)
- [ ] Service provider ratings & reviews
- [ ] Advanced search & filters
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] Automated billing system

## 📝 License

MIT

## 👥 Support

For issues and features, please open a GitHub issue.

---

**Last Updated**: March 2026
