@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed once. Get the LTS version from https://nodejs.org then run this again.
  pause
  exit /b
)
start "" http://localhost:4173
node serve.mjs
pause
