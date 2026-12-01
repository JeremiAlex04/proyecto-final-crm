const ENDPOINTS = {
  CRM_CORE: import.meta.env.VITE_CRM_CORE_URL || 'http://localhost:4001',
  SOA_ADAPTER: import.meta.env.VITE_SOA_ADAPTER_URL || 'http://localhost:4002',
  SLA_WORKER: import.meta.env.VITE_SLA_WORKER_URL || 'http://localhost:4003',
  LEGACY_SOAP: import.meta.env.VITE_LEGACY_SOAP_URL || 'http://localhost:4004'
};

// Simulación realista de latencia de red y procesamiento backend (en ms)
function simulateProcessing(minMs = 450, maxMs = 850) {
  const ms = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function request(url, options = {}, latency = [450, 750]) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const [res] = await Promise.all([
      fetch(url, { ...options, signal: controller.signal }),
      latency ? simulateProcessing(latency[0], latency[1]) : Promise.resolve()
    ]);
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timeoutId);
  }
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  endpoints: ENDPOINTS,

  checkHealth: async () => {
    const check = async (url) => {
      try {
        const res = await fetch(url);
        return res.ok ? 'ONLINE' : 'DEGRADED';
      } catch {
        return 'OFFLINE';
      }
    };
    const [crmCore, soaAdapter, slaWorker, legacySoap] = await Promise.all([
      check(`${ENDPOINTS.CRM_CORE}/`),
      check(`${ENDPOINTS.SOA_ADAPTER}/`),
      check(`${ENDPOINTS.SLA_WORKER}/`),
      check(`${ENDPOINTS.LEGACY_SOAP}/`)
    ]);
    return { crmCore, soaAdapter, slaWorker, legacySoap };
  },

  login: (username, password = 'cruz2026') =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    }, [500, 800]),

  getClientes: (q = '') =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes${q ? `?q=${encodeURIComponent(q)}` : ''}`, {}, [350, 600]),

  getCliente: (dni) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes/${dni}`, {}, [450, 750]),

  createCliente: (payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [650, 950]),

  updateCliente: (dni, payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes/${dni}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [600, 900]),

  addInteraccionCliente: (dni, payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes/${dni}/interacciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [550, 850]),

  getCasos: () =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos`, {}, [450, 750]),

  createCaso: (payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [800, 1150]),

  transicionarCaso: (id, payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos/${id}/transicionar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [650, 950]),

  addNotaCaso: (id, payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos/${id}/notas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }, [650, 950]),

  deleteCaso: (id, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    }, [600, 900]),

  getAuditoria: (token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/auditoria/bitacora`, {
      headers: authHeaders(token)
    }, [600, 900]),

  // Mediación REST <-> SOAP (latencia mayor realista por consulta al Core Legado)
  getBoleto: (nroBoleto) =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/boletos/${nroBoleto}`, {}, [700, 1050]),

  reprogramarBoleto: (nroBoleto, payload) =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/boletos/${nroBoleto}/reprogramar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }, [1000, 1400]),

  getGuiaCargo: (nroGuia) =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/guias/${nroGuia}`, {}, [750, 1100]),

  getCircuitBreaker: () =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/circuit-breaker/estado`, {}, [300, 500]),

  toggleCircuitBreaker: () =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/circuit-breaker/toggle`, { method: 'POST' }, [650, 950]),

  simularSla: (idCaso, dias) =>
    request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/simular-avance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_caso: idCaso, dias_habiles_a_simular: dias })
    }, [350, 550]),

  getCsat: () =>
    request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/csat`, {}, [350, 550]),

  postCsat: (payload) =>
    request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/csat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }, [750, 1050])
};
