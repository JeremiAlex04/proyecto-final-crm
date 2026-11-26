const express = require('express');
const cors = require('cors');
const soap = require('soap');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4004;

app.use(cors());
app.use(express.json());
app.use(express.text({ type: 'text/xml' }));
app.use(express.text({ type: 'application/soap+xml' }));

// Ruta al contrato formal WSDL (compatible con local y Docker)
const wsdlPath = process.env.WSDL_PATH || path.resolve(__dirname, '../../../contracts/wsdl/cruz_del_sur_legacy.wsdl');
const wsdlXml = fs.readFileSync(wsdlPath, 'utf8');

// Persistencia local en disco para el Core Legado
const DATA_DIR = path.resolve(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'legacy_db.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Base de datos en memoria pre-cargada con escenarios reales de Cruz del Sur
const boletosDB = {
  'BOL-2026-001': {
    nro_boleto: 'BOL-2026-001',
    dni_pasajero: '44892103',
    nombre_pasajero: 'Carlos Alberto Mendoza Ramos',
    origen: 'Lima (Terminal Javier Prado)',
    destino: 'Arequipa (Terrapuerto)',
    fecha_hora_salida: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
    asiento: '14B',
    servicio: 'Cruzero Suite (2do Piso)',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 12.0,
    elegible_reprogramacion: false // RN-02: Menor a 24 horas -> DENEGADO
  },
  'BOL-2026-002': {
    nro_boleto: 'BOL-2026-002',
    dni_pasajero: '44892103',
    nombre_pasajero: 'Carlos Alberto Mendoza Ramos',
    origen: 'Lima (Terminal Javier Prado)',
    destino: 'Cusco (Terminal Terrestre)',
    fecha_hora_salida: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    asiento: '08A',
    servicio: 'Cruzero Plus',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 48.0,
    elegible_reprogramacion: true // RN-02: Mayor a 24 horas -> APROBADO
  },
  'BOL-2026-003': {
    nro_boleto: 'BOL-2026-003',
    dni_pasajero: '72109845',
    nombre_pasajero: 'María Elena Rojas Vega',
    origen: 'Arequipa (Terrapuerto)',
    destino: 'Puno (Terminal Terrestre)',
    fecha_hora_salida: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    asiento: '22A',
    servicio: 'Cruzero Evolution',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 72.0,
    elegible_reprogramacion: true
  },
  'BOL-2026-004': {
    nro_boleto: 'BOL-2026-004',
    dni_pasajero: '41283950',
    nombre_pasajero: 'Jorge Luis Paredes Quispe',
    origen: 'Lima (Terminal Javier Prado)',
    destino: 'Trujillo (Terrapuerto)',
    fecha_hora_salida: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
    asiento: '04A',
    servicio: 'Cruzero Suite (1er Piso)',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 18.0,
    elegible_reprogramacion: false
  },
  'BOL-2026-005': {
    nro_boleto: 'BOL-2026-005',
    dni_pasajero: '70549122',
    nombre_pasajero: 'Lucía Fernanda Salazar Díaz',
    origen: 'Cusco (Terminal Terrestre)',
    destino: 'Lima (Terminal Javier Prado)',
    fecha_hora_salida: new Date(Date.now() + 60 * 3600 * 1000).toISOString(),
    asiento: '11C',
    servicio: 'Cruzero Suite (2do Piso)',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 60.0,
    elegible_reprogramacion: true
  },
  'BOL-2026-006': {
    nro_boleto: 'BOL-2026-006',
    dni_pasajero: '46812039',
    nombre_pasajero: 'Ricardo Martín Villanueva Torres',
    origen: 'Lima (Terminal Plaza Norte)',
    destino: 'Chiclayo (Terminal Bolognesi)',
    fecha_hora_salida: new Date(Date.now() + 36 * 3600 * 1000).toISOString(),
    asiento: '19B',
    servicio: 'Cruzero Plus',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 36.0,
    elegible_reprogramacion: true
  },
  'BOL-2026-007': {
    nro_boleto: 'BOL-2026-007',
    dni_pasajero: '73910488',
    nombre_pasajero: 'Valeria Sofía Castillo Huamán',
    origen: 'Piura (Terminal Terrestre)',
    destino: 'Lima (Terminal Javier Prado)',
    fecha_hora_salida: new Date(Date.now() + 9 * 3600 * 1000).toISOString(),
    asiento: '27D',
    servicio: 'Cruzero Evolution',
    estado_boleto: 'CONFIRMADO',
    horas_para_salida: 9.0,
    elegible_reprogramacion: false
  }
};

const guiasDB = {
  'GUIA-2026-8801': {
    nro_guia: 'GUIA-2026-8801',
    remitente_dni: '44892103',
    remitente_nombre: 'Carlos Alberto Mendoza Ramos',
    consignatario_nombre: 'Distribuidora Andina S.A.C.',
    origen: 'Lima Cargo (Av. Nicolás Arriola)',
    destino: 'Arequipa Terminal Cargo',
    descripcion_carga: 'Equipos electrónicos y repuestos automotrices',
    peso_kg: 35.5,
    estado_envio: 'EN_TRANSITO',
    fecha_emision: '2026-11-23T10:30:00-05:00'
  },
  'GUIA-2026-8802': {
    nro_guia: 'GUIA-2026-8802',
    remitente_dni: '72109845',
    remitente_nombre: 'María Elena Rojas Vega',
    consignatario_nombre: 'Agroindustrias del Sur E.I.R.L.',
    origen: 'Arequipa Cargo',
    destino: 'Cusco Wanchaq',
    descripcion_carga: 'Muestras de insumos agrícolas',
    peso_kg: 12.0,
    estado_envio: 'EN_ALMACEN_DESTINO',
    fecha_emision: '2026-11-24T15:00:00-05:00'
  },
  'GUIA-2026-8803': {
    nro_guia: 'GUIA-2026-8803',
    remitente_dni: '41283950',
    remitente_nombre: 'Jorge Luis Paredes Quispe',
    consignatario_nombre: 'Clínica San Pablo Trujillo',
    origen: 'Lima Cargo (Av. Nicolás Arriola)',
    destino: 'Trujillo Agencia Cargo',
    descripcion_carga: 'Instrumental odontológico calibrado (frágil)',
    peso_kg: 18.4,
    estado_envio: 'EN_REPARTO',
    fecha_emision: '2026-11-24T08:15:00-05:00'
  },
  'GUIA-2026-8804': {
    nro_guia: 'GUIA-2026-8804',
    remitente_dni: '70549122',
    remitente_nombre: 'Lucía Fernanda Salazar Díaz',
    consignatario_nombre: 'Textiles Alpaca Export S.A.',
    origen: 'Cusco Agencia Cargo',
    destino: 'Lima Cargo (Av. Nicolás Arriola)',
    descripcion_carga: 'Lote de prendas de alpaca para exportación (4 cajas)',
    peso_kg: 64.0,
    estado_envio: 'ENTREGADO',
    fecha_emision: '2026-11-22T11:45:00-05:00'
  },
  'GUIA-2026-8805': {
    nro_guia: 'GUIA-2026-8805',
    remitente_dni: '46812039',
    remitente_nombre: 'Ricardo Martín Villanueva Torres',
    consignatario_nombre: 'Estudio Contable del Norte S.R.L.',
    origen: 'Chiclayo Cargo',
    destino: 'Piura Agencia Central',
    descripcion_carga: 'Valija de documentación tributaria y contratos',
    peso_kg: 4.2,
    estado_envio: 'EN_TRANSITO',
    fecha_emision: '2026-11-25T16:20:00-05:00'
  }
};

// Cargar persistencia del Core SOAP si existe
function guardarLegacyDB() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ boletosDB, guiasDB }, null, 2), 'utf8');
  } catch (err) {}
}

