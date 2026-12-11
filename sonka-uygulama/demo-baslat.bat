@echo off
rem Sonka demo: cift tiklayin. Node.js (LTS) kurulu olmali: https://nodejs.org
rem Ayrintilar: README.md, "Demo olarak acma" bolumu.
chcp 65001 >nul
cd /d "%~dp0"
title Sonka demo
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. https://nodejs.org adresinden LTS surumunu kurun, sonra bu dosyayi tekrar acin.
  pause
  exit /b 1
)
if not exist "node_modules\embedded-postgres\package.json" (
  echo Ilk acilis: paketler kuruluyor. Internet hizina gore birkac dakika surebilir...
  call npm ci --no-audit --no-fund
  if errorlevel 1 (
    echo Paket kurulumu basarisiz oldu. Internet baglantisini kontrol edip tekrar deneyin.
    pause
    exit /b 1
  )
)
node scripts\demo.mjs %*
pause
