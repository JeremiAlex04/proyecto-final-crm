@echo off
chcp 65001 > nul
title Plataforma CRM Cruz del Sur (Ventana Unica — Cierra para detener todo)
color 0B

cd /d "%~dp0"

echo =======================================================================
echo     PLATAFORMA CRM CRUZ DEL SUR - LANZADOR EN VENTANA UNICA
echo =======================================================================
echo.
echo [INFO] Liberando puertos 3000 y 4001-4004 si existen instancias previas...

for %%P in (3000 4001 4002 4003 4004) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%P " ^| findstr "LISTENING"') do (
        taskkill /F /PID %%a > nul 2>&1
    )
)
timeout /t 1 /nobreak > nul

echo [INFO] Iniciando los 4 microservicios y el Frontend en esta unica ventana...
echo [INFO] El navegador se abrira automaticamente en http://localhost:3000
echo [INFO] Para detener TODOS los servicios, simplemente cierra esta ventana o pulsa Ctrl+C.
echo.

node start_all.js --open

echo.
echo [INFO] Limpiando procesos residuales...
for %%P in (3000 4001 4002 4003 4004) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%P " ^| findstr "LISTENING"') do (
        taskkill /F /PID %%a > nul 2>&1
    )
)
