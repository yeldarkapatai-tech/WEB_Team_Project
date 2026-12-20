@echo off
setlocal
cd /d "%~dp0"
title Almaty Travel
echo =====================================
echo      Almaty Travel - Start
echo =====================================
where node.exe >nul 2>&1
if errorlevel 1 (
    echo Node.js is not installed or is not in PATH.
    echo Install Node.js LTS and try again.
    pause
    exit /b 1
)
if not exist "node_modules\pg\package.json" (
    echo Installing packages...
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 (
        echo Package installation failed. Check your Internet connection.
        pause
        exit /b 1
    )
)
if not exist "node_modules\express\package.json" (
    echo Installing missing packages...
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
if not exist "node_modules\dotenv\package.json" (
    call npm.cmd ci --no-audit --no-fund
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
echo Checking PostgreSQL and preparing the database...
node setup.js
if errorlevel 1 (
    echo Setup did not finish. Read the message above.
    pause
    exit /b 1
)
echo Starting the website...
echo Keep this window open while using the website.
set "OPEN_BROWSER=1"
node server.js
if errorlevel 1 (
    echo If port 3000 is in use, close the old Almaty Travel server and try again.
)
pause
