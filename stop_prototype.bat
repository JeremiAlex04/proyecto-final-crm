@echo off
chcp 65001 > nul
title Detener Plataforma CRM Cruz del Sur
color 0C

echo =======================================================================
echo     DETENIENDO SERVICIOS DE LA PLATAFORMA CRM CRUZ DEL SUR
echo =======================================================================
echo.

for %%P in (3000 4001 4002 4003 4004) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%P " ^| findstr "LISTENING"') do (
        echo [OK] Deteniendo proceso PID %%a en puerto %%P...
        taskkill /F /PID %%a > nul 2>&1
    )
)

echo.
echo [LISTO] Todos los puertos (3000 y 4001-4004) quedaron libres.
timeout /t 2 /nobreak > nul
