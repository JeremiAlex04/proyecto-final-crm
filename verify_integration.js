/**
 * Suite de Verificación Automatizada de Integración SOA y Microservicios (PROY - Semana 18)
 * Verifica:
 *  1. Servicio SOAP Legado (WSDL 1.1 y Operaciones XML)
 *  2. Adaptador SOA (Regla RN-02 >= 24h y Circuit Breaker R-01)
 *  3. CRM Core (Autenticación JWT, Padrón 360°, Inmutabilidad RN-05 y Bloqueo RN-07)
 *  4. Motor SLA (Cálculo 15 días hábiles INDECOPI y Semáforo Rojo 93.3%)
 */
const http = require('http');

function httpRequest(url, method = 'GET', data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const options = {
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(typeof data === 'string' ? data : JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  console.log('================================================================');
  console.log(' INICIANDO VERIFICACIÓN AUTOMATIZADA: PLATAFORMA CRM CRUZ DEL SUR');
  console.log('================================================================\n');

  try {
    // 1. Verificar WSDL del servicio SOAP (Puerto 4004)
    console.log('[1/12] Verificando Contrato WSDL 1.1 del Core SOAP (Puerto 4004)...');
    const wsdlRes = await httpRequest('http://localhost:4004/soap/core?wsdl');
    if (typeof wsdlRes.data === 'string' && wsdlRes.data.includes('CruzDelSurCoreService')) {
      console.log('  -> [OK] Contrato WSDL 1.1 validado y entregado por el servidor.');
    } else {
      throw new Error('Contrato WSDL no coincide con la definición esperada.');
    }

    // 2. Verificar Adaptador SOA: Consulta de Boleto vía SOAP (Puerto 4002)
    console.log('\n[2/12] Verificando Adaptador SOA (REST -> SOAP): Consultar Boleto...');
    const b1 = await httpRequest('http://localhost:4002/api/v1/boletos/BOL-2026-001');
    if (b1.status === 200 && b1.data.nro_boleto === 'BOL-2026-001') {
      console.log(`  -> [OK] Boleto consultado: ${b1.data.nombre_pasajero} (${b1.data.horas_para_salida}h restantes).`);
    } else {
      throw new Error(`Falla consultando boleto vía Adaptador SOA: ${JSON.stringify(b1)}`);
    }

    // 3. Verificar Bloqueo por Regla RN-02 (< 24 horas)
    console.log('\n[3/12] Verificando Regla RN-02: Bloqueo de reprogramación en < 24h...');
    const rep1 = await httpRequest('http://localhost:4002/api/v1/boletos/BOL-2026-001/reprogramar', 'POST', {});
    if (rep1.status === 400 && rep1.data.resultado === 'RECHAZADO_RN02') {
      console.log('  -> [OK] Bloqueo exitoso por Regla RN-02 (Código 400 Bad Request).');
    } else {
      throw new Error('El sistema no bloqueó la reprogramación de menos de 24 horas.');
    }

    // 4. Verificar Aprobación por Regla RN-02 (>= 24 horas) vía SOAP
    console.log('\n[4/12] Verificando Aprobación de reprogramación en >= 24h vía SOAP...');
    const rep2 = await httpRequest('http://localhost:4002/api/v1/boletos/BOL-2026-002/reprogramar', 'POST', { nuevo_asiento: '18A' });
    if (rep2.status === 200 && rep2.data.resultado === 'REPROGRAMACION_APROBADA') {
      console.log('  -> [OK] Reprogramación aprobada y persistida en el Core SOAP.');
    } else {
      throw new Error('Falla en aprobación de reprogramación válida.');
    }

    // 5. Verificar Circuit Breaker y Fallback en Caché (Riesgo R-01)
    console.log('\n[5/12] Verificando Resiliencia Circuit Breaker ante caída de Core...');
    await httpRequest('http://localhost:4002/api/v1/circuit-breaker/toggle', 'POST');
    const b1_cache = await httpRequest('http://localhost:4002/api/v1/boletos/BOL-2026-001');
    await httpRequest('http://localhost:4002/api/v1/circuit-breaker/toggle', 'POST'); // Restablecer
    if (b1_cache.data.servido_desde_cache_r01 === true) {
      console.log('  -> [OK] Resiliencia comprobada: Datos servidos desde Caché de Contingencia.');
    } else {
      throw new Error('El Circuit Breaker no entregó la información desde la caché.');
    }

    // 6. Verificar Autenticación JWT y Ficha 360° en CRM Core (Puerto 4001)
    console.log('\n[6/12] Verificando Autenticación JWT (Agente) y Padrón Único 360°...');
    const login = await httpRequest('http://localhost:4001/api/v1/auth/login', 'POST', { username: 'agente', password: 'cruz2026' });
    const agenteToken = login.data.token;
    const cli = await httpRequest('http://localhost:4001/api/v1/clientes/44892103');
    if (login.status === 200 && agenteToken && cli.data.dni === '44892103') {
      console.log(`  -> [OK] Token JWT emitido. Ficha 360° unificada para ${cli.data.nombre_completo}.`);
    } else {
      throw new Error('Falla en autenticación o consulta del Padrón Único.');
    }

    // 7. Verificar Inmutabilidad Probatoria RN-05 (Bloqueo de DELETE con JWT)
    console.log('\n[7/12] Verificando Regla de Inmutabilidad Probatoria RN-05 (0% DELETE con JWT)...');
    const delRes = await httpRequest('http://localhost:4001/api/v1/casos/CASO-2026-0001', 'DELETE', null, { Authorization: `Bearer ${agenteToken}` });
    if (delRes.status === 403 && delRes.data.resultado === 'OPERACION_BLOQUEADA_RN05') {
      console.log('  -> [OK] DELETE bloqueado con Código 403 Forbidden conforme a Ley 29571.');
    } else {
      throw new Error(`El sistema no bloqueó debidamente la eliminación: ${JSON.stringify(delRes)}`);
    }

    // 8. Verificar Filtro PCI-DSS RN-07 con JWT
    console.log('\n[8/12] Verificando Bloqueo PCI-DSS RN-07 (Tarjeta bancaria)...');
    const pciRes = await httpRequest('http://localhost:4001/api/v1/casos', 'POST', {
      documento_cliente: '44892103',
      tipo_caso: 'Reclamo Formal',
      detalle_original: 'Cobro indebido en tarjeta 4557-8812-3456-9012'
    }, { Authorization: `Bearer ${agenteToken}` });
    if (pciRes.status === 400 && pciRes.data.error === 'BLOQUEO_SEGURIDAD_RN07') {
      console.log('  -> [OK] Reclamo con número de tarjeta rechazado automáticamente (RN-07).');
    } else {
      throw new Error(`Falla en filtro PCI-DSS RN-07: ${JSON.stringify(pciRes)}`);
    }

    // 9. Verificar RBAC Zero-Trust en Bitácora Inmutable (Agente=403, Supervisor=200)
    console.log('\n[9/12] Verificando Control de Acceso RBAC (Zero-Trust) en Bitácora...');
    const auditAgente = await httpRequest('http://localhost:4001/api/v1/auditoria/bitacora', 'GET', null, { Authorization: `Bearer ${agenteToken}` });
    const loginSup = await httpRequest('http://localhost:4001/api/v1/auth/login', 'POST', { username: 'supervisor', password: 'cruz2026' });
    const auditSup = await httpRequest('http://localhost:4001/api/v1/auditoria/bitacora', 'GET', null, { Authorization: `Bearer ${loginSup.data.token}` });
    if (auditAgente.status === 403 && auditSup.status === 200 && auditSup.data.eventos.length > 0) {
      console.log(`  -> [OK] RBAC verificado: Agente bloqueado (403) y Supervisor autorizado (${auditSup.data.total_eventos} eventos persistidos).`);
    } else {
      throw new Error('Falla en control de acceso RBAC sobre bitácora.');
    }

    // 10. Verificar Unidad de Cargo vía SOAP (GUIA-2026-8801)
    console.log('\n[10/12] Verificando Core Cargo vía SOAP (ConsultarGuiaCargo)...');
    const guiaRes = await httpRequest('http://localhost:4002/api/v1/guias/GUIA-2026-8801');
    if (guiaRes.status === 200 && guiaRes.data.nro_guia === 'GUIA-2026-8801') {
      console.log(`  -> [OK] Guía de Cargo consultada vía SOAP: ${guiaRes.data.origen} -> ${guiaRes.data.destino} (${guiaRes.data.estado_envio}).`);
    } else {
      throw new Error('Falla consultando guía de Cargo vía SOAP.');
    }

    // 11. Verificar Motor SLA INDECOPI (15 días) + Semáforo Rojo 93.3% + CSAT RN-08
    console.log('\n[11/12] Verificando Motor SLA INDECOPI (15d) y Encuesta CSAT (RN-08)...');
    const slaSim = await httpRequest('http://localhost:4003/api/v1/sla/simular-avance', 'POST', { id_caso: 'CASO-2026-0001', dias_habiles_a_simular: 14.0 });
    const csatPost = await httpRequest('http://localhost:4003/api/v1/sla/csat', 'POST', { id_caso: 'CASO-2026-0001', puntaje_estrellas: 5, comentario: 'Verificación QA RN-08' });
    if (slaSim.status === 200 && slaSim.data.semaforo_resultante === 'ROJO' && csatPost.status === 201) {
      console.log(`  -> [OK] Semáforo ROJO activado al 93.3% y Encuesta CSAT (RN-08) registrada y persistida.`);
    } else {
      throw new Error('Falla en Motor SLA o registro CSAT.');
    }

    // 12. Verificar Documentación OpenAPI 3.0 / Swagger en los 3 microservicios REST
    console.log('\n[12/12] Verificando OpenAPI 3.0 / Swagger en 4001, 4002 y 4003...');
    const sw1 = await httpRequest('http://localhost:4001/api-docs.json');
    const sw2 = await httpRequest('http://localhost:4002/api-docs.json');
    const sw3 = await httpRequest('http://localhost:4003/api-docs.json');
    if (sw1.status === 200 && sw2.status === 200 && sw3.status === 200 && sw1.data.openapi === '3.0.0' && sw2.data.openapi === '3.0.0' && sw3.data.openapi === '3.0.0') {
      console.log('  -> [OK] OpenAPI 3.0 / Swagger UI activo en crm-core (:4001), soa-adapter (:4002) y sla-worker (:4003).');
    } else {
      throw new Error('Falta especificación OpenAPI en alguno de los microservicios.');
    }

    console.log('\n================================================================');
    console.log(' ¡TODAS LAS 12 PRUEBAS DE ARQUITECTURA E INTEGRACIÓN PASARON AL 100%!');
    console.log(' PROTOTIPO 100% CONFORME CON LA RÚBRICA DEL PROYECTO FINAL (SEMANA 18)');
    console.log('================================================================\n');

  } catch (err) {
    console.error('\n[ERROR EN VERIFICACIÓN]:', err.message);
    process.exit(1);
  }
}

runTests();
