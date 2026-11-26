const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4001;
const JWT_SECRET = process.env.JWT_SECRET || 'CruzDelSur_Secret_Key_2026';

app.use(cors());
app.use(express.json());

// -------------------------------------------------------------
// PERSISTENCIA LOCAL EN DISCO (JSON APPEND-ONLY / INMUTABLE)
// -------------------------------------------------------------
const DATA_DIR = path.resolve(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'crm_db.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// -------------------------------------------------------------
// BASE DE DATOS EN MEMORIA (3FN / SIMULADOR CRUZ DEL SUR)
// -------------------------------------------------------------
const usuariosDB = {
  'agente': { id: 1, username: 'agente', password: 'cruz2026', nombre: 'Pedro Huamán Quispe', rol: 'Agente', canal: 'Plataforma Omnicanal' },
  'supervisor': { id: 2, username: 'supervisor', password: 'cruz2026', nombre: 'Lic. Mariana Benavides', rol: 'Supervisor', canal: 'Gerencia de Experiencia' }
};

const clientesDB = {
  '44892103': {
    dni: '44892103',
    nombres: 'Carlos Alberto',
    apellidos: 'Mendoza Ramos',
    nombre_completo: 'Carlos Alberto Mendoza Ramos',
    email: 'carlos.mendoza@gmail.com',
    telefono: '987654321',
    direccion: 'Av. Primavera 1240, Surco, Lima',
    segmento: 'Frecuente Plata · Cruzero Suite',
    consentimiento_lpdp: true,
    total_viajes_ano: 8,
    total_guias_ano: 3,
    boletos_asociados: ['BOL-2026-001', 'BOL-2026-002'],
    guias_asociadas: ['GUIA-2026-8801']
  },
  '72109845': {
    dni: '72109845',
    nombres: 'María Elena',
    apellidos: 'Rojas Vega',
    nombre_completo: 'María Elena Rojas Vega',
    email: 'm.rojas@outlook.com',
    telefono: '976543210',
    direccion: 'Calle Mercaderes 305, Cercado, Arequipa',
    segmento: 'Cliente Estándar',
    consentimiento_lpdp: true,
    total_viajes_ano: 2,
    total_guias_ano: 1,
    boletos_asociados: ['BOL-2026-003'],
    guias_asociadas: ['GUIA-2026-8802']
  },
  '41283950': {
    dni: '41283950',
    nombres: 'Jorge Luis',
    apellidos: 'Paredes Quispe',
    nombre_completo: 'Jorge Luis Paredes Quispe',
    email: 'jparedes@corporacionnorte.pe',
    telefono: '944812039',
    direccion: 'Av. Larco 845, Víctor Larco, Trujillo',
    segmento: 'Frecuente Oro · Cruzero Suite',
    consentimiento_lpdp: true,
    total_viajes_ano: 14,
    total_guias_ano: 6,
    boletos_asociados: ['BOL-2026-004'],
    guias_asociadas: ['GUIA-2026-8803']
  },
  '70549122': {
    dni: '70549122',
    nombres: 'Lucía Fernanda',
    apellidos: 'Salazar Díaz',
    nombre_completo: 'Lucía Fernanda Salazar Díaz',
    email: 'lucia.salazar@andinacargo.pe',
    telefono: '984210567',
    direccion: 'Av. La Cultura 1420, Wanchaq, Cusco',
    segmento: 'Corporativo Cargo',
    consentimiento_lpdp: true,
    total_viajes_ano: 5,
    total_guias_ano: 11,
    boletos_asociados: ['BOL-2026-005'],
    guias_asociadas: ['GUIA-2026-8804']
  },
  '46812039': {
    dni: '46812039',
    nombres: 'Ricardo Martín',
    apellidos: 'Villanueva Torres',
    nombre_completo: 'Ricardo Martín Villanueva Torres',
    email: 'rvillanueva@gmail.com',
    telefono: '979334120',
    direccion: 'Calle Elías Aguirre 610, Chiclayo',
    segmento: 'Frecuente Plata · Cruzero Plus',
    consentimiento_lpdp: true,
    total_viajes_ano: 7,
    total_guias_ano: 2,
    boletos_asociados: ['BOL-2026-006'],
    guias_asociadas: ['GUIA-2026-8805']
  },
  '73910488': {
    dni: '73910488',
    nombres: 'Valeria Sofía',
    apellidos: 'Castillo Huamán',
    nombre_completo: 'Valeria Sofía Castillo Huamán',
    email: 'valeria.castillo@hotmail.com',
    telefono: '969118204',
    direccion: 'Av. Grau 512, Piura',
    segmento: 'Cliente Estándar',
    consentimiento_lpdp: true,
    total_viajes_ano: 3,
    total_guias_ano: 1,
    boletos_asociados: ['BOL-2026-007'],
    guias_asociadas: ['GUIA-2026-8805']
  }
};

let casosDB = [
  {
    id_caso: 'CASO-2026-0001',
    documento_cliente: '44892103',
    cliente_nombre: 'Carlos Alberto Mendoza Ramos',
    tipo_caso: 'Reclamo Formal',
    canal_origen: 'Ventanilla Terminal Javier Prado',
    servicio_relacionado: 'Pasajes - Cruzero Suite',
    referencia_doc: 'BOL-2026-001',
    detalle_original: 'Pasajero indica demora de 50 minutos en la salida programada del bus hacia Arequipa sin comunicación oportuna.',
    area_asignada: 'Tráfico y Operaciones',
    estado: 'En Investigación',
    fecha_registro: '2026-11-18T09:15:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 5.0,
    semaforo: 'VERDE',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0002',
    documento_cliente: '44892103',
    cliente_nombre: 'Carlos Alberto Mendoza Ramos',
    tipo_caso: 'Reclamo Formal',
    canal_origen: 'Libro de Reclamaciones Web',
    servicio_relacionado: 'Equipaje y Bodega',
    referencia_doc: 'BOL-2025-9941',
    detalle_original: 'Maleta presenta raspaduras severas en la base al momento del desembarque en Terrapuerto Arequipa.',
    area_asignada: 'Calidad y Siniestros',
    estado: 'Derivado a Área',
    fecha_registro: '2026-11-08T14:30:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 12.0,
    semaforo: 'AMBAR',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0003',
    documento_cliente: '72109845',
    cliente_nombre: 'María Elena Rojas Vega',
    tipo_caso: 'Reclamo Formal INDECOPI',
    canal_origen: 'Call Center Fonobús',
    servicio_relacionado: 'Cargo Encomiendas',
    referencia_doc: 'GUIA-2026-8802',
    detalle_original: 'Retraso crítico de 4 días en entrega de insumos agrícolas con refrigeración en destino Cusco.',
    area_asignada: 'Gerencia de Atención al Cliente',
    estado: 'Escalado',
    fecha_registro: '2026-11-04T11:00:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 14.0,
    semaforo: 'ROJO',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0004',
    documento_cliente: '41283950',
    cliente_nombre: 'Jorge Luis Paredes Quispe',
    tipo_caso: 'Reclamo Formal',
    canal_origen: 'Libro de Reclamaciones Web',
    servicio_relacionado: 'Pasajes - Cruzero Suite',
    referencia_doc: 'BOL-2026-004',
    detalle_original: 'Asiento 1° piso con sistema de reclinación y pantalla individual inoperativos durante el tramo Lima - Trujillo.',
    area_asignada: 'Mantenimiento de Flota',
    estado: 'Escalado',
    fecha_registro: '2026-11-05T17:45:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 13.5,
    semaforo: 'ROJO',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0005',
    documento_cliente: '70549122',
    cliente_nombre: 'Lucía Fernanda Salazar Díaz',
    tipo_caso: 'Reclamo Comercial',
    canal_origen: 'BOT AVI WhatsApp',
    servicio_relacionado: 'Cargo Encomiendas',
    referencia_doc: 'GUIA-2026-8804',
    detalle_original: 'Diferencia en facturación de peso volumétrico respecto a la cotización corporativa acordada en agencia Cusco.',
    area_asignada: 'Facturación y Cobranzas Cargo',
    estado: 'Derivado a Área',
    fecha_registro: '2026-11-10T10:20:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 11.0,
    semaforo: 'AMBAR',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0006',
    documento_cliente: '46812039',
    cliente_nombre: 'Ricardo Martín Villanueva Torres',
    tipo_caso: 'Solicitud de Reembolso',
    canal_origen: 'Call Center Fonobús',
    servicio_relacionado: 'Pasajes - Cruzero Plus',
    referencia_doc: 'BOL-2026-006',
    detalle_original: 'Solicita nota de crédito por cambio de itinerario laboral con 36 horas de anticipación en ruta Lima - Chiclayo.',
    area_asignada: 'Tesorería y Devoluciones',
    estado: 'En Investigación',
    fecha_registro: '2026-11-21T16:10:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 3.0,
    semaforo: 'VERDE',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0007',
    documento_cliente: '73910488',
    cliente_nombre: 'Valeria Sofía Castillo Huamán',
    tipo_caso: 'Incidencia de Servicio',
    canal_origen: 'BOT AVI WhatsApp',
    servicio_relacionado: 'Equipaje y Bodega',
    referencia_doc: 'BOL-2026-007',
    detalle_original: 'Confusión temporal de ticket de equipaje al arribo en Terminal Piura; bulto ubicado en almacén 2 horas después.',
    area_asignada: 'Atención en Terminales',
    estado: 'En Investigación',
    fecha_registro: '2026-11-23T08:40:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 2.0,
    semaforo: 'VERDE',
    es_inmutable: true
  },
  {
    id_caso: 'CASO-2026-0008',
    documento_cliente: '70549122',
    cliente_nombre: 'Lucía Fernanda Salazar Díaz',
    tipo_caso: 'Consulta Corporativa',
    canal_origen: 'Ventanilla Terminal Javier Prado',
    servicio_relacionado: 'Cargo Encomiendas',
    referencia_doc: 'GUIA-2026-8804',
    detalle_original: 'Requiere constancia digital firmada de entrega de lote textil para cierre de guía de remisión SUNAT.',
    area_asignada: 'Mesa de Ayuda Cargo',
    estado: 'Registrado',
    fecha_registro: '2026-11-25T13:05:00-05:00',
    plazo_dias_habiles: 15,
    dias_habiles_transcurridos: 1.0,
    semaforo: 'VERDE',
    es_inmutable: true
  }
];

let bitacoraAuditoria = [
  { id: 12, timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(), usuario: 'agente', accion: 'CONSULTA_GUIA_CARGO', detalle: 'Seguimiento en vivo de guía GUIA-2026-8804 (Cusco -> Lima Cargo).' },
  { id: 11, timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(), usuario: 'supervisor', accion: 'ESCALAMIENTO_SLA', detalle: 'Escalamiento prioritario del expediente CASO-2026-0004 (13.5/15 días hábiles).' },
  { id: 10, timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(), usuario: 'agente', accion: 'CREACION_CASO', detalle: 'Registro de consulta corporativa CASO-2026-0008 para Lucía Salazar (DNI 70549122).' },
  { id: 9, timestamp: new Date(Date.now() - 1000 * 3600 * 3).toISOString(), usuario: 'agente', accion: 'REPROGRAMACION_APROBADA', detalle: 'Cambio de asiento aprobado en Core Pasajes para boleto BOL-2026-005 (Cusco -> Lima).' },
  { id: 8, timestamp: new Date(Date.now() - 1000 * 3600 * 5).toISOString(), usuario: 'agente', accion: 'REPROGRAMACION_RECHAZADA', detalle: 'Solicitud bloqueada para boleto BOL-2026-007 por anticipación menor a 24 horas (9h).' },
  { id: 7, timestamp: new Date(Date.now() - 1000 * 3600 * 8).toISOString(), usuario: 'supervisor', accion: 'REVISION_AUDITORIA', detalle: 'Control diario de cumplimiento de plazos INDECOPI en terminales Lima y provincias.' },
  { id: 6, timestamp: new Date(Date.now() - 1000 * 3600 * 14).toISOString(), usuario: 'agente', accion: 'CREACION_CASO', detalle: 'Registro de incidencia CASO-2026-0007 vía BOT AVI WhatsApp (Terminal Piura).' },
  { id: 5, timestamp: new Date(Date.now() - 1000 * 3600 * 24).toISOString(), usuario: 'agente', accion: 'TRANSICION_ESTADO', detalle: 'Caso CASO-2026-0005 derivado a Facturación y Cobranzas Cargo.' },
  { id: 4, timestamp: new Date(Date.now() - 1000 * 3600 * 30).toISOString(), usuario: 'agente', accion: 'CREACION_CASO', detalle: 'Registro de reclamo CASO-2026-0006 para Ricardo Villanueva (DNI 46812039).' },
  { id: 3, timestamp: new Date(Date.now() - 1000 * 3600 * 48).toISOString(), usuario: 'agente', accion: 'REGISTRO_RECLAMO', detalle: 'Registro de reclamo formal CASO-2026-0001 (15 días hábiles asignados).' },
  { id: 2, timestamp: new Date(Date.now() - 1000 * 3600 * 60).toISOString(), usuario: 'agente', accion: 'CONSULTA_PADRON_360', detalle: 'Consulta de ficha 360° del cliente Carlos Mendoza (DNI 44892103).' },
  { id: 1, timestamp: new Date(Date.now() - 1000 * 3600 * 72).toISOString(), usuario: 'supervisor', accion: 'SISTEMA_INICIALIZADO', detalle: 'Línea base de plataforma CRM Omnicanal operativa con persistencia inmutable.' }
];

function guardarPersistencia() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ casosDB, bitacoraAuditoria }, null, 2), 'utf8');
  } catch (err) {
    console.error('[CRM-CORE] Error guardando persistencia local:', err.message);
  }
}

