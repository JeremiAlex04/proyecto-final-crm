const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4003;

app.use(cors());
app.use(express.json());

// Persistencia en disco para SLA y Encuestas CSAT
const DATA_DIR = path.resolve(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'sla_db.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Registro de seguimiento SLA
let slaExpedientes = {
  'CASO-2026-0001': {
    id_caso: 'CASO-2026-0001',
    plazo_maximo_dias: 15,
    dias_habiles_transcurridos: 5.0,
    acuerdo_conciliatorio: false,
    semaforo: 'VERDE',
    alerta_activa: null
  },
  'CASO-2026-0002': {
    id_caso: 'CASO-2026-0002',
    plazo_maximo_dias: 15,
    dias_habiles_transcurridos: 12.0,
    acuerdo_conciliatorio: false,
    semaforo: 'AMBAR',
    alerta_activa: {
      nivel: 'AMBAR_PREVENTIVO',
      mensaje: 'Atención: 80% del plazo INDECOPI transcurrido (12/15 días hábiles). Requiere atención prioritaria.'
    }
  },
  'CASO-2026-0003': {
    id_caso: 'CASO-2026-0003',
    plazo_maximo_dias: 15,
    dias_habiles_transcurridos: 14.0,
    acuerdo_conciliatorio: false,
    semaforo: 'ROJO',
    alerta_activa: {
      nivel: 'ROJO_CRITICO',
      mensaje: 'URGENTE: 93.3% del plazo legal transcurrido (14/15 días hábiles). Escalamiento automático a Gerencia de Calidad por riesgo de sanción INDECOPI.'
    }
  },
  'CASO-2026-0004': {
    id_caso: 'CASO-2026-0004',
    plazo_maximo_dias: 15,
    dias_habiles_transcurridos: 13.5,
    acuerdo_conciliatorio: false,
    semaforo: 'ROJO',
    alerta_activa: {
      nivel: 'ROJO_CRITICO',
      mensaje: 'URGENTE: 90.0% del plazo legal consumido (13.5/15 días hábiles). Atención prioritaria requerida.'
    }
  },
  'CASO-2026-0005': {
    id_caso: 'CASO-2026-0005',
    plazo_maximo_dias: 15,
    dias_habiles_transcurridos: 11.0,
    acuerdo_conciliatorio: false,
    semaforo: 'AMBAR',
    alerta_activa: {
      nivel: 'AMBAR_PREVENTIVO',
      mensaje: 'Alerta: 73.3% del plazo consumido (11/15 días hábiles). Expediente próximo a vencer.'
    }
  },
  'CASO-2026-0006': { id_caso: 'CASO-2026-0006', plazo_maximo_dias: 15, dias_habiles_transcurridos: 3.0, acuerdo_conciliatorio: false, semaforo: 'VERDE', alerta_activa: null },
  'CASO-2026-0007': { id_caso: 'CASO-2026-0007', plazo_maximo_dias: 15, dias_habiles_transcurridos: 2.0, acuerdo_conciliatorio: false, semaforo: 'VERDE', alerta_activa: null },
  'CASO-2026-0008': { id_caso: 'CASO-2026-0008', plazo_maximo_dias: 15, dias_habiles_transcurridos: 1.0, acuerdo_conciliatorio: false, semaforo: 'VERDE', alerta_activa: null }
};

let encuestasCsat = [
  { id: 1, id_caso: 'CASO-2026-0001', puntaje_estrellas: 5, comentario: 'Atención rápida y clara en ventanilla Javier Prado.', canal_atencion: 'Ventanilla Terminal Javier Prado', fecha_registro: '2026-11-20T16:40:00-05:00' },
  { id: 2, id_caso: 'CASO-2026-0006', puntaje_estrellas: 5, comentario: 'Resolvieron mi solicitud de reembolso sin complicaciones.', canal_atencion: 'Call Center Fonobús', fecha_registro: '2026-11-22T11:20:00-05:00' },
  { id: 3, id_caso: 'CASO-2026-0007', puntaje_estrellas: 4, comentario: 'Ubicaron mi equipaje el mismo día y me llamaron de inmediato.', canal_atencion: 'BOT AVI WhatsApp', fecha_registro: '2026-11-23T18:10:00-05:00' },
  { id: 4, id_caso: 'CASO-2026-0008', puntaje_estrellas: 5, comentario: 'Excelente soporte corporativo para encomiendas.', canal_atencion: 'Ventanilla Terminal Javier Prado', fecha_registro: '2026-11-25T15:00:00-05:00' },
  { id: 5, id_caso: 'CASO-2026-0002', puntaje_estrellas: 4, comentario: 'Seguimiento constante del área de calidad.', canal_atencion: 'Libro de Reclamaciones Web', fecha_registro: '2026-11-25T17:30:00-05:00' }
];

function guardarPersistenciaSla() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ slaExpedientes, encuestasCsat }, null, 2), 'utf8');
  } catch (err) {}
}

if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (saved.slaExpedientes) slaExpedientes = saved.slaExpedientes;
    if (Array.isArray(saved.encuestasCsat)) encuestasCsat = saved.encuestasCsat;
  } catch (err) {}
} else {
  guardarPersistenciaSla();
}

// Especificación OpenAPI 3.0 / Swagger para SLA Worker
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Cruz del Sur SLA & Quality Compliance API',
    version: '1.0.0',
    description: 'Motor de Reglas de Cumplimiento INDECOPI (Ley N° 29571 — 15 días hábiles, RN-01) y Gestión de Encuestas CSAT (RN-08).'
  },
  servers: [{ url: 'http://localhost:4003', description: 'Servidor Local SLA Worker' }],
  paths: {
    '/api/v1/sla/casos/{id}': {
      get: {
        summary: 'Consultar estado del semáforo SLA de un caso',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'CASO-2026-0001' } }],
        responses: { 200: { description: 'Estado SLA y porcentaje consumido' } }
      }
    },
    '/api/v1/sla/simular-avance': {
      post: {
        summary: 'Simular avance temporal de días hábiles para validación de semáforo (Verde/Ámbar/Rojo)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  id_caso: { type: 'string', example: 'CASO-2026-0001' },
                  dias_habiles_a_simular: { type: 'number', example: 14 }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Semáforo recalculado' } }
      }
    },
    '/api/v1/sla/csat': {
      get: { summary: 'Listar encuestas de satisfacción CSAT y promedio global (RN-08)', responses: { 200: { description: 'Listado CSAT' } } },
      post: {
        summary: 'Registrar calificación de encuesta CSAT al cierre del caso (RN-08)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  id_caso: { type: 'string', example: 'CASO-2026-0001' },
                  puntaje_estrellas: { type: 'integer', example: 5 },
                  comentario: { type: 'string', example: 'Excelente atención' }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Encuesta CSAT registrada' } }
      }
    },
    '/api/v1/sla/alertas': {
      get: { summary: 'Listar alertas activas Ámbar/Rojo para mesa de control', responses: { 200: { description: 'Alertas activas' } } }
    }
  }
};

app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

function calcularSla(diasTranscurridos, plazoMaximo = 15) {
  const porcentaje = (diasTranscurridos / plazoMaximo) * 100;
  let semaforo = 'VERDE';
  let alerta = null;

  if (porcentaje >= 90.0) {
    semaforo = 'ROJO';
    alerta = {
      nivel: 'ROJO_CRITICO',
      mensaje: `URGENTE: ${porcentaje.toFixed(1)}% del plazo legal consumido (${diasTranscurridos}/${plazoMaximo} días hábiles). Riesgo de infracción Ley 29571.`
    };
  } else if (porcentaje >= 70.0) {
    semaforo = 'AMBAR';
    alerta = {
      nivel: 'AMBAR_PREVENTIVO',
      mensaje: `Alerta: ${porcentaje.toFixed(1)}% del plazo consumido (${diasTranscurridos}/${plazoMaximo} días hábiles). Expediente próximo a vencer.`
    };
  }

  return { porcentaje, semaforo, alerta };
}

// 1. Estado del Motor SLA
app.get('/', (req, res) => {
  res.json({
    motor: 'Cruz del Sur SLA & Quality Compliance Engine',
    estado: 'ONLINE',
    puerto: PORT,
    norma_regulatoria: 'Ley N° 29571 (Plazo Máximo: 15 Días Hábiles INDECOPI)',
    criterios_semaforo: {
      verde: 'Menor a 70% del plazo (< 10.5 días hábiles)',
      ambar: 'Entre 70% y 89.9% del plazo (10.5 a 13.4 días hábiles) - Alerta Preventiva',
      rojo: 'Mayor o igual a 90% (>= 13.5 días hábiles) - Alerta Crítica y Escalamiento'
    }
  });
});

// 2. Consultar SLA de un caso
app.get('/api/v1/sla/casos/:id', (req, res) => {
  const { id } = req.params;
  const exp = slaExpedientes[id];

  if (!exp) {
    // Si no existe, inicializar con valores por defecto
    const nuevo = {
      id_caso: id,
      plazo_maximo_dias: 15,
      dias_habiles_transcurridos: 1.0,
      porcentaje_consumido: '6.7%',
      dias_restantes: 14.0,
      semaforo: 'VERDE',
      alerta_activa: null
    };
    return res.json(nuevo);
  }

  const { porcentaje, semaforo, alerta } = calcularSla(exp.dias_habiles_transcurridos, exp.plazo_maximo_dias);
  const diasRestantes = Math.max(0, exp.plazo_maximo_dias - exp.dias_habiles_transcurridos);

  return res.json({
    id_caso: id,
    plazo_maximo_dias: exp.plazo_maximo_dias,
    dias_habiles_transcurridos: exp.dias_habiles_transcurridos,
    dias_restantes: diasRestantes,
    porcentaje_consumido: `${porcentaje.toFixed(1)}%`,
    semaforo,
    alerta_activa: alerta
  });
});

// 3. Simulación de Avance de Días (Para Demostración en la Sustentación)
app.post('/api/v1/sla/simular-avance', (req, res) => {
  const { id_caso, dias_habiles_a_simular } = req.body || {};
  const targetId = id_caso || 'CASO-2026-0001';
  const dias = parseFloat(dias_habiles_a_simular) || 14.0;

  if (!slaExpedientes[targetId]) {
    slaExpedientes[targetId] = { id_caso: targetId, plazo_maximo_dias: 15, dias_habiles_transcurridos: 0 };
  }

  slaExpedientes[targetId].dias_habiles_transcurridos = dias;
  const { porcentaje, semaforo, alerta } = calcularSla(dias, slaExpedientes[targetId].plazo_maximo_dias);
  slaExpedientes[targetId].semaforo = semaforo;
  slaExpedientes[targetId].alerta_activa = alerta;
  guardarPersistenciaSla();

  return res.json({
    mensaje: `Simulación de avance aplicada con éxito sobre ${targetId}.`,
    id_caso: targetId,
    dias_habiles_simulados: dias,
    porcentaje_plazo: `${porcentaje.toFixed(1)}%`,
    semaforo_resultante: semaforo,
    alerta_disparada: alerta
  });
});

// 4. Registro de Encuesta de Satisfacción CSAT (Regla RN-08)
app.post('/api/v1/sla/csat', (req, res) => {
  const { id_caso, puntaje_estrellas, comentario, canal_atencion } = req.body || {};

  if (!id_caso || puntaje_estrellas === undefined || puntaje_estrellas === null) {
    return res.status(400).json({ error: 'id_caso y puntaje_estrellas (1 a 5) son obligatorios.' });
  }

  const puntaje = typeof puntaje_estrellas === 'string' && puntaje_estrellas.trim() !== ''
    ? Number(puntaje_estrellas)
    : puntaje_estrellas;
  if (!Number.isInteger(puntaje) || puntaje < 1 || puntaje > 5) {
    return res.status(400).json({ error: 'puntaje_estrellas debe ser un número entero entre 1 y 5.' });
  }

  const encuesta = {
    id: encuestasCsat.length + 1,
    id_caso,
    puntaje_estrellas: puntaje,
    comentario: comentario || 'Sin comentarios adicionales.',
    canal_atencion: canal_atencion || 'Consola Omnicanal',
    fecha_registro: new Date().toISOString()
  };

  encuestasCsat.push(encuesta);
  guardarPersistenciaSla();

  return res.status(201).json({
    mensaje: 'Encuesta CSAT registrada exitosamente conforme a política de calidad RN-08.',
    encuesta
  });
});

// 4b. Consultar Encuestas CSAT y Promedio (Regla RN-08)
app.get('/api/v1/sla/csat', (req, res) => {
  const total = encuestasCsat.length;
  const promedio = total > 0
    ? Number((encuestasCsat.reduce((acc, e) => acc + e.puntaje_estrellas, 0) / total).toFixed(2))
    : 4.8;
  return res.json({
    total_encuestas: total,
    promedio_csat: promedio,
    encuestas: encuestasCsat
  });
});

// 5. Listado de Alertas Activas para la Mesa de Control
app.get('/api/v1/sla/alertas', (req, res) => {
  const activas = Object.values(slaExpedientes)
    .filter(e => e.alerta_activa !== null)
    .map(e => ({
      id_caso: e.id_caso,
      dias_transcurridos: e.dias_habiles_transcurridos,
      semaforo: e.semaforo,
      alerta: e.alerta_activa
    }));

  return res.json({
    total_alertas_activas: activas.length,
    alertas: activas
  });
});

app.listen(PORT, () => {
  console.log(`[SLA-WORKER] Motor de Reglas SLA escuchando en http://localhost:${PORT}`);
  console.log(`[SLA-WORKER] Parámetro de control: 15 días hábiles conforme a Ley N° 29571 (INDECOPI)`);
});
