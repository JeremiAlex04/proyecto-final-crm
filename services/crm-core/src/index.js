const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4001;

// Ejecución local: carga el .env de la raíz del repo si existe (en Docker lo pasa docker-compose)
try { process.loadEnvFile(path.resolve(__dirname, '../../../.env')); } catch (err) {}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('[CRM-CORE] FATAL: la variable de entorno JWT_SECRET no está definida. Copia .env.example como .env en la raíz del repo y define un secreto. El servicio no arrancará sin ella.');
  process.exit(1);
}

// RN-07: detecta números de tarjeta (13 a 16 dígitos, admite espacios, guiones o puntos) que pasan el algoritmo de Luhn
function pasaLuhn(digitos) {
  let suma = 0;
  let doble = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let n = Number(digitos[i]);
    if (doble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
    doble = !doble;
  }
  return suma % 10 === 0;
}

function contieneTarjeta(texto) {
  const corridas = String(texto || '').match(/\d+(?:[ .-]+\d+)*/g) || [];
  for (const corrida of corridas) {
    const grupos = corrida.split(/[ .-]+/);
    for (let i = 0; i < grupos.length; i++) {
      let digitos = '';
      for (let j = i; j < grupos.length; j++) {
        digitos += grupos[j];
        if (digitos.length > 16) break;
        if (digitos.length >= 13 && pasaLuhn(digitos)) return true;
      }
    }
  }
  return false;
}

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

let interaccionesDB = [
  { id: 'INT-1001', dni: '44892103', fecha: new Date(Date.now() - 1000 * 3600 * 2).toISOString(), canal: 'BOT AVI WhatsApp', tipo: 'Consulta', usuario: 'agente', resumen: 'Pasajero confirmó horario de embarque en Terminal Javier Prado para boleto BOL-2026-001.' },
  { id: 'INT-1002', dni: '44892103', fecha: new Date(Date.now() - 1000 * 3600 * 26).toISOString(), canal: 'Call Center Fonobús', tipo: 'Seguimiento', usuario: 'agente', resumen: 'Se brindó estado de investigación del expediente CASO-2026-0002 sobre equipaje en Arequipa.' },
  { id: 'INT-1003', dni: '72109845', fecha: new Date(Date.now() - 1000 * 3600 * 5).toISOString(), canal: 'Call Center Fonobús', tipo: 'Seguimiento', usuario: 'supervisor', resumen: 'Contacto prioritario por retraso de guía refrigerada GUIA-2026-8802 hacia Cusco.' },
  { id: 'INT-1004', dni: '41283950', fecha: new Date(Date.now() - 1000 * 3600 * 12).toISOString(), canal: 'Ventanilla Terminal', tipo: 'Solicitud', usuario: 'agente', resumen: 'Actualización de correo corporativo y emisión de constancia de viaje Cruzero Suite.' },
  { id: 'INT-1005', dni: '70549122', fecha: new Date(Date.now() - 1000 * 3600 * 6).toISOString(), canal: 'Correo / Web', tipo: 'Consulta', usuario: 'agente', resumen: 'Cliente corporativo solicitó constancia digital firmada de entrega para GUIA-2026-8804.' }
];

function asegurarEstructuraCasos() {
  casosDB = casosDB.map(c => ({
    ...c,
    notas: Array.isArray(c.notas) ? c.notas : [
      {
        id: `NOTA-INIT-${c.id_caso}`,
        timestamp: c.fecha_registro || new Date().toISOString(),
        usuario: 'sistema',
        tipo: 'sistema',
        canal_notificacion: null,
        texto: `Expediente radicado vía ${c.canal_origen || 'Plataforma Omnicanal'} y asignado inicialmente a ${c.area_asignada || 'Mesa de Ayuda'}.`
      }
    ]
  }));
}

function guardarPersistencia() {
  try {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify({ clientesDB, casosDB, interaccionesDB, bitacoraAuditoria }, null, 2),
      'utf8'
    );
  } catch (err) {
    console.error('[CRM-CORE] Error guardando persistencia local:', err.message);
  }
}

// Cargar estado previo desde disco si existe
if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (saved.clientesDB && typeof saved.clientesDB === 'object' && Object.keys(saved.clientesDB).length > 0) {
      Object.assign(clientesDB, saved.clientesDB);
    }
    if (Array.isArray(saved.casosDB) && saved.casosDB.length > 0) casosDB = saved.casosDB;
    if (Array.isArray(saved.interaccionesDB) && saved.interaccionesDB.length > 0) interaccionesDB = saved.interaccionesDB;
    if (Array.isArray(saved.bitacoraAuditoria) && saved.bitacoraAuditoria.length > 0) bitacoraAuditoria = saved.bitacoraAuditoria;
    asegurarEstructuraCasos();
    console.log(`[CRM-CORE] Persistencia cargada desde disco (${Object.keys(clientesDB).length} clientes, ${casosDB.length} casos, ${bitacoraAuditoria.length} eventos de auditoría).`);
  } catch (err) {
    asegurarEstructuraCasos();
    console.warn('[CRM-CORE] No se pudo leer persistencia previa, usando datos iniciales.');
  }
} else {
  asegurarEstructuraCasos();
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
    return res.status(401).json({ error: 'TOKEN_INVALIDO', mensaje: 'Token expirado o no autorizado.' });
  }
}

// Para rutas de lectura públicas: si llega un token válido, identifica al usuario en req.user
function tokenOpcional(req, res, next) {
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (token) {
    try { req.user = jwt.verify(token, JWT_SECRET); } catch (err) {}
  }
  next();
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
    '/api/v1/clientes': {
      get: { summary: 'Listar directorio de clientes del Padrón Único 360°', responses: { 200: { description: 'Listado de clientes' } } },
      post: {
        summary: 'Registrar nuevo cliente en el Padrón Único 360° (Ley N° 29733)',
        security: [{ bearerAuth: [] }],
        responses: { 201: { description: 'Cliente creado' }, 409: { description: 'DNI ya registrado' } }
      }
    },
    '/api/v1/clientes/{dni}': {
      get: {
        summary: 'Consultar Ficha Golden Record 360° de Cliente',
        parameters: [{ name: 'dni', in: 'path', required: true, schema: { type: 'string', example: '44892103' } }],
        responses: { 200: { description: 'Datos consolidados del cliente, viajes, encomiendas, interacciones y reclamos' } }
      },
      put: {
        summary: 'Actualizar datos de contacto, segmento y consentimiento LPDP del cliente',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'dni', in: 'path', required: true, schema: { type: 'string', example: '44892103' } }],
        responses: { 200: { description: 'Cliente actualizado' }, 404: { description: 'Cliente no encontrado' } }
      }
    },
    '/api/v1/clientes/{dni}/interacciones': {
      post: {
        summary: 'Registrar nueva interacción omnicanal en la línea de tiempo 360° del cliente',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'dni', in: 'path', required: true, schema: { type: 'string', example: '44892103' } }],
        responses: { 201: { description: 'Interacción registrada' }, 400: { description: 'Bloqueo PCI-DSS RN-07' } }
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
        summary: 'Actualizar estado o derivar caso a área resolutora (RF-08)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CASO-2026-0001' } }],
        responses: { 200: { description: 'Estado actualizado' } }
      }
    },
    '/api/v1/casos/{id}/notas': {
      post: {
        summary: 'Agregar nota interna o enviar respuesta/notificación al cliente (RF-09, RN-07)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CASO-2026-0001' } }],
        responses: { 201: { description: 'Nota o respuesta registrada' }, 400: { description: 'Bloqueo PCI-DSS RN-07' } }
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
    roles_disponibles: ['Agente', 'Supervisor']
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

// 3A. Directorio completo de Clientes (Padrón Único 360°)
app.get('/api/v1/clientes', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  const segmento = (req.query.segmento || '').trim();

  let lista = Object.values(clientesDB).map(c => ({
    ...c,
    total_casos: casosDB.filter(cs => cs.documento_cliente === c.dni).length,
    total_interacciones: interaccionesDB.filter(i => i.dni === c.dni).length
  }));

  if (q) {
    lista = lista.filter(c =>
      c.dni.toLowerCase().includes(q) ||
      c.nombre_completo.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.telefono || '').includes(q)
    );
  }
  if (segmento && segmento !== 'TODOS') {
    lista = lista.filter(c => (c.segmento || '').includes(segmento));
  }

  return res.json({ total: lista.length, clientes: lista });
});

// 3B. Registrar Nuevo Cliente en Padrón Único 360° (Requiere JWT)
app.post('/api/v1/clientes', verificarToken, (req, res) => {
  const { dni, nombres, apellidos, email, telefono, direccion, segmento, consentimiento_lpdp } = req.body || {};
  const cleanDni = String(dni || '').trim();

  if (!cleanDni || !nombres || !apellidos) {
    return res.status(400).json({
      error: 'CAMPOS_OBLIGATORIOS_FALTANTES',
      mensaje: 'DNI/RUC, nombres y apellidos son obligatorios para crear el cliente.'
    });
  }

  if (clientesDB[cleanDni]) {
    return res.status(409).json({
      error: 'CLIENTE_DUPLICADO',
      mensaje: `Ya existe un cliente registrado en el Padrón Único con el documento ${cleanDni}.`
    });
  }

  const nuevoCliente = {
    dni: cleanDni,
    nombres: String(nombres).trim(),
    apellidos: String(apellidos).trim(),
    nombre_completo: `${String(nombres).trim()} ${String(apellidos).trim()}`,
    email: String(email || '').trim() || 'sin-correo@cruzdelsur.pe',
    telefono: String(telefono || '').trim() || '900000000',
    direccion: String(direccion || '').trim() || 'Lima, Perú',
    segmento: segmento || 'Cliente Estándar',
    consentimiento_lpdp: Boolean(consentimiento_lpdp),
    total_viajes_ano: 0,
    total_guias_ano: 0,
    boletos_asociados: [],
    guias_asociadas: []
  };

  clientesDB[cleanDni] = nuevoCliente;
  interaccionesDB.unshift({
    id: `INT-${1000 + interaccionesDB.length + 1}`,
    dni: cleanDni,
    fecha: new Date().toISOString(),
    canal: req.user.canal || 'Plataforma Omnicanal',
    tipo: 'Alta de Cliente',
    usuario: req.user.username,
    resumen: `Cliente incorporado al Padrón Único 360° (Consentimiento LPDP Ley 29733: ${nuevoCliente.consentimiento_lpdp ? 'Autorizado' : 'No autorizado'}).`
  });

  registrarAuditoria(
    req.user.username,
    'CREACION_CLIENTE',
    `Alta en Padrón 360° de ${nuevoCliente.nombre_completo} (DNI ${cleanDni}, Segmento: ${nuevoCliente.segmento}).`
  );

  return res.status(201).json({
    mensaje: `Cliente ${nuevoCliente.nombre_completo} registrado exitosamente en el Padrón Único.`,
    cliente: {
      ...nuevoCliente,
      historial_casos: [],
      interacciones: interaccionesDB.filter(i => i.dni === cleanDni)
    }
  });
});

// 3C. Actualizar Perfil de Cliente y Consentimiento LPDP (Requiere JWT)
app.put('/api/v1/clientes/:dni', verificarToken, (req, res) => {
  const { dni } = req.params;
  const cliente = clientesDB[dni];
  if (!cliente) {
    return res.status(404).json({ error: 'CLIENTE_NO_REGISTRADO', mensaje: `No existe cliente con documento ${dni}.` });
  }

  const { nombres, apellidos, email, telefono, direccion, segmento, consentimiento_lpdp } = req.body || {};
  if (nombres) cliente.nombres = String(nombres).trim();
  if (apellidos) cliente.apellidos = String(apellidos).trim();
  cliente.nombre_completo = `${cliente.nombres} ${cliente.apellidos}`;
  if (email !== undefined) cliente.email = String(email).trim();
  if (telefono !== undefined) cliente.telefono = String(telefono).trim();
  if (direccion !== undefined) cliente.direccion = String(direccion).trim();
  if (segmento) cliente.segmento = segmento;
  if (consentimiento_lpdp !== undefined) cliente.consentimiento_lpdp = Boolean(consentimiento_lpdp);

  registrarAuditoria(
    req.user.username,
    'ACTUALIZACION_CLIENTE',
    `Actualización de ficha 360° para DNI ${dni} (LPDP: ${cliente.consentimiento_lpdp ? 'Autorizado' : 'Revocado'}, Segmento: ${cliente.segmento}).`
  );

  return res.json({
    mensaje: `Datos del cliente ${cliente.nombre_completo} actualizados correctamente.`,
    cliente: {
      ...cliente,
      historial_casos: casosDB.filter(c => c.documento_cliente === dni),
      interacciones: interaccionesDB.filter(i => i.dni === dni)
    }
  });
});

// 3D. Registrar Interacción Omnicanal en la Línea de Tiempo 360° (Requiere JWT + RN-07)
app.post('/api/v1/clientes/:dni/interacciones', verificarToken, (req, res) => {
  const { dni } = req.params;
  const cliente = clientesDB[dni];
  if (!cliente) {
    return res.status(404).json({ error: 'CLIENTE_NO_REGISTRADO', mensaje: `No existe cliente con documento ${dni}.` });
  }

  const { canal, tipo, resumen } = req.body || {};
  if (!resumen || !String(resumen).trim()) {
    return res.status(400).json({ error: 'RESUMEN_REQUERIDO', mensaje: 'Debe ingresar el resumen de la interacción.' });
  }

  if (contieneTarjeta(resumen)) {
    return res.status(400).json({
      error: 'BLOQUEO_SEGURIDAD_RN07',
      mensaje: 'Rechazado por política PCI-DSS (RN-07): No se permite registrar números de tarjeta financiera en interacciones.'
    });
  }

  const nuevaInteraccion = {
    id: `INT-${1000 + interaccionesDB.length + 1}`,
    dni,
    fecha: new Date().toISOString(),
    canal: canal || 'Ventanilla Terminal',
    tipo: tipo || 'Consulta',
    usuario: req.user.username,
    resumen: String(resumen).trim()
  };

  interaccionesDB.unshift(nuevaInteraccion);
  registrarAuditoria(
    req.user.username,
    'REGISTRO_INTERACCION',
    `Interacción ${nuevaInteraccion.tipo} (${nuevaInteraccion.canal}) registrada para DNI ${dni}.`
  );

  return res.status(201).json({
    mensaje: 'Interacción omnicanal registrada en la ficha 360°.',
    interaccion: nuevaInteraccion
  });
});

// 3. Padrón Único 360° (Golden Record)
app.get('/api/v1/clientes/:dni', tokenOpcional, (req, res) => {
  const { dni } = req.params;
  const cliente = clientesDB[dni];

  if (!cliente) {
    return res.status(404).json({
      error: 'CLIENTE_NO_REGISTRADO',
      mensaje: `No existe cliente registrado en el Padrón Único con documento ${dni}.`
    });
  }

  // Filtrar reclamos e interacciones asociados al cliente
  const reclamosCliente = casosDB.filter(c => c.documento_cliente === dni);
  const interaccionesCliente = interaccionesDB.filter(i => i.dni === dni);

  registrarAuditoria(req.user ? req.user.username : 'anonimo', 'CONSULTA_360', `Consulta de Ficha Única 360° para DNI ${dni}.`);

  return res.json({
    ...cliente,
    historial_casos: reclamosCliente,
    interacciones: interaccionesCliente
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

  // Validación de Regla RN-07: Bloqueo de datos de tarjetas de crédito/débito (Luhn)
  if (contieneTarjeta(detalle_original)) {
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
    area_asignada: req.body.area_asignada || 'Mesa de Ayuda y Triaje',
    estado: 'Registrado',
    fecha_registro: new Date().toISOString(),
    plazo_dias_habiles: 15, // RN-01: 15 días hábiles legales
    dias_habiles_transcurridos: 0.0,
    semaforo: 'VERDE',
    es_inmutable: true, // RN-05
    notas: [
      {
        id: `NOTA-INIT-${nuevoId}`,
        timestamp: new Date().toISOString(),
        usuario: req.user.username,
        tipo: 'sistema',
        canal_notificacion: null,
        texto: `Expediente radicado vía ${canal_origen || 'Consola Web Omnicanal'} y asignado a ${req.body.area_asignada || 'Mesa de Ayuda y Triaje'}.`
      }
    ]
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

// 6. Transición de Estado y Derivación a Área Resolutora (RF-08, Requiere JWT)
const ESTADOS_CASO_VALIDOS = ['Registrado', 'En Investigación', 'Derivado a Área', 'Escalado', 'Resuelto', 'Cerrado'];

app.put('/api/v1/casos/:id/transicionar', verificarToken, (req, res) => {
  const { id } = req.params;
  const { nuevo_estado, area_asignada, comentario } = req.body || {};

  const caso = casosDB.find(c => c.id_caso === id);
  if (!caso) return res.status(404).json({ error: 'CASO_NO_ENCONTRADO' });

  if (nuevo_estado && !ESTADOS_CASO_VALIDOS.includes(nuevo_estado)) {
    return res.status(400).json({
      error: 'ESTADO_INVALIDO',
      mensaje: `Estado '${nuevo_estado}' no permitido. Valores válidos: ${ESTADOS_CASO_VALIDOS.join(', ')}.`
    });
  }

  const estadoAnterior = caso.estado;
  const areaAnterior = caso.area_asignada;

  if (nuevo_estado) caso.estado = nuevo_estado;
  if (area_asignada) caso.area_asignada = area_asignada;
  if (comentario) caso.ultimo_comentario = comentario;

  if (!Array.isArray(caso.notas)) caso.notas = [];
  caso.notas.unshift({
    id: `NOTA-${Date.now()}`,
    timestamp: new Date().toISOString(),
    usuario: req.user.username,
    tipo: 'sistema',
    canal_notificacion: null,
    texto: `Gestión actualizada: Estado '${estadoAnterior}' → '${caso.estado}' · Área: '${areaAnterior}' → '${caso.area_asignada}'${comentario ? ` · Obs.: ${comentario}` : ''}.`
  });

  registrarAuditoria(
    req.user.username,
    'TRANSICION_ESTADO',
    `Caso ${id} cambió a estado '${caso.estado}' derivado a '${caso.area_asignada}' (Rol: ${req.user.rol}).`
  );

  return res.json({
    mensaje: `Caso ${id} actualizado a '${caso.estado}' (${caso.area_asignada}).`,
    caso
  });
});

// 6B. Registrar Nota Interna o Respuesta/Notificación al Cliente en Expediente (RF-09 + RN-07)
app.post('/api/v1/casos/:id/notas', verificarToken, (req, res) => {
  const { id } = req.params;
  const { texto, tipo, canal_notificacion } = req.body || {};

  const caso = casosDB.find(c => c.id_caso === id);
  if (!caso) return res.status(404).json({ error: 'CASO_NO_ENCONTRADO', mensaje: `No existe el caso ${id}.` });

  if (!texto || !String(texto).trim()) {
    return res.status(400).json({ error: 'TEXTO_REQUERIDO', mensaje: 'Debe escribir el contenido de la nota o respuesta.' });
  }

  if (contieneTarjeta(texto)) {
    return res.status(400).json({
      error: 'BLOQUEO_SEGURIDAD_RN07',
      mensaje: 'Rechazado por política PCI-DSS (RN-07): No se permite registrar números de tarjeta financiera en notas ni respuestas.'
    });
  }

  const tipoNormalizado = tipo === 'respuesta_cliente' ? 'respuesta_cliente' : 'nota_interna';
  const canal = tipoNormalizado === 'respuesta_cliente' ? (canal_notificacion || 'Correo electrónico') : null;

  // RN-08 / LPDP (Ley N° 29733): no se notifica a clientes que no otorgaron o revocaron su consentimiento
  const clienteCaso = clientesDB[caso.documento_cliente];
  if (tipoNormalizado === 'respuesta_cliente' && clienteCaso && clienteCaso.consentimiento_lpdp === false) {
    return res.status(403).json({
      error: 'SIN_CONSENTIMIENTO_LPDP',
      mensaje: `El cliente ${clienteCaso.nombre_completo} no autorizó comunicaciones (Ley N° 29733). Registre una nota interna en su lugar.`
    });
  }

  if (!Array.isArray(caso.notas)) caso.notas = [];
  const nuevaNota = {
    id: `NOTA-${Date.now()}`,
    timestamp: new Date().toISOString(),
    usuario: req.user.username,
    tipo: tipoNormalizado,
    canal_notificacion: canal,
    texto: String(texto).trim()
  };

  caso.notas.unshift(nuevaNota);

  registrarAuditoria(
    req.user.username,
    tipoNormalizado === 'respuesta_cliente' ? 'NOTIFICACION_CLIENTE' : 'NOTA_GESTION_CASO',
    tipoNormalizado === 'respuesta_cliente'
      ? `Respuesta enviada al cliente vía ${canal} en expediente ${id}.`
      : `Nota interna registrada en expediente ${id} por ${req.user.username}.`
  );

  return res.status(201).json({
    mensaje: tipoNormalizado === 'respuesta_cliente'
      ? `Respuesta registrada y notificada al cliente vía ${canal}.`
      : 'Nota interna agregada al historial del expediente.',
    nota: nuevaNota,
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
const SLA_WORKER_URL = process.env.SLA_WORKER_URL || 'http://localhost:4003';

// Promedio CSAT real desde sla-worker (RN-08); null si no hay encuestas o el servicio no responde
async function obtenerCsatPromedio() {
  try {
    const resp = await fetch(`${SLA_WORKER_URL}/api/v1/sla/csat`, { signal: AbortSignal.timeout(1500) });
    if (!resp.ok) return null;
    const data = await resp.json();
    const encuestas = Array.isArray(data.encuestas) ? data.encuestas : [];
    const puntajes = encuestas.map(e => Number(e.puntaje_estrellas)).filter(p => Number.isInteger(p) && p >= 1 && p <= 5);
    if (puntajes.length === 0) return null;
    return Number((puntajes.reduce((acc, p) => acc + p, 0) / puntajes.length).toFixed(2));
  } catch (err) {
    console.error('[CRM-CORE] No se pudo obtener el CSAT desde sla-worker:', err.message);
    return null;
  }
}

app.get('/api/v1/dashboard/stats', async (req, res) => {
  const totalCasos = casosDB.length;
  const enInvestigacion = casosDB.filter(c => c.estado === 'En Investigación' || c.estado === 'Derivado a Área').length;
  // Tasa de cumplimiento legal: % de expedientes dentro del plazo de días hábiles asignado
  const dentroDePlazo = casosDB.filter(c => (Number(c.dias_habiles_transcurridos) || 0) <= (Number(c.plazo_dias_habiles) || 15)).length;
  const tasaCumplimiento = totalCasos > 0 ? `${((dentroDePlazo / totalCasos) * 100).toFixed(1)}%` : null;
  const csatPromedio = await obtenerCsatPromedio();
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
      tasa_cumplimiento_legal: tasaCumplimiento
    },
    csat_promedio: csatPromedio
  });
});

app.listen(PORT, () => {
  console.log(`[CRM-CORE] API escuchando en http://localhost:${PORT}`);
  console.log(`[CRM-CORE] Documentación OpenAPI 3.0 / Swagger disponible en http://localhost:${PORT}/api-docs`);
});