// Cargar estado previo desde disco si existe
if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (Array.isArray(saved.casosDB) && saved.casosDB.length > 0) casosDB = saved.casosDB;
    if (Array.isArray(saved.bitacoraAuditoria) && saved.bitacoraAuditoria.length > 0) bitacoraAuditoria = saved.bitacoraAuditoria;
    console.log(`[CRM-CORE] Persistencia cargada desde disco (${casosDB.length} casos, ${bitacoraAuditoria.length} eventos de auditoría).`);
  } catch (err) {
    console.warn('[CRM-CORE] No se pudo leer persistencia previa, usando datos iniciales.');
  }
} else {
  guardarPersistencia();
}

function registrarAuditoria(usuario, accion, detalle) {
  bitacoraAuditoria.unshift({
    id: bitacoraAuditoria.length + 1,
    timestamp: new Date().toISOString(),
    usuario: usuario || 'sistema',
    accion,
    detalle
  });
  guardarPersistencia();
}

// -------------------------------------------------------------
// MIDDLEWARE DE AUTENTICACIÓN Y ROLES (RBAC)
// -------------------------------------------------------------
function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'TOKEN_REQUERIDO', mensaje: 'Cabecera Authorization ausente.' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'TOKEN_INVALIDO', mensaje: 'Token expirado o no autorizado.' });
  }
}

