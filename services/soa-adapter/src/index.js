const express = require('express');
const cors = require('cors');
const soap = require('soap');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4002;
const SOAP_WSDL_URL = process.env.SOAP_WSDL_URL || 'http://localhost:4004/soap/core?wsdl';

app.use(cors());
app.use(express.json());

// Persistencia de caché y métricas en disco
const DATA_DIR = path.resolve(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'adapter_state.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Caché para Resiliencia / Circuit Breaker (Riesgo R-01)
let cacheBoletos = {};
let cacheGuias = {};

// Estado del Circuit Breaker (Controlable desde el Frontend para la Sustentación)
const circuitBreaker = {
  simular_caida_core_soap: false,
  estado: 'CERRADO (NORMAL)',
  metricas: {
    total_consultas: 0,
    atendidas_via_soap: 0,
    atendidas_via_cache_resiliencia: 0,
    reprogramaciones_aprobadas: 0,
    reprogramaciones_bloqueadas_rn02: 0
  }
};

function guardarEstadoAdapter() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ cacheBoletos, cacheGuias, metricas: circuitBreaker.metricas }, null, 2), 'utf8');
  } catch (err) {}
}

if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (saved.cacheBoletos) cacheBoletos = saved.cacheBoletos;
    if (saved.cacheGuias) cacheGuias = saved.cacheGuias;
    if (saved.metricas) Object.assign(circuitBreaker.metricas, saved.metricas);
  } catch (err) {}
}

