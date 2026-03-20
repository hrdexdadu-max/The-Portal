# 🚀 The Portal - Quick Deployment Checklist

## Pre-Deployment (Local Machine)

### 1. Install Node Dependencies & Build React
```bash
cd "c:\Users\HRDex\The Portal"

# Install all packages (including React, Vite, SQLite, dotenv)
npm install

# Build React app (creates dist/ folder)
npm run build
```

### 2. Verify Build Succeeded
```bash
# Check if dist folder exists with index.html
ls dist/
# Should show: index.html, assets/ folder
```

---

## Deploy to Heroku

### Option A: Automated Script (macOS/Linux/WSL)
```bash
bash deploy-heroku.sh
```
This script will:
- Build React app
- Initialize git
- Create Heroku app
- Set JWT_SECRET
- Deploy and show live URL

---

### Option B: Manual Steps

#### 1. Install Heroku CLI
- **macOS**: `brew install heroku/brew/heroku`
- **Windows**: Download from https://devcenter.heroku.com/articles/heroku-cli
- **Linux**: `curl https://cli-assets.heroku.com/install.sh | sh`

#### 2. Login to Heroku
```bash
heroku login
# Opens browser for authentication
```

#### 3. Initialize Git (if not done)
```bash
cd "c:\Users\HRDex\The Portal"
git init
git add .
git commit -m "Portal app - ready for Heroku"
```

#### 4. Create Heroku App
```bash
heroku create the-portal-app
# Use unique name, e.g., the-portal-abc123
```

#### 5. Set Environment Variables
```bash
# Generate random secret for JWT
heroku config:set JWT_SECRET=your-super-secret-key-here
heroku config:set NODE_ENV=production
```

#### 6. Deploy
```bash
# If main branch
git push heroku main

# OR if master branch
git push heroku master
```

#### 7. View Logs
```bash
heroku logs --tail
# Watch real-time logs during startup
```

#### 8. Open App
```bash
heroku open
# Opens your live app in browser
```

---

## Verify Deployment

### Test Endpoints
```bash
# Check server is running
curl https://your-app-name.herokuapp.com

# Test categories endpoint
curl https://your-app-name.herokuapp.com/api/categories

# Test register
curl -X POST https://your-app-name.herokuapp.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","role":"customer"}'
```

### Test Web UI
- Visit: `https://your-app-name.herokuapp.com`
- Login with: `admin@example.com` / `admin123`
- Try booking a service

---

## Troubleshooting

### Build fails: "npm: command not found"
- Ensure Node.js is installed: `node --version`
- Reinstall Node from https://nodejs.org

### Deployment fails: Git not initialized
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

### App crashes: Check logs
```bash
heroku logs --tail
# Look for error messages and fix locally
# Then recommit and push: git push heroku main
```

### Database not persisting
- App uses SQLite file-based DB: `portal.db`
- Heroku has ephemeral filesystem: files are deleted on restart
- **Fix**: Migrate to Heroku Postgres (paid) or Railway/Railway instead

```bash
# To use Heroku Postgres
heroku addons:create heroku-postgresql:hobby-dev
```

---

## Alternative: Deploy to Railway (No Credit Card)

Railway is Heroku's modern alternative with better free tier:

1. Go to https://railway.app
2. Connect GitHub (or upload repo)
3. Railway auto-detects Node.js app
4. Click Deploy
5. Done! 🎉

---

## Next Steps

### Local Testing Before Deploy
```bash
# Start server locally
npm start

# In another terminal, start React dev server
npm run dev

# Visit http://localhost:3000
```

### After Successful Deploy
1. ✅ Share app URL: `https://your-app-name.herokuapp.com`
2. ✅ Monitor: `heroku logs --tail`
3. ✅ Scale if needed: `heroku dyno:scale web=2`
4. ✅ Monitor costs: Heroku dashboard

---

## Security Checklist

Before deploying to production:
- [ ] JWT_SECRET is random & strong (30+ chars)
- [ ] NODE_ENV=production
- [ ] .env file is NOT committed to git (.gitignore ✅)
- [ ] Admin password changed from default
- [ ] CORS origins restricted to your domain
- [ ] Database backups scheduled (for production)

---

## File Structure Ready for Deployment

```
The Portal/
├── server.js (Express API)
├── database.js (SQLite setup)
├── package.json (dependencies + scripts)
├── Procfile (Heroku config)
├── .env (environment vars - NOT in git)
├── .env.example (template for .env)
├── .gitignore (excludes node_modules, dist, .env)
├── vite.config.js (React build config)
├── src/ (React components)
├── dist/ (React build - created by npm run build)
├── README.md (setup guide)
└── DEPLOYMENT.md (this file)
```

---

## Support

For more info:
- Heroku Docs: https://devcenter.heroku.com/
- Node.js + Express: https://nodejs.org/
- React: https://react.dev
- Vite: https://vitejs.dev