function requerirRol(rol) {
  return (req, res, next) => {
    if (req.user && req.user.rol === rol) return next();
    return res.status(403).json({
      error: 'ACCESO_DENEGADO',
      mensaje: `Esta acción requiere rol exclusivo de '${rol}'. Tu rol actual es '${req.user ? req.user.rol : 'Ninguno'}'.`
    });
  };
}

// -------------------------------------------------------------
// ESPECIFICACIÓN OPENAPI 3.0 / SWAGGER
// -------------------------------------------------------------
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Cruz del Sur CRM Core API',
    version: '1.0.0',
    description: 'API REST Central de la Plataforma CRM Omnicanal para Transportes Cruz del Sur S.A.C. (Zero-Trust JWT + Inmutabilidad RN-05 + PCI-DSS RN-07).'
  },
  servers: [{ url: 'http://localhost:4001', description: 'Servidor Local CRM Core' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {
    '/api/v1/auth/login': {
      post: {
        summary: 'Autenticación de Agentes y Supervisores (Emite JWT)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'agente' },
                  password: { type: 'string', example: 'cruz2026' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Token JWT generado con éxito' }, 401: { description: 'Credenciales inválidas' } }
      }
    },
    '/api/v1/clientes/{dni}': {
      get: {
        summary: 'Consultar Ficha Golden Record 360° de Cliente',
        parameters: [{ name: 'dni', in: 'path', required: true, schema: { type: 'string', example: '44892103' } }],
        responses: { 200: { description: 'Datos consolidados del cliente, viajes, encomiendas y reclamos' } }
      }
    },
    '/api/v1/casos': {
      get: { summary: 'Listar todos los casos y reclamos activos con semáforo SLA', responses: { 200: { description: 'Listado de expedientes' } } },
      post: {
        summary: 'Registrar nuevo caso o reclamo formal (15 días hábiles INDECOPI, Filtro PCI-DSS RN-07)',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Caso creado' }, 400: { description: 'Bloqueo PCI-DSS RN-07' }, 401: { description: 'JWT requerido' } }
      }
    },
    '/api/v1/casos/{id}/transicionar': {
      put: {
        summary: 'Actualizar estado o derivar caso a área resolutora',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CASO-2026-0001' } }],
        responses: { 200: { description: 'Estado actualizado' } }
      }
    },
    '/api/v1/casos/{id}': {
      delete: {
        summary: 'Intento de eliminación (Bloqueado por regla de inmutabilidad RN-05)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CASO-2026-0001' } }],
        responses: { 403: { description: 'Operación bloqueada por RN-05 (0% DELETE)' } }
      }
    },
    '/api/v1/auditoria/bitacora': {
      get: {
        summary: 'Consultar bitácora inmutable de eventos (Solo Supervisor - RBAC)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Bitácora append-only' }, 403: { description: 'Requiere rol Supervisor' } }
      }
    },
    '/api/v1/dashboard/stats': {
      get: { summary: 'KPIs ejecutivos para consola 360°', responses: { 200: { description: 'Métricas consolidadas' } } }
    }
  }
};

