# Plataforma CRM Omnicanal — Transportes Cruz del Sur S.A.C.
## Proyecto Final (`PROY` - Semana 18) · Arquitectura Empresarial y SOA

Prototipo de alta fidelidad visual y funcional alineado estrictamente con los criterios de evaluación de la **Unidad 3: SOA, Web Services y Microservicios (Rúbrica de 20 Puntos)**.

---

## 1. Arquitectura de Servicios y Puertos

| Servicio | Tecnología | Puerto | Documentación / Contrato | Rol Arquitectónico |
| :--- | :--- | :---: | :--- | :--- |
| **`frontend`** | React + Vite + Tailwind | `3000` | `http://localhost:3000` | Consola Omnicanal 360°, Visor SOAP y Control de Pruebas |
| **`crm-core`** | Node.js + Express + JWT | `4001` | `http://localhost:4001/api-docs` | API REST Central, Padrón 360°, Inmutabilidad RN-05 |
| **`soa-adapter`** | Node.js + Cliente SOAP | `4002` | `http://localhost:4002` | Mediador REST ↔ SOAP, Regla RN-02 (≥ 24h), Circuit Breaker R-01 |
| **`sla-worker`** | Node.js + Cron | `4003` | `http://localhost:4003` | Motor de 15 Días Hábiles INDECOPI (RN-01) y Semáforo Rojo 93.3% |
| **`legacy-soap`** | Node.js + Engine SOAP 1.1 | `4004` | `http://localhost:4004/soap/core?wsdl` | Servidor SOAP Legado con Contrato WSDL formal |

---

## 2. Ejecución Rápida en 1-Click (Modo Local)

### Opción A: Script 1-Click (Recomendado para la Sustentación)
Haz doble clic sobre el archivo:
```bash
start_prototype.bat
```
*(Levantará automáticamente los 4 microservicios y el frontend, abriendo el navegador en `http://localhost:3000` en 3 segundos).*

### Opción B: Con Docker Compose
```bash
docker compose up --build
```

---

## 3. Guía de Demostración para el Jurado

1. **Escenario A — Reprogramación & Integración SOAP (Unidad 3 / 4 pts):**
   * En la pestaña **"Reprogramación (RN-02)"**, selecciona `BOL-2026-001` (salida en 12h) y presiona "Ejecutar Reprogramación" $\rightarrow$ **Rechazo inmediato por regla de negocio RN-02 (< 24h)**.
   * Selecciona `BOL-2026-002` (salida en 48h) $\rightarrow$ **Aprobación exitosa en verde** comunicándose vía SOAP con el Core Legado.
   * Presiona el botón **"XML SOAP"** para proyectarle al docente el sobre XML formal generado en tiempo real.
2. **Escenario B — Reclamo INDECOPI & Inmutabilidad (Unidad 3 / 6 pts):**
   * En la pestaña **"Reclamos & SLA (RN-01)"**, observa el semáforo automático.
   * Utiliza el slider de **Simulación de Avance** hasta el día 14 $\rightarrow$ Se dispara la **Alerta Crítica Roja (93.3%)** por riesgo de multa INDECOPI.
   * Presiona el botón **"Intentar Borrar (DELETE)"** $\rightarrow$ El sistema rechaza la operación con código `403 Forbidden` por la regla de inmutabilidad probatoria **RN-05 (0% DELETE)**.
3. **Escenario C — Resiliencia & Circuit Breaker (Riesgo R-01):**
   * En la pestaña **"Resiliencia & Circuit Breaker"**, activa el switch **"Simular Caída Core SOAP"**.
   * Consulta cualquier boleto $\rightarrow$ El sistema entrega la información desde la **Caché de Contingencia**, demostrando alta disponibilidad y tolerancia a fallos.
