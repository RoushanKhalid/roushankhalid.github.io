@echo off
title Portfolio Dev Server — Sk. Roushan Khalid
cd /d "%~dp0"
echo.
echo  ========================================
echo   Portfolio Local Server
echo   http://localhost:3000
echo  ========================================
echo.
echo  Starting server... Press Ctrl+C to stop.
echo.

where node >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:3000
  node server.js
) else (
  echo  Node.js not found - falling back to Python static server.
  echo  Admin saving and clean /contact routes need Node.js.
  echo.
  start "" http://localhost:3000
  python -m http.server 3000
)
pause