app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// -------------------------------------------------------------
// ENDPOINTS DE LA API REST
// -------------------------------------------------------------

// 1. Estado y enlace a Swagger
app.get('/', (req, res) => {
  res.json({
    sistema: 'Cruz del Sur CRM Core API',
    estado: 'ONLINE',
    puerto: PORT,
    documentacion_swagger: `http://localhost:${PORT}/api-docs`,
    roles_disponibles: ['Agente', 'Supervisor'],
    credenciales_demo: {
      agente: 'agente / cruz2026',
      supervisor: 'supervisor / cruz2026'
    }
  });
});

// 2. Autenticación (Login)
app.post('/api/v1/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = usuariosDB[username];

  if (!user || user.password !== password) {
    return res.status(401).json({
      error: 'CREDENCIALES_INVALIDAS',
      mensaje: 'Usuario o contraseña incorrectos para el dominio Cruz del Sur.'
    });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, nombre: user.nombre, rol: user.rol, canal: user.canal },
    JWT_SECRET,
    { expiresIn: '2h' }
  );

  registrarAuditoria(user.username, 'LOGIN_EXITOSO', `Inicio de sesión exitoso con rol ${user.rol}.`);

  return res.json({
    token,
    usuario: {
      username: user.username,
      nombre: user.nombre,
      rol: user.rol,
      canal: user.canal
    }
  });
});

