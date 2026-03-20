@echo off
REM The Portal - Heroku Deployment Script (After CLI Installation)
echo 🚀 The Portal - Heroku Deployment
echo.

REM Check if Heroku CLI is installed
heroku --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Heroku CLI not found!
    echo.
    echo 📥 I've downloaded the installer to:
    echo C:\Users\%USERNAME%\AppData\Local\Temp\heroku-installer.exe
    echo.
    echo 🔧 Please run that installer, then run this script again.
    echo.
    pause
    exit /b 1
)

echo ✅ Heroku CLI found! Proceeding with deployment...
echo.

REM Login to Heroku
echo 🔐 Step 1/4: Logging in to Heroku...
echo This will open your browser for authentication.
heroku login
if %errorlevel% neq 0 (
    echo ❌ Login failed. Please try again.
    pause
    exit /b 1
)

REM Create app
echo.
echo ⚙️ Step 2/4: Creating Heroku app...
for /f "tokens=*" %%i in ('powershell -command "Get-Random -Maximum 999999"') do set RANDOM_NUM=%%i
set APP_NAME=the-portal-%RANDOM_NUM%
echo Creating app: %APP_NAME%
heroku create %APP_NAME%
if %errorlevel% neq 0 (
    echo ❌ App creation failed. Try a different name.
    pause
    exit /b 1
)

REM Set environment variables
echo.
echo 🔑 Step 3/4: Setting environment variables...
heroku config:set JWT_SECRET=portal-secret-%RANDOM_NUM% --app %APP_NAME%
heroku config:set NODE_ENV=production --app %APP_NAME%

REM Deploy
echo.
echo 📤 Step 4/4: Deploying to Heroku...
echo This may take 3-5 minutes...
git push heroku master
if %errorlevel% neq 0 (
    echo ❌ Deployment failed. Check the error messages above.
    pause
    exit /b 1
)

REM Success
echo.
echo ✅ DEPLOYMENT COMPLETE!
echo.
echo 🌐 Your app is live at: https://%APP_NAME%.herokuapp.com
echo.
echo 🔑 Test login credentials:
echo Email: admin@example.com
echo Password: admin123
echo.
echo 📊 View logs: heroku logs --tail --app %APP_NAME%
echo 🔧 Heroku dashboard: https://dashboard.heroku.com/apps/%APP_NAME%
echo.
echo 🎉 Enjoy your live Portal marketplace!
echo.

REM Open app
echo Opening your app in browser...
heroku open --app %APP_NAME%

pause