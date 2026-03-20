# The Portal - Cloud Deployment Guide

## 🌐 Deployment Options

### 1. Heroku (Easiest for MVP)

**Pros**: Free tier, easy deploy, built-in dyno management  
**Cons**: Limited database size, costs at scale

**Steps:**
```bash
# Install Heroku CLI
brew install heroku/brew/heroku  # macOS
# or download from https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create the-portal-app

# Add environment variables
heroku config:set JWT_SECRET=your-secret-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Open app
heroku open
```

**Procfile** (create in root):
```
web: npm start
```

### 2. AWS (Production Grade)

#### Option A: EC2
- **Cost**: ~$5-20/month
- **Control**: Full server control
- **Scalability**: Manual or use Auto Scaling Groups

```bash
# SSH to EC2 instance
ssh -i your-key.pem ec2-user@your-instance-public-ip

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install nodejs

# Clone repo
git clone <your-repo>
cd the-portal

# Install dependencies
npm install

# Start with PM2 (process manager)
npm install -g pm2
pm2 start server.js
pm2 save
pm2 startup
```

#### Option B: ECS with Docker
- **Cost**: Pay per container
- **Scalability**: Auto-scaling built-in
- **Management**: AWS handles infrastructure

```bash
# Build Docker image
docker build -t the-portal .

# Tag for ECR
docker tag the-portal:latest <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/the-portal:latest

# Push to ECR
aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/the-portal:latest

# Deploy via CloudFormation or manually create ECS task
```

#### Option C: RDS + Lambda + API Gateway
- **Cost**: Per request pricing
- **Scalability**: Automatic infinite scale
- **Serverless**: No servers to manage

### 3. DigitalOcean (Balanced Option)

- **Cost**: $6-12/month droplet
- **Control**: Full root access
- **Simplicity**: One-click deployments available

```bash
# Via DigitalOcean App Platform
1. Connect GitHub repo
2. Auto-deploy on push to main branch
3. Built-in HTTPS, logging, monitoring
```

### 4. Vercel + Supabase (Frontend + Backend)

- **Frontend**: Deploy React to Vercel
- **Backend**: Run Node API on Vercel Functions or separate server
- **Database**: Use Supabase (PostgreSQL)

### 5. Railway (Modern PaaS)

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

## 📦 Database Migration for Production

### From SQLite to PostgreSQL (Heroku Postgres)

```javascript
// migration-script.js
const sqlite3 = require('better-sqlite3');
const { Client } = require('pg');

const sqliteDb = new sqlite3('./portal.db');
const pgClient = new Client({
  connectionString: process.env.DATABASE_URL
});

async function migrate() {
  await pgClient.connect();
  
  // Read from SQLite
  const users = sqliteDb.prepare('SELECT * FROM users').all();
  
  // Write to PostgreSQL
  for (const user of users) {
    await pgClient.query(
      'INSERT INTO users (id, email, passwordHash, role, createdAt) VALUES ($1, $2, $3, $4, $5)',
      [user.id, user.email, user.passwordHash, user.role, user.createdAt]
    );
  }
  
  await pgClient.end();
  console.log('Migration complete!');
}

migrate();
```

## 🚀 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Heroku

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{ secrets.HEROKU_API_KEY }}
          heroku_app_name: "your-app-name"
          heroku_email: "your-email@example.com"
```

## 🔐 Production Security Checklist

- [ ] Use environment variables for secrets (JWT_SECRET, DB_PASSWORD)
- [ ] Enable HTTPS (automatic on Heroku/Vercel/Railway)
- [ ] Set CORS whitelist properly
- [ ] Use strong database passwords
- [ ] Enable database backups
- [ ] Set up monitoring & alerts
- [ ] Use rate limiting for API
- [ ] Enable GDPR compliance (data deletion)
- [ ] Set up logging & audit trail

## 📊 Monitoring & Logging

### Sentry (Error Tracking)
```bash
npm install @sentry/node

# In server.js
const Sentry = require('@sentry/node');
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

### LogRocket (User Session Replay)
```bash
npm install logrocket

# In frontend
import LogRocket from 'logrocket';
LogRocket.init('<APP_ID>');
```

### DataDog (Performance Monitoring)
```bash
npm install dd-trace

# In server.js
require('dd-trace').init();
```

## 💾 Database Backups

### Automated Backups
- **Heroku Postgres**: Automatic daily backups
- **AWS RDS**: Configurable backup retention
- **DigitalOcean**: Database backups available

### Manual Backup Command
```bash
# SQLite
sqlite3 portal.db ".backup '/path/to/backup.db'"

# PostgreSQL
pg_dump $DATABASE_URL > backup.sql

# Restore
psql $DATABASE_URL < backup.sql
```

## 🔄 Blue-Green Deployment

For zero-downtime deployments:

```bash
# Deploy to staging first
git push heroku staging:main

# Test thoroughly

# Promote to production
heroku pipeline:promote --app the-portal-staging
```

## 📈 Scaling Strategy

1. **Start**: Single server (Heroku free/paid, $5-7 DigitalOcean)
2. **Growth**: Database optimization, caching (Redis)
3. **Scale**: Load balancing, multiple app instances
4. **Enterprise**: Microservices, CDN, advanced caching

## 🎯 Cost Estimates

| Platform | Tier | Cost/Month | Use Case |
|----------|------|-----------|----------|
| Heroku | Basic | $7-50 | MVP, small app |
| DigitalOcean | Basic | $6+ | Small-medium |
| AWS EC2 | t3.micro | $8+ | Custom control |
| AWS Fargate | Entry | $20+ | Serverless containers |
| Vercel + Supabase | Hobby | $0-50 | JAMstack apps |

---

**Recommended for MVP**: Heroku or Railway  
**Recommended for Scale**: AWS or DigitalOcean  
**Recommended for Startups**: DigitalOcean App Platform
