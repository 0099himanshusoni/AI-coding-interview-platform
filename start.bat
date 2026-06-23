@echo off
cd /d "%~dp0"
echo Cleaning old server cache...
if exist ".next" rmdir /s /q ".next"
echo Starting dev server on port 3002...
start "" /B npm run dev -- -p 3002
echo Server should be ready in 10 seconds.
echo Open http://localhost:3002 in your browser.
