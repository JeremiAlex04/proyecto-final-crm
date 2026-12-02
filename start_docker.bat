@echo off
chcp 65001 > nul
title Plataforma CRM Cruz del Sur — Despliegue Docker Compose
color 0B

cd /d "%~dp0"

echo =======================================================================
echo     PLATAFORMA CRM CRUZ DEL SUR - DESPLIEGUE CONTENERIZADO (DOCKER)
echo =======================================================================
echo.

if not exist ".env" (
    echo [INFO] Archivo .env no encontrado. Generando .env local con JWT_SECRET...
    echo JWT_SECRET=CruzDelSur_JWT_Secret_Segura_2026> .env
)

docker info > nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop no esta en ejecucion. Inicie Docker Desktop e intente nuevamente.
    pause
    exit /b 1
)

echo [INFO] Construyendo e iniciando los 5 contenedores en red crm-network...
docker compose up --build -d
if errorlevel 1 (
    echo [ERROR] Fallo el arranque de Docker Compose.
    pause
    exit /b 1
)

echo.
echo [ESTADO DE CONTENEDORES]
docker compose ps
echo.
echo [LISTO] Consola Web: http://localhost:3000
echo         Swagger UI:  http://localhost:4001/api-docs
echo         WSDL SOAP:   http://localhost:4004/soap/core?wsdl
echo.
start "" http://localhost:3000
echo Para detener todos los contenedores ejecuta stop_docker.bat
pause
