@echo off
REM The Portal - Heroku Deployment Script
echo 🚀 Deploying The Portal to Heroku...

REM Check if Heroku CLI is installed
heroku --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Heroku CLI not found!
    echo 📥 Download from: https://devcenter.heroku.com/articles/heroku-cli
    echo 📦 Install the .exe file, then run this script again.
    pause
    exit /b 1
)

echo ✅ Heroku CLI found!

REM Login to Heroku
echo 🔐 Logging in to Heroku...
heroku login

REM Create app
echo ⚙️ Creating Heroku app...
for /f "tokens=*" %%i in ('powershell -command "Get-Random -Maximum 999999"') do set RANDOM_NUM=%%i
set APP_NAME=the-portal-%RANDOM_NUM%
echo Creating app: %APP_NAME%
heroku create %APP_NAME%

REM Set environment variables
echo 🔑 Setting environment variables...
heroku config:set JWT_SECRET=portal-secret-%RANDOM_NUM% --app %APP_NAME%
heroku config:set NODE_ENV=production --app %APP_NAME%

REM Deploy
echo 📤 Deploying to Heroku...
git push heroku master

REM Open app
echo 🌐 Opening your live app...
heroku open --app %APP_NAME%

echo ""
echo ✅ Deployment complete!
echo 🌐 Your app is live at: https://%APP_NAME%.herokuapp.com
echo 📊 View logs: heroku logs --tail --app %APP_NAME%
echo 🔧 Heroku dashboard: https://dashboard.heroku.com/apps/%APP_NAME%

echo ""
echo 🔑 Test login credentials:
echo Email: admin@example.com
echo Password: admin123

pause