# Plataforma CRM Omnicanal — Transportes Cruz del Sur S.A.C.

**Proyecto Final (`PROY` — Semana 18)** · *Diseño e Implementación de Arquitectura Empresarial (DIAE)*  
**Universidad Tecnológica del Perú (UTP)** · **Grupo N.º 2** · **Docente:** Mg. Marcos Teodoro Yerren Huima

Prototipo funcional de arquitectura híbrida **SOA (`REST ↔ SOAP 1.1`) y Microservicios contenerizados** que unifica la atención omnicanal de las unidades de negocio de **Pasajes** y **Cargo** para Transportes Cruz del Sur S.A.C., materializando los requerimientos CMMI y los paquetes de trabajo `WP-01` a `WP-05` de TOGAF ADM.

---

## 1. Arquitectura de Microservicios y Puertos

```mermaid
flowchart LR
    U["Operador / Supervisor<br/>(Ventanilla · Web · Fonobús · BOT AVI)"] --> FE["frontend (:3000)<br/>React 18 + Vite + Tailwind"]
    FE -->|REST + Bearer JWT| CORE["crm-core (:4001)<br/>Padrón 360° · Casos · RBAC"]
    FE -->|REST JSON| SOA["soa-adapter (:4002)<br/>Mediador SOA · RN-02 · Circuit Breaker"]
    FE -->|REST JSON| SLA["sla-worker (:4003)<br/>Plazo INDECOPI 15d · CSAT"]
    SOA ==>|XML SOAP 1.1 / WSDL| LEG["legacy-soap (:4004)<br/>Core Pasajes y Cargo"]
    CORE --- DB1[("crm_db.json")]
    SOA --- DB2[("adapter_state.json")]
    SLA --- DB3[("sla_db.json")]
    LEG --- DB4[("legacy_db.json")]
```

| Servicio | Contenedor Docker | Stack | Puerto | Documentación / Contrato | Responsabilidad Principal |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`frontend`** | `cds-frontend` | React 18 + Vite 6 + Tailwind CSS | `3000` | `http://localhost:3000` | Consola web corporativa con 7 módulos (`Inicio`, `Clientes`, `Pasajes`, `Cargo`, `Reclamos`, `Servicios`, `Auditoría`). |
| **`crm-core`** | `cds-crm-core` | Node.js 20 + Express + JWT | `4001` | `http://localhost:4001/api-docs` | Padrón Único 360°, gestión inmutable de reclamos (`RN-05`), filtro PCI-DSS (`RN-07`), RBAC y bitácora append-only. |
| **`soa-adapter`** | `cds-soa-adapter` | Node.js 20 + Express + `soap` | `4002` | `http://localhost:4002/api-docs` | Mediador `REST ↔ SOAP 1.1`, validación de anticipación ≥ 24 h (`RN-02`) y Circuit Breaker con caché en disco (`R-01`). |
| **`sla-worker`** | `cds-sla-worker` | Node.js 20 + Express | `4003` | `http://localhost:4003/api-docs` | Motor normativo INDECOPI de 15 días hábiles (`RN-01`), semáforo 70 % / 90 % y encuestas CSAT (`RN-08`). |
| **`legacy-soap`** | `cds-legacy-soap` | Node.js 20 + Express + SOAP 1.1 | `4004` | `http://localhost:4004/soap/core?wsdl` | Servidor SOAP 1.1 legado de Pasajes y Cargo que publica el contrato formal `cruz_del_sur_legacy.wsdl`. |

---

## 2. Estructura del Proyecto

```text
PROY_CRM_FINAL/
├── contracts/
│   ├── openapi/crm_openapi_spec.json                   # Especificación OpenAPI 3.0 unificada (11 rutas)
│   ├── postman/CRM_CruzDelSur.postman_collection.json  # Colección Postman (5 carpetas, 16 peticiones + pm.test)
│   └── wsdl/cruz_del_sur_legacy.wsdl                   # Contrato SOAP 1.1 (ConsultarBoleto, ReprogramarBoleto, ConsultarGuiaCargo)
├── frontend/                                           # Consola Web Omnicanal React + Vite + Tailwind
│   ├── Dockerfile
│   ├── public/logo-cruzdelsur.png
│   └── src/
│       ├── components/{common,layout,modals,views}/    # 7 vistas operativas + ErrorBoundary + Visor XML SOAP
│       ├── hooks/{useAuth,useCrmData,useToast}.js
│       └── services/api.js                             # Cliente HTTP con AbortController
├── services/
│   ├── crm-core/     (Dockerfile, src/index.js, data/crm_db.json)
│   ├── soa-adapter/  (Dockerfile, src/index.js, data/adapter_state.json)
│   ├── sla-worker/   (Dockerfile, src/index.js, data/sla_db.json)
│   └── legacy-soap/  (Dockerfile, src/index.js, data/legacy_db.json)
├── docker-compose.yml                                  # Orquestación de 5 contenedores en red crm-network
├── start_prototype.bat                                 # Lanzador Windows en ventana única (libera puertos y abre navegador)
├── stop_prototype.bat                                  # Detención limpia de todos los puertos (3000, 4001–4004)
├── start_all.js                                        # Orquestador Node.js multi-servicio con limpieza de procesos
└── verify_integration.js                               # Suite de pruebas automatizadas E2E (12/12 checks)
```

---

## 3. Instalación y Ejecución

### Requisitos Previos
- **Modo local:** Node.js `v18+` (probado en `v20` y `v24`) y `npm`.
- **Modo contenedores (opcional):** Docker Desktop con Docker Compose.

### Paso 1: Clonar e Instalar Dependencias (si se ejecuta en modo local)
```bash
git clone https://github.com/JeremiAlex04/proyecto-final-crm.git
cd proyecto-final-crm
```

Instalar dependencias en los 4 microservicios y el frontend (solo la primera vez):
```bash
npm --prefix services/crm-core install
npm --prefix services/soa-adapter install
npm --prefix services/sla-worker install
npm --prefix services/legacy-soap install
npm --prefix frontend install
```

### Paso 2: Levantar la Plataforma

#### Opción A — Lanzador Windows en Ventana Única (Recomendado para Demo)
Ejecuta doble clic o por terminal:
```bash
start_prototype.bat
```
- Libera automáticamente instancias previas en los puertos `3000` y `4001–4004`.
- Inicia los 4 microservicios + frontend desde una sola ventana (`node start_all.js --open`) y abre `http://localhost:3000`.
- Al cerrar la ventana (o ejecutar `stop_prototype.bat`), detiene todos los procesos automáticamente.

#### Opción B — Con Docker Compose
```bash
docker compose up --build
```
Para detener y limpiar contenedores:
```bash
docker compose down
```

---

## 4. Credenciales y Datos de Simulación Precargados

### Usuarios RBAC (Autenticación JWT)
| Rol | Usuario | Contraseña | Nombre en Consola | Permisos Clave |
| :--- | :--- | :--- | :--- | :--- |
| **Agente** | `agente` | `cruz2026` | Pedro Huamán Quispe | Consulta 360°, Pasajes, Cargo, Reclamos, Servicios. Acceso bloqueado (`HTTP 403`) a Auditoría. |
| **Supervisor** | `supervisor` | `cruz2026` | Lic. Mariana Benavides | Acceso total + lectura de la **Bitácora de Auditoría Inmutable** (`/api/v1/auditoria/bitacora`). |

### Datos Precargados para Demostración
- **Padrón Único 360° (6 clientes):** `44892103` (*Carlos Alberto Mendoza Ramos*), `72109845` (*María Elena Rojas Vega*), `41283950`, `70549122`, `46812039`, `73910488`.
- **Boletos Pasajes SOAP (7 registros):**
  - `BOL-2026-001` (`12 h` para salida) → **Rechazo automático `RN-02`** (`HTTP 400`).
  - `BOL-2026-002` (`48 h` para salida) → **Reprogramación aprobada vía SOAP 1.1** (`HTTP 200`).
  - Adicionales: `BOL-2026-003` a `BOL-2026-007`.
- **Guías de Encomiendas Cargo SOAP (5 registros):** `GUIA-2026-8801` a `GUIA-2026-8805` (seguimiento logístico en 5 etapas vía `ConsultarGuiaCargo`).
- **Expedientes de Reclamos Multicanal (8 casos):** `CASO-2026-0001` a `CASO-2026-0008` distribuidos entre Ventanilla, Libro de Reclamaciones Web, Fonobús y BOT AVI WhatsApp (ej. `CASO-2026-0003` con `14/15` días hábiles en **Semáforo Rojo 93.3 %**).

---

## 5. Contratos de Integración (SOAP WSDL, OpenAPI 3.0 y Postman)

### Operaciones SOAP 1.1 (`http://localhost:4004/soap/core?wsdl`)
- `ConsultarBoleto` (`ConsultarBoletoRequest` → `ConsultarBoletoResponse`)
- `ReprogramarBoleto` (`ReprogramarBoletoRequest` → `ReprogramarBoletoResponse`)
- `ConsultarGuiaCargo` (`ConsultarGuiaCargoRequest` → `ConsultarGuiaCargoResponse`)

### Endpoints REST Principales (Swagger UI en `:4001/api-docs`, `:4002/api-docs` y `:4003/api-docs`)
| Servicio | Método | Endpoint | Comportamiento / Regla |
| :--- | :---: | :--- | :--- |
| `crm-core` | `POST` | `/api/v1/auth/login` | Emite token JWT firmado (`2h`) con rol RBAC. |
| `crm-core` | `GET` | `/api/v1/clientes/:dni` | Devuelve ficha Golden Record 360° y consentimiento Ley N.º 29733. |
| `crm-core` | `GET / POST` | `/api/v1/casos` | Lista expedientes o radica reclamo (plazo fijo 15d `RN-01`; filtro tarjeta `RN-07`). |
| `crm-core` | `PUT` | `/api/v1/casos/:id/transicionar` | Transición auditada de estado del expediente. |
| `crm-core` | `DELETE` | `/api/v1/casos/:id` | Bloqueo estricto `403 Forbidden` (`RN-05`) + registro en bitácora. |
| `crm-core` | `GET` | `/api/v1/auditoria/bitacora` | Bitácora append-only (exclusivo rol `Supervisor`). |
| `crm-core` | `GET` | `/api/v1/dashboard/stats` | Indicadores ejecutivos consolidados en tiempo real. |
| `soa-adapter` | `GET` | `/api/v1/boletos/:nroBoleto` | Consulta boleto vía SOAP o caché `R-01` si el circuito está abierto. |
| `soa-adapter` | `POST` | `/api/v1/boletos/:nroBoleto/reprogramar` | Valida `RN-02` (≥ 24 h) y ejecuta `ReprogramarBoleto` SOAP. |
| `soa-adapter` | `GET` | `/api/v1/guias/:nroGuia` | Rastreo de encomiendas Cargo vía `ConsultarGuiaCargo` SOAP. |
| `soa-adapter` | `GET / POST` | `/api/v1/circuit-breaker/estado` · `/toggle` | Consulta o conmuta modo Normal / Contingencia (`R-01`). |
| `sla-worker` | `GET / POST` | `/api/v1/sla/casos/:id` · `/simular-avance` | Calcula consumo sobre 15 días hábiles (`Verde`, `Ámbar 70%`, `Rojo 90%`). |
| `sla-worker` | `GET / POST` | `/api/v1/sla/csat` · `/alertas` | Gestiona alertas SLA y encuestas de satisfacción CSAT 1–5 (`RN-08`). |

### Colección Postman y Especificación OpenAPI
- **OpenAPI 3.0 Consolidado:** `contracts/openapi/crm_openapi_spec.json` (`11` rutas con esquema `bearerAuth`).
- **Postman:** Importar `contracts/postman/CRM_CruzDelSur.postman_collection.json` (`5` carpetas, `16` peticiones REST + SOAP XML con aserciones automáticas `pm.test`).

---

## 6. Reglas de Negocio Verificables en la Consola Web

1. **`RN-01` (Ley N.º 29571 — INDECOPI):** Todo reclamo nace con plazo legal fijo e **inmutable (solo lectura en UI)** de 15 días hábiles, con alertas automáticas al 70 % (Ámbar) y 90 % (Rojo).
2. **`RN-02` (Anticipación ≥ 24 h):** `soa-adapter` bloquea localmente reprogramaciones con menos de 24 h (`BOL-2026-001`) y aprueba por SOAP 1.1 las elegibles (`BOL-2026-002`), con modal **Inspeccionar XML**.
3. **`RN-05` (Inmutabilidad Probatoria):** El intento de eliminación (`DELETE`) retorna `HTTP 403 Forbidden` y queda auditado.
4. **`RN-07` (Filtro PCI-DSS):** Bloquea en frontend y backend cualquier reclamo que contenga numeración de tarjeta financiera (13 a 16 dígitos).
5. **`RN-08` (Calidad CSAT):** Registro de calificación de 1 a 5 estrellas persistido en `sla_db.json`.
6. **`R-01` (Resiliencia Circuit Breaker):** Desde la pestaña **Servicios**, al simular la caída del Core SOAP, las consultas continúan operando desde la caché persistida en `adapter_state.json`.

---

## 7. Suite de Pruebas Automatizadas E2E (`12/12` OK)

Con los servicios iniciados (`start_prototype.bat` o `docker compose up`), ejecuta:
```bash
node verify_integration.js
```

Verifica de extremo a extremo **12 pruebas secuenciales**:
1. Contrato WSDL 1.1 publicado en `:4004/soap/core?wsdl`.
2. Consulta SOAP de boleto (`BOL-2026-001`) vía `soa-adapter`.
3. Bloqueo `RN-02` (`< 24 h`, HTTP `400`).
4. Aprobación `RN-02` (`>= 24 h`, HTTP `200`) y persistencia SOAP (`BOL-2026-002`).
5. Resiliencia **Circuit Breaker** y respuesta desde caché (`servido_desde_cache_r01: true`).
6. Autenticación JWT (`Agente`) y consulta de Ficha 360° (`44892103`).
7. Inmutabilidad probatoria `RN-05` (`DELETE` → HTTP `403`).
8. Bloqueo de seguridad PCI-DSS `RN-07` (tarjeta bancaria → HTTP `400`).
9. Control RBAC Zero-Trust en bitácora (`Agente` → `403`, `Supervisor` → `200`).
10. Interoperabilidad Cargo vía SOAP (`ConsultarGuiaCargo` sobre `GUIA-2026-8801`).
11. Motor SLA INDECOPI (`Semáforo ROJO 93.3 %`) y registro CSAT (`RN-08`).
12. Disponibilidad de contratos OpenAPI 3.0 (`/api-docs.json`) en `:4001`, `:4002` y `:4003`.

---

## 8. Alcance Académico y Equipo

> **Nota técnica:** En la arquitectura empresarial objetivo (TOGAF Fase D), la plataforma contempla despliegue en nube híbrida (AWS + RDS PostgreSQL). En este prototipo funcional local, el backend legado SOAP se simula mediante `legacy-soap (:4004)` y cada microservicio utiliza almacenamiento JSON independiente en disco para demostrar autonomía, interoperabilidad real `REST ↔ SOAP` y portabilidad sin dependencias de nube.

**Integrantes — Grupo N.º 2 (UTP · Ciclo VIII · 2026):**
- Carlos Adrián Encalada Diaz
- Juan José Gonzales Zabalu
- Yeferson Yorch Maravi Justano
- Jeremi Alexander Olivares Chávez
- Antoni Rolando Romero Melgarejo
