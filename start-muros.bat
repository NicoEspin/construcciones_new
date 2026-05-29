@echo off
chcp 65001 >nul 2>&1
setlocal
set "ROOT=%~dp0"

REM Este archivo debe permanecer en la carpeta del proyecto.
REM En el escritorio: clic derecho en este archivo -^> Enviar a -^> Escritorio (crear acceso directo).

if not exist "%ROOT%backend\package.json" (
  echo No se encontro el proyecto en:
  echo %ROOT%
  pause
  exit /b 1
)

if not exist "%ROOT%frontend\package.json" (
  echo No se encontro el frontend.
  pause
  exit /b 1
)

echo ========================================
echo   MUROS - Iniciando desarrollo
echo   Backend : http://localhost:3001
echo   Frontend: http://localhost:3000
echo   MongoDB debe estar en marcha.
echo ========================================
echo.

cd /d "%ROOT%backend"
start "MUROS - Backend" cmd /k "npm run dev"

cd /d "%ROOT%frontend"
start "MUROS - Frontend" cmd /k "npm run dev"

echo Listo: se abrieron dos ventanas. Esta la podes cerrar.
timeout /t 4 >nul

endlocal
exit /b 0