if (fs.existsSync(DATA_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (saved.boletosDB) Object.assign(boletosDB, saved.boletosDB);
    if (saved.guiasDB) Object.assign(guiasDB, saved.guiasDB);
  } catch (err) {}
} else {
  guardarLegacyDB();
}

// Implementación del servicio SOAP conforme al WSDL
const soapService = {
  CruzDelSurCoreService: {
    CruzDelSurCorePort: {
      ConsultarBoleto: function (args) {
        const nro = (args.nro_boleto || '').trim();
        const boleto = boletosDB[nro];
        if (!boleto) {
          throw {
            Fault: {
              Code: { Value: 'soap:Sender' },
              Reason: { Text: `Boleto '${nro}' no encontrado en el Core de Pasajes.` }
            }
          };
        }
        return boleto;
      },

      ReprogramarBoleto: function (args) {
        const nro = (args.nro_boleto || '').trim();
        const boleto = boletosDB[nro];
        if (!boleto) {
          throw {
            Fault: {
              Code: { Value: 'soap:Sender' },
              Reason: { Text: `Boleto '${nro}' inexistente para reprogramación.` }
            }
          };
        }

        // Validación de regla de negocio RN-02 (Anticipación >= 24h)
        if (!boleto.elegible_reprogramacion) {
          return {
            resultado: 'RECHAZADO_RN02',
            nro_boleto: nro,
            estado: boleto.estado_boleto,
            mensaje: `Denegado por Regla RN-02: Salida programada en menos de 24 horas (${boleto.horas_para_salida}h restantes).`,
            fecha_confirmada: boleto.fecha_hora_salida
          };
        }

        // Si es elegible, se aplica el cambio en el sistema Core
        const nuevaFecha = args.nueva_fecha_salida || new Date(Date.now() + 96 * 3600 * 1000).toISOString();
        const nuevoAsiento = args.nuevo_asiento || boleto.asiento;
        boleto.fecha_hora_salida = nuevaFecha;
        boleto.asiento = nuevoAsiento;
        boleto.estado_boleto = 'REPROGRAMADO';
        guardarLegacyDB();

        return {
          resultado: 'REPROGRAMACION_APROBADA',
          nro_boleto: nro,
          estado: 'REPROGRAMADO',
          mensaje: `Boleto reprogramado exitosamente en el sistema Core. Nuevo asiento: ${nuevoAsiento}.`,
          fecha_confirmada: nuevaFecha
        };
      },

      ConsultarGuiaCargo: function (args) {
        const nro = (args.nro_guia || '').trim();
        const guia = guiasDB[nro];
        if (!guia) {
          throw {
            Fault: {
              Code: { Value: 'soap:Sender' },
              Reason: { Text: `Guía de Carga '${nro}' no encontrada en el Core de Cargo.` }
            }
          };
        }
        return guia;
      }
    }
  }
};

