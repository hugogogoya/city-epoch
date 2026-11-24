@echo off
chcp 65001 >nul
title 城邦纪元 - 本地预览
cd /d "%~dp0"
set npm_config_cache=%~dp0.npm-cache
set NEXT_TELEMETRY_DISABLED=1

echo.
echo   城邦纪元 · 本地预览
echo   http://127.0.0.1:3000
echo   关掉这个窗口，网站就停了。
echo.

start "" http://127.0.0.1:3000
call npm run dev
pause
