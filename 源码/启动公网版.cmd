@echo off
chcp 65001 >nul
title 城邦纪元 - 公网预览（配合 cpolar）
cd /d "%~dp0"
set npm_config_cache=%~dp0.npm-cache
set NEXT_TELEMETRY_DISABLED=1

echo.
echo   城邦纪元 · 公网预览
echo   1) 先构建生产版（第一次 1-2 分钟）
echo   2) 然后启动服务，监听 127.0.0.1:3000
echo.
echo   启动后，另开一个窗口运行：
echo       cpolar http 3000
echo   它会给你一个 https 开头的外网地址，发给朋友即可。
echo.
pause

call npm run build
if errorlevel 1 (
  echo.
  echo 构建失败，请把上面的红字发给开发者。
  pause
  exit /b 1
)

echo.
echo 构建完成，正在启动服务...
start "" http://127.0.0.1:3000
call npm start
pause