// Endpoint REST de estado y enlace directo al contrato WSDL
app.get('/', (req, res) => {
  res.json({
    sistema: 'Cruz del Sur Core Legacy SOAP Service',
    estado: 'ONLINE',
    puerto: PORT,
    protocolo: 'SOAP 1.1 / WSDL 1.1',
    wsdl_url: `http://localhost:${PORT}/soap/core?wsdl`,
    operaciones: ['ConsultarBoleto', 'ReprogramarBoleto', 'ConsultarGuiaCargo'],
    escenarios_demo: {
      boleto_menor_24h_rechazo_rn02: 'BOL-2026-001 (12h restantes)',
      boleto_mayor_24h_aprobado: 'BOL-2026-002 (48h restantes)',
      guia_cargo: 'GUIA-2026-8801'
    }
  });
});

// Endpoint explícito para entregar el archivo WSDL sin errores de MIME type
app.get('/soap/core', (req, res, next) => {
  if (req.query.wsdl !== undefined) {
    res.header('Content-Type', 'application/xml');
    return res.send(wsdlXml);
  }
  next();
});

const server = app.listen(PORT, () => {
  console.log(`[SOAP-LEGACY] Servidor escuchando en http://localhost:${PORT}`);
  console.log(`[SOAP-LEGACY] Contrato WSDL 1.1 disponible en http://localhost:${PORT}/soap/core?wsdl`);

  // Montar el engine SOAP oficial sobre Express
  soap.listen(server, '/soap/core', soapService, wsdlXml, () => {
    console.log(`[SOAP-LEGACY] SOAP 1.1 Engine inicializado correctamente sobre /soap/core`);
  });
});
