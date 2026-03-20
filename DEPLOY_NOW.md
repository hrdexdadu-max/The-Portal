# ⚡ QUICK START: Deploy Portal to Heroku (No Local Build Needed!)

## ⚠️ Important: Windows Build Tools Issue
The `better-sqlite3` package requires Visual Studio Build Tools on Windows, which causes local `npm install` to fail. **Don't worry!** Heroku handles this automatically on their Linux servers.

**Solution:** Skip local npm install and push directly to Heroku. Heroku's build process will handle everything.

---

## 🚀 3-Minute Deployment

### Step 1: Install Heroku CLI
Download from: https://devcenter.heroku.com/articles/heroku-cli

Verify installation:
```bash
heroku --version
```

### Step 2: Initialize Git
From `c:\Users\HRDex\The Portal` directory:
```bash
git init
git add .
git commit -m "Portal app ready for Heroku"
```

### Step 3: Create Heroku Account & Login
1. Go to https://www.heroku.com/
2. Sign up (free account)
3. In terminal: `heroku login` (opens browser for auth)

### Step 4: Create App on Heroku
```bash
heroku create the-portal-app
```
(Replace `the-portal-app` with unique name like `the-portal-abc123`)

### Step 5: Set Environment Variables
```bash
heroku config:set JWT_SECRET=your-super-secret-key-12345!@#$%
heroku config:set NODE_ENV=production
```

### Step 6: Deploy!
```bash
git push heroku main
```

**That's it!** Heroku will:
- ✅ Detect Node.js project
- ✅ Run `npm install` (on Linux - no build tools issue!)
- ✅ Build React app with Vite
- ✅ Start the server
- ✅ Show you the URL

---

## ✅ Verify It Works

### 1. View Deployment Logs
```bash
heroku logs --tail
```

### 2. Open Your App
```bash
heroku open
```
OR visit: `https://your-app-name.herokuapp.com`

### 3. Test Login
- Email: `admin@example.com`
- Password: `admin123`

### 4. Test Endpoint
```bash
curl https://your-app-name.herokuapp.com/api/categories
```

---

## 🎯 Your App is Live!

Share this URL: `https://your-app-name.herokuapp.com`

---

## 🚨 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Heroku CLI not found" | Download & install from https://devcenter.heroku.com/articles/heroku-cli |
| "Permission denied (publickey)" | Run `heroku login` again |
| "App creation failed" | Use unique name: `heroku create the-portal-unique123` |
| "Git not initialized" | Run `git init && git add . && git commit -m "init"` |
| "Deployment fails - see logs" | Run `heroku logs --tail` to check errors |
| "Database not persisting" | Heroku has ephemeral filesystem. See Alternative below. |

---

## 🔄 Deploy Updates

After making changes locally:
```bash
git add .
git commit -m "Updated feature"
git push heroku main
```

Heroku auto-deploys!

---

## 💡 Alternative: Use Railway (Even Easier!)

Railway.app is a Heroku alternative that's more modern:

1. Go to https://railway.app
2. Click "New Project" → "Deploy from Github"
3. Connect your GitHub account
4. Select your repo
5. **Click Deploy** 🎉

Done! Railway auto-detects Node.js and deploys instantly.

---

## 📝 File Checklist

Your repo should have (it does ✅):
- [x] `server.js` - Express server
- [x] `database.js` - SQLite setup
- [x] `package.json` - Dependencies
- [x] `Procfile` - Heroku config
- [x] `.env.example` - Environment template
- [x] `.gitignore` - Excludes node_modules
- [x] `src/` - React components
- [x] `vite.config.js` - React build

---

## 🔐 Security Note

Change your JWT_SECRET to something random:
```bash
openssl rand -hex 32
```
(Or just use any 30+ character random string)

Then set it:
```bash
heroku config:set JWT_SECRET=your-new-secret-here
```

---

## 📞 Need Help?

- Heroku Docs: https://devcenter.heroku.com/
- Express: https://expressjs.com/
- React: https://react.dev/
- Railway: https://docs.railway.app/
