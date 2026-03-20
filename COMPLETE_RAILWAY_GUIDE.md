# 🚀 Complete Railway Deployment Guide

## Step 1: Push Code to GitHub

### 1.1 Create GitHub Repository
1. Go to: https://github.com/new
2. Repository name: `the-portal` (or any name you like)
3. Make it **Public** or **Private**
4. **DO NOT** initialize with README (we already have one)
5. Click **"Create repository"**

### 1.2 Push Your Code
```bash
cd "c:\Users\HRDex\The Portal"

# Add GitHub remote (replace YOUR_USERNAME and YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push code
git push -u origin master
```

### 1.3 Verify on GitHub
- Refresh your GitHub repository page
- You should see all your files: `server.js`, `package.json`, `src/`, etc.

---

## Step 2: Deploy to Railway

### 2.1 Create Railway Account
1. Go to: https://railway.app
2. Click **"Sign up with GitHub"** (recommended)
3. Authorize Railway to access your GitHub

### 2.2 Deploy Your App
1. Click **"New Project"**
2. Choose **"Deploy from GitHub"**
3. Search for your repository: `the-portal`
4. Click on your repository
5. Click **"Deploy"**

### 2.3 Wait for Deployment
- Railway will show: "Building..." (takes 2-3 minutes)
- Status will change to: "Success ✅"

### 2.4 Set Environment Variables
1. In Railway dashboard, click your project
2. Go to **"Variables"** tab
3. Add these variables:
   ```
   JWT_SECRET=portal-secret-change-this-in-production-12345
   NODE_ENV=production
   ```
4. Click **"Add"** for each
5. Railway will auto-restart with new variables

### 2.5 Your App is Live!
- Railway gives you a URL like: `https://the-portal-production.up.railway.app`
- Click the URL to open your live app!

---

## Step 3: Test Your Live App

### Login Credentials
- **Email**: `admin@example.com`
- **Password**: `admin123`

### Test Features
1. ✅ Login as admin
2. ✅ View marketplace categories
3. ✅ Book a service (General Store → Grocery)
4. ✅ Check admin panel (user management)
5. ✅ Try provider registration

---

## Troubleshooting

### Build Fails
- Check Railway logs: Click "View Logs" in dashboard
- Common issue: Missing environment variables

### App Won't Start
- Check if `JWT_SECRET` is set in Railway variables
- Verify `package.json` has correct scripts

### Database Issues
- Railway provides PostgreSQL, but your app uses SQLite
- SQLite works fine on Railway (file-based)

---

## Railway Free Tier Limits
- ✅ 512MB RAM (enough for your app)
- ✅ 1GB disk space
- ✅ Unlimited bandwidth
- ❌ Sleeps after 30 minutes of inactivity (wakes on request)

---

## Need Help?
- Railway Docs: https://docs.railway.app/
- Your code is production-ready!
- All dependencies included in `package.json`

**Ready to deploy? Go to GitHub → Railway!** 🚀