#!/bin/bash
# The Portal - Heroku Deployment Script

echo "🚀 Starting Portal Deployment to Heroku..."

# Step 1: Check if Heroku CLI is installed
if ! command -v heroku &> /dev/null
then
    echo "❌ Heroku CLI not found. Install from: https://devcenter.heroku.com/articles/heroku-cli"
    exit 1
fi

# Step 2: Install dependencies (skip if node_modules exists)
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    npm install dotenv
fi

# Step 3: Build React app
echo "🔨 Building React app..."
npm run build

if [ ! -d "dist" ]; then
    echo "❌ React build failed. Check npm run build output."
    exit 1
fi

# Step 4: Initialize git if not already done
if [ ! -d ".git" ]; then
    echo "🔧 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit - Portal app ready for Heroku"
fi

# Step 5: Login to Heroku
echo "🔐 Logging in to Heroku..."
heroku login

# Step 6: Create Heroku app (or use existing)
echo "⚙️  Creating Heroku app..."
APP_NAME="the-portal-$(date +%s)"
read -p "Enter app name (default: $APP_NAME): " user_app_name
APP_NAME=${user_app_name:-$APP_NAME}

heroku create $APP_NAME

# Step 7: Set environment variables
echo "🔑 Setting environment variables..."
heroku config:set JWT_SECRET=$(openssl rand -hex 32) --app $APP_NAME
heroku config:set NODE_ENV=production --app $APP_NAME

# Step 8: Deploy
echo "📤 Deploying to Heroku..."
git push heroku main || git push heroku master

# Step 9: View logs
echo "📋 Deployment logs:"
heroku logs --tail --app $APP_NAME

echo ""
echo "✅ Deployment complete!"
echo "🌐 Your app is live at: https://$APP_NAME.herokuapp.com"
echo "📊 View logs: heroku logs --tail --app $APP_NAME"
echo "🔧 Heroku dashboard: https://dashboard.heroku.com/apps/$APP_NAME"