// Especificación OpenAPI 3.0 / Swagger para SOA Adapter
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Cruz del Sur SOA Adapter & Mediator API',
    version: '1.0.0',
    description: 'Mediador REST ↔ SOAP 1.1 que desacopla el CRM Omnicanal del Core Legado de Pasajes y Cargo. Implementa RN-02 (>= 24h) y Circuit Breaker (R-01).'
  },
  servers: [{ url: 'http://localhost:4002', description: 'Servidor Local SOA Adapter' }],
  paths: {
    '/api/v1/boletos/{nroBoleto}': {
      get: {
        summary: 'Consultar boleto de pasaje vía SOAP (con fallback a caché R-01)',
        parameters: [{ name: 'nroBoleto', in: 'path', required: true, schema: { type: 'string', example: 'BOL-2026-001' } }],
        responses: { 200: { description: 'Datos del boleto desde Core SOAP o Caché' }, 503: { description: 'Circuit Breaker abierto sin caché' } }
      }
    },
    '/api/v1/boletos/{nroBoleto}/reprogramar': {
      post: {
        summary: 'Reprogramar boleto validando Regla RN-02 (>= 24h) e invocando SOAP',
        parameters: [{ name: 'nroBoleto', in: 'path', required: true, schema: { type: 'string', example: 'BOL-2026-002' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nuevo_asiento: { type: 'string', example: '18A' },
                  motivo: { type: 'string', example: 'Solicitud omnicanal' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Reprogramación aprobada en Core SOAP' }, 400: { description: 'Rechazo por Regla RN-02 (< 24h)' } }
      }
    },
    '/api/v1/guias/{nroGuia}': {
      get: {
        summary: 'Consultar guía de encomienda (Unidad de Cargo) vía SOAP',
        parameters: [{ name: 'nroGuia', in: 'path', required: true, schema: { type: 'string', example: 'GUIA-2026-8801' } }],
        responses: { 200: { description: 'Estado de envío desde Core Cargo SOAP' } }
      }
    },
    '/api/v1/circuit-breaker/estado': {
      get: { summary: 'Consultar estado y métricas del Circuit Breaker (Riesgo R-01)', responses: { 200: { description: 'Métricas de resiliencia' } } }
    },
    '/api/v1/circuit-breaker/toggle': {
      post: { summary: 'Alternar simulación de caída del Core SOAP (Demostración R-01)', responses: { 200: { description: 'Estado alternado' } } }
    }
  }
};

app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

let soapClient = null;

// Función para obtener o inicializar el cliente SOAP
async function getSoapClient() {
  if (soapClient) return soapClient;
  try {
    soapClient = await soap.createClientAsync(SOAP_WSDL_URL);
    return soapClient;
  } catch (err) {
    console.error(`[SOA-ADAPTER] Error conectando a ${SOAP_WSDL_URL}:`, err.message);
    throw err;
  }
}

// 1. Estado y Métricas del Adaptador SOA
app.get('/', (req, res) => {
  res.json({
    servicio: 'Cruz del Sur SOA Adapter & Mediator (REST <-> SOAP)',
    estado: 'ONLINE',
    puerto: PORT,
    soap_backend_url: SOAP_WSDL_URL,
    circuit_breaker: {
      simular_caida_core_soap: circuitBreaker.simular_caida_core_soap,
      estado: circuitBreaker.estado
    },
    metricas: circuitBreaker.metricas,
    reglas_implementadas: [
      'RN-02: Anticipación mínima de 24 horas para reprogramación de boletos',
      'R-01: Resiliencia con Circuit Breaker y fallback en caché ante caída del Core'
    ]
  });
});

// 2. Consultar Boleto (Vía SOAP con Fallback a Caché)
app.get('/api/v1/boletos/:nroBoleto', async (req, res) => {
  const { nroBoleto } = req.params;
  circuitBreaker.metricas.total_consultas++;

  // Si se activó la simulación de caída del Core SOAP (Demostración de Resiliencia R-01)
  if (circuitBreaker.simular_caida_core_soap) {
    if (cacheBoletos[nroBoleto]) {
      circuitBreaker.metricas.atendidas_via_cache_resiliencia++;
      return res.json({
        ...cacheBoletos[nroBoleto],
        servido_desde_cache_r01: true,
        aviso_resiliencia: 'ATENCIÓN: Core SOAP inaccesible (Falla simulada). Datos servidos desde la Caché de Contingencia (Circuit Breaker Abierto).'
      });
    }
    return res.status(503).json({
      error: 'CIRCUIT_BREAKER_ABIERTO',
      mensaje: `El Core SOAP no responde y no existe copia en caché para el boleto ${nroBoleto}.`,
      simulacion_activa: true
    });
  }

  try {
    const client = await getSoapClient();
    const [result] = await client.ConsultarBoletoAsync({ nro_boleto: nroBoleto });

    // Guardar en caché para resiliencia
    cacheBoletos[nroBoleto] = result;
    circuitBreaker.metricas.atendidas_via_soap++;
    guardarEstadoAdapter();

    return res.json({
      ...result,
      servido_desde_cache_r01: false
    });
  } catch (err) {
    console.error(`[SOA-ADAPTER] Error en ConsultarBoleto (${nroBoleto}):`, err.message);
    if (cacheBoletos[nroBoleto]) {
      circuitBreaker.metricas.atendidas_via_cache_resiliencia++;
      return res.json({
        ...cacheBoletos[nroBoleto],
        servido_desde_cache_r01: true,
        aviso_resiliencia: 'Falla real en Core SOAP. Respuesta servida desde Caché.'
      });
    }
    return res.status(404).json({
      error: 'BOLETO_NO_ENCONTRADO',
      mensaje: `Boleto ${nroBoleto} no encontrado en el sistema central.`
    });
  }
});

// 3. Reprogramar Boleto (Aplica Regla RN-02 y delega a SOAP)
app.post('/api/v1/boletos/:nroBoleto/reprogramar', async (req, res) => {
  const { nroBoleto } = req.params;
  const { nueva_fecha_salida, nuevo_asiento, motivo } = req.body || {};

  if (circuitBreaker.simular_caida_core_soap) {
    return res.status(503).json({
      error: 'TRANSACCION_BLOQUEADA_CIRCUIT_BREAKER',
      mensaje: 'No se pueden realizar modificaciones transaccionales mientras el Core SOAP esté fuera de línea.'
    });
  }

  try {
    // Paso 1: Consultar boleto en el Core SOAP para verificar horas restantes
    const client = await getSoapClient();
    const [boleto] = await client.ConsultarBoletoAsync({ nro_boleto: nroBoleto });

    // Paso 2: Validación estricta de Regla de Negocio RN-02 (< 24 horas = RECHAZO INMEDIATO)
    if (!boleto.elegible_reprogramacion || boleto.horas_para_salida < 24.0) {
      circuitBreaker.metricas.reprogramaciones_bloqueadas_rn02++;
      return res.status(400).json({
        resultado: 'RECHAZADO_RN02',
        regla_violada: 'RN-02: Anticipación mínima de 24 horas',
        nro_boleto: nroBoleto,
        horas_restantes: boleto.horas_para_salida,
        mensaje: `Reprogramación DENEGADA: El viaje está programado para dentro de ${boleto.horas_para_salida} horas. La normativa de Cruz del Sur exige un mínimo de 24 horas de anticipación.`
      });
    }

    // Paso 3: Si cumple RN-02, invocar operación SOAP de reprogramación
    const [soapRes] = await client.ReprogramarBoletoAsync({
      nro_boleto: nroBoleto,
      nueva_fecha_salida: nueva_fecha_salida || new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
      nuevo_asiento: nuevo_asiento || boleto.asiento,
      motivo: motivo || 'Solicitud de reprogramación omnicanal'
    });

    // Actualizar caché
    if (cacheBoletos[nroBoleto]) {
      cacheBoletos[nroBoleto].fecha_hora_salida = soapRes.fecha_confirmada;
      cacheBoletos[nroBoleto].estado_boleto = 'REPROGRAMADO';
      if (nuevo_asiento) cacheBoletos[nroBoleto].asiento = nuevo_asiento;
    }

    circuitBreaker.metricas.reprogramaciones_aprobadas++;
    guardarEstadoAdapter();

    return res.json({
      resultado: 'REPROGRAMACION_APROBADA',
      nro_boleto: nroBoleto,
      detalle_soap: soapRes,
      mensaje: `Reprogramación aprobada exitosamente mediante integración SOAP con el Core.`
    });
  } catch (err) {
    console.error(`[SOA-ADAPTER] Error reprogramando boleto ${nroBoleto}:`, err.message);
    return res.status(500).json({
      error: 'ERROR_REPROGRAMACION_SOAP',
      mensaje: 'Falla interna al procesar reprogramación con el Core SOAP.'
    });
  }
});

// 4. Consultar Guía de Carga (Vía SOAP)
app.get('/api/v1/guias/:nroGuia', async (req, res) => {
  const { nroGuia } = req.params;
  circuitBreaker.metricas.total_consultas++;

  if (circuitBreaker.simular_caida_core_soap) {
    if (cacheGuias[nroGuia]) {
      circuitBreaker.metricas.atendidas_via_cache_resiliencia++;
      return res.json({
        ...cacheGuias[nroGuia],
        servido_desde_cache_r01: true,
        aviso_resiliencia: 'ATENCIÓN: Core SOAP inaccesible (Falla simulada). Datos servidos desde Caché de Contingencia.'
      });
    }
    return res.status(503).json({
      error: 'CIRCUIT_BREAKER_ABIERTO',
      mensaje: `El Core de Cargo no responde y la guía ${nroGuia} no está en caché.`
    });
  }

  try {
    const client = await getSoapClient();
    const [result] = await client.ConsultarGuiaCargoAsync({ nro_guia: nroGuia });
    cacheGuias[nroGuia] = result;
    circuitBreaker.metricas.atendidas_via_soap++;
    guardarEstadoAdapter();

    return res.json({
      ...result,
      servido_desde_cache_r01: false
    });
  } catch (err) {
    console.error(`[SOA-ADAPTER] Error en ConsultarGuiaCargo (${nroGuia}):`, err.message);
    return res.status(404).json({
      error: 'GUIA_NO_ENCONTRADA',
      mensaje: `Guía ${nroGuia} no encontrada en el Core de Carga.`
    });
  }
});

// 5. Control del Circuit Breaker (Para la Sustentación)
app.post('/api/v1/circuit-breaker/toggle', (req, res) => {
  circuitBreaker.simular_caida_core_soap = !circuitBreaker.simular_caida_core_soap;
  circuitBreaker.estado = circuitBreaker.simular_caida_core_soap
    ? 'ABIERTO (SIMULACIÓN DE FALLA / CACHÉ ACTIVA)'
    : 'CERRADO (OPERATIVO NORMAL)';

  res.json({
    mensaje: `Circuit Breaker actualizado para demostración en vivo.`,
    simular_caida_core_soap: circuitBreaker.simular_caida_core_soap,
    estado_circuit_breaker: circuitBreaker.estado,
    metricas: circuitBreaker.metricas
  });
});

app.get('/api/v1/circuit-breaker/estado', (req, res) => {
  res.json({
    simular_caida_core_soap: circuitBreaker.simular_caida_core_soap,
    estado_circuit_breaker: circuitBreaker.estado,
    metricas: circuitBreaker.metricas
  });
});

app.listen(PORT, () => {
  console.log(`[SOA-ADAPTER] Adaptador escuchando en http://localhost:${PORT}`);
  console.log(`[SOA-ADAPTER] Conectado al bus SOAP en ${SOAP_WSDL_URL}`);
});
