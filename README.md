# Plataforma CRM Omnicanal — Transportes Cruz del Sur S.A.C.

**Proyecto Final (Semana 18)** · *Diseño e Implementación de Arquitectura Empresarial (DIAE)* · UTP  
Prototipo funcional de arquitectura **SOA (`REST ↔ SOAP 1.1`) y Microservicios** que integra la atención omnicanal de **Pasajes** y **Cargo**.

---

## 1. Servicios y Puertos

| Servicio | Stack | Puerto | URL / Contrato | Rol |
| :--- | :--- | :---: | :--- | :--- |
| **`frontend`** | React 18 + Vite + Tailwind | `3000` | `http://localhost:3000` | Consola CRM (7 módulos: Inicio, Clientes, Pasajes, Cargo, Reclamos, Servicios, Auditoría) |
| **`crm-core`** | Node.js + Express + JWT | `4001` | `http://localhost:4001/api-docs` | Padrón 360°, reclamos inmutables (`RN-05`), filtro PCI-DSS (`RN-07`), RBAC y auditoría |
| **`soa-adapter`** | Node.js + Express + `soap` | `4002` | `http://localhost:4002/api-docs` | Mediador `REST ↔ SOAP 1.1`, regla `RN-02` (≥ 24 h) y Circuit Breaker (`R-01`) |
| **`sla-worker`** | Node.js + Express | `4003` | `http://localhost:4003/api-docs` | Plazo legal INDECOPI de 15 días hábiles (`RN-01`), alertas 70 %/90 % y CSAT (`RN-08`) |
| **`legacy-soap`** | Node.js + SOAP 1.1 | `4004` | `http://localhost:4004/soap/core?wsdl` | Servidor SOAP legado de Pasajes y Cargo (`cruz_del_sur_legacy.wsdl`) |

---

## 2. Ejecución Rápida

### Opción A — Docker Compose (Recomendada)
Requiere únicamente **Docker Desktop** encendido y un archivo `.env` con `JWT_SECRET` (ver `.env.example`).

```bash
docker compose up --build -d --wait   # Levanta los 5 contenedores (Nginx + 4 microservicios) con healthchecks
docker compose down                   # Detiene los contenedores (conservando los volúmenes de datos)
```

Abre `http://localhost:3000` en el navegador.

### Opción B — Local (Node.js)
Instala dependencias (`npm install`) en `frontend` y cada carpeta de `services/*`, luego ejecuta `npm start` en cada microservicio (`4001`–`4004`) y `npm run dev` en `frontend` (`3000`).

---

## 3. Credenciales y Datos de Prueba

- **Agente:** `agente` / `cruz2026` *(acceso operativo; Auditoría restringida por RBAC)*
- **Supervisor:** `supervisor` / `cruz2026` *(acceso completo + Bitácora de Auditoría)*
- **Cliente 360°:** DNI `44892103` *(6 clientes precargados)*
- **Pasajes (`RN-02`):** `BOL-2026-001` *(12 h → rechaza)* · `BOL-2026-002` *(48 h → aprueba vía SOAP)*
- **Cargo (SOAP):** `GUIA-2026-8801` *(5 guías precargadas)*
- **Reclamos INDECOPI (`RN-01`):** `CASO-2026-0003` *(14/15 días → Semáforo Rojo 93.3 %, plazo de solo lectura)*

---

## 4. Contratos y Pruebas Automatizadas

- **WSDL 1.1:** `contracts/wsdl/cruz_del_sur_legacy.wsdl`
- **OpenAPI 3.0:** `contracts/openapi/crm_openapi_spec.json` *(15 rutas)* + Swagger UI en `:4001–4003/api-docs`
- **Postman:** `contracts/postman/CRM_CruzDelSur.postman_collection.json` *(5 carpetas, 16 peticiones)*
- **Suite E2E (`12/12` OK):** con los servicios activos, ejecutar:
  ```bash
  node verify_integration.js
  ```

---

## 5. Equipo — Grupo N.º 2 (UTP · 2026)

Carlos Adrián Encalada Diaz · Juan José Gonzales Zabalu · Yeferson Yorch Maravi Justano · Jeremi Alexander Olivares Chávez · Antoni Rolando Romero Melgarejo  
**Docente:** Mg. Marcos Teodoro Yerren Huima
