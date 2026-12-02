@echo off
chcp 65001 > nul
title Detener Contenedores CRM Cruz del Sur
color 0C

cd /d "%~dp0"

echo =======================================================================
echo     DETENIENDO CONTENEDORES DOCKER - PLATAFORMA CRM CRUZ DEL SUR
echo =======================================================================
echo.

docker compose down

echo.
echo [LISTO] Todos los contenedores fueron detenidos y la red crm-network liberada.
timeout /t 3 /nobreak > nul