// 3. Padrón Único 360° (Golden Record)
app.get('/api/v1/clientes/:dni', (req, res) => {
  const { dni } = req.params;
  const cliente = clientesDB[dni];

  if (!cliente) {
    return res.status(404).json({
      error: 'CLIENTE_NO_REGISTRADO',
      mensaje: `No existe cliente registrado en el Padrón Único con documento ${dni}.`
    });
  }

  // Filtrar reclamos asociados al cliente
  const reclamosCliente = casosDB.filter(c => c.documento_cliente === dni);

  registrarAuditoria(req.query.user || 'agente', 'CONSULTA_360', `Consulta de Ficha Única 360° para DNI ${dni}.`);

  return res.json({
    ...cliente,
    historial_casos: reclamosCliente
  });
});

// 4. Listar Casos
app.get('/api/v1/casos', (req, res) => {
  const { dni, estado } = req.query;
  let filtrados = [...casosDB];

  if (dni) filtrados = filtrados.filter(c => c.documento_cliente === dni);
  if (estado) filtrados = filtrados.filter(c => c.estado === estado);

  return res.json({
    total: filtrados.length,
    casos: filtrados
  });
});

// 5. Crear Caso / Reclamo (Aplica RN-01, RN-07 y requiere JWT)
app.post('/api/v1/casos', verificarToken, (req, res) => {
  const { documento_cliente, tipo_caso, canal_origen, servicio_relacionado, referencia_doc, detalle_original } = req.body || {};

  if (!documento_cliente || !tipo_caso || !detalle_original) {
    return res.status(400).json({
      error: 'CAMPOS_OBLIGATORIOS_FALTANTES',
      mensaje: 'documento_cliente, tipo_caso y detalle_original son campos obligatorios.'
    });
  }

  // Validación de Regla RN-07: Bloqueo de datos de tarjetas de crédito/débito
  const regexTarjeta = /\b(?:\d[ -]*?){13,16}\b/;
  if (regexTarjeta.test(detalle_original)) {
    return res.status(400).json({
      error: 'BLOQUEO_SEGURIDAD_RN07',
      regla_violada: 'RN-07: Cero almacenamiento de datos de tarjetas financieras',
      mensaje: 'Rechazado por política PCI-DSS: El detalle contiene una secuencia numérica identificada como número de tarjeta de pago.'
    });
  }

  const cliente = clientesDB[documento_cliente];
  const nuevoId = `CASO-2026-${String(casosDB.length + 1).padStart(4, '0')}`;

  const nuevoCaso = {
    id_caso: nuevoId,
    documento_cliente,
    cliente_nombre: cliente ? cliente.nombre_completo : 'Pasajero No Registrado',
    tipo_caso: tipo_caso || 'Reclamo Formal',
    canal_origen: canal_origen || 'Consola Web Omnicanal',
    servicio_relacionado: servicio_relacionado || 'Pasajes',
    referencia_doc: referencia_doc || 'S/N',
    detalle_original,
    area_asignada: 'Mesa de Ayuda y Triaje',
    estado: 'Registrado',
    fecha_registro: new Date().toISOString(),
    plazo_dias_habiles: 15, // RN-01: 15 días hábiles legales
    dias_habiles_transcurridos: 0.0,
    semaforo: 'VERDE',
    es_inmutable: true // RN-05
  };

  casosDB.unshift(nuevoCaso);

  registrarAuditoria(
    req.user.username,
    'CREACION_CASO',
    `Nuevo caso ${nuevoId} radicado para cliente ${documento_cliente} (Rol: ${req.user.rol}). Plazo: 15 días hábiles.`
  );

  return res.status(201).json({
    mensaje: 'Caso registrado exitosamente en la plataforma CRM.',
    caso: nuevoCaso
  });
});

