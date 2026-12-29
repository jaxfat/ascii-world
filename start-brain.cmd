@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 22 or newer is needed: https://nodejs.org & pause & exit /b 1)
start "" http://localhost:8787
node brain\server.mjs
pause
