@echo off
echo 🚀 Setting up MeetingMaster...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

REM Setup server
echo 📦 Installing server dependencies...
cd server
call npm install

REM Copy environment file
if not exist .env (
    copy .env.example .env
    echo 📝 Created server .env file. Please update it with your configuration.
)

cd ..

REM Setup client
echo 📦 Installing client dependencies...
cd client
call npm install

REM Copy environment file
if not exist .env (
    copy .env.example .env
    echo 📝 Created client .env file.
)

cd ..

echo ✅ Setup complete!
echo.
echo 📋 Next steps:
echo 1. Update server\.env with your MongoDB URI and JWT secret
echo 2. Start the backend: cd server ^&^& npm run dev
echo 3. Start the frontend: cd client ^&^& npm start
echo.
echo 🌐 The app will be available at:
echo    Frontend: http://localhost:3000
echo    Backend: http://localhost:5000

pause