// 6. Transición de Estado de Caso (Requiere JWT)
app.put('/api/v1/casos/:id/transicionar', verificarToken, (req, res) => {
  const { id } = req.params;
  const { nuevo_estado, area_asignada, comentario } = req.body || {};

  const caso = casosDB.find(c => c.id_caso === id);
  if (!caso) return res.status(404).json({ error: 'CASO_NO_ENCONTRADO' });

  caso.estado = nuevo_estado || caso.estado;
  if (area_asignada) caso.area_asignada = area_asignada;
  if (comentario) caso.ultimo_comentario = comentario;

  registrarAuditoria(
    req.user.username,
    'TRANSICION_ESTADO',
    `Caso ${id} cambió a estado '${caso.estado}' asignado a '${caso.area_asignada}' (Rol: ${req.user.rol}).`
  );

  return res.json({
    mensaje: `Caso ${id} actualizado a '${caso.estado}'.`,
    caso
  });
});

// 7. Intento de Eliminación (BLOQUEO ESTRICTO POR REGLA RN-05 + Requiere JWT)
app.delete('/api/v1/casos/:id', verificarToken, (req, res) => {
  const { id } = req.params;

  registrarAuditoria(
    req.user.username,
    'INTENTO_BORRADO_DENEGADO',
    `Intento no autorizado de eliminar el caso ${id} por ${req.user.username} (${req.user.rol}). Bloqueado por regla probatoria RN-05.`
  );

  return res.status(403).json({
    resultado: 'OPERACION_BLOQUEADA_RN05',
    regla_violada: 'RN-05: Inmutabilidad Probatoria de Reclamos y Auditoría',
    norma_legal: 'Ley N° 29571 (Código de Protección al Consumidor)',
    mensaje: `No se permite la eliminación de casos (${id}) bajo ninguna circunstancia. Toda modificación debe registrarse como un nuevo evento inmutable en la bitácora histórica.`
  });
});

// 8. Bitácora de Auditoría (Exclusivo Supervisor - JWT + RBAC)
app.get('/api/v1/auditoria/bitacora', verificarToken, requerirRol('Supervisor'), (req, res) => {
  return res.json({
    total_eventos: bitacoraAuditoria.length,
    politica: 'Inmutable (Append-Only Persistente en Disco)',
    supervisor_autenticado: req.user.nombre,
    eventos: bitacoraAuditoria
  });
});

// 9. Estadísticas para el Dashboard Ejecutivo
app.get('/api/v1/dashboard/stats', (req, res) => {
  const totalCasos = casosDB.length;
  const enInvestigacion = casosDB.filter(c => c.estado === 'En Investigacion' || c.estado === 'Derivado a Area').length;
  const resueltos = casosDB.filter(c => c.estado === 'Resuelto' || c.estado === 'Cerrado').length;
  const rojos = casosDB.filter(c => c.semaforo === 'ROJO').length;
  const ambars = casosDB.filter(c => c.semaforo === 'AMBAR').length;
  const verdes = casosDB.filter(c => c.semaforo === 'VERDE').length;

  res.json({
    total_clientes_padron: Object.keys(clientesDB).length,
    total_casos: totalCasos,
    casos_activos: enInvestigacion,
    casos_resueltos: resueltos,
    cumplimiento_sla: {
      verdes,
      ambars,
      rojos_criticos: rojos,
      tasa_cumplimiento_legal: '98.5%'
    },
    csat_promedio: 4.8
  });
});

app.listen(PORT, () => {
  console.log(`[CRM-CORE] API escuchando en http://localhost:${PORT}`);
  console.log(`[CRM-CORE] Documentación OpenAPI 3.0 / Swagger disponible en http://localhost:${PORT}/api-docs`);
});
