const ENDPOINTS = {
  CRM_CORE: import.meta.env.VITE_CRM_CORE_URL || 'http://localhost:4001',
  SOA_ADAPTER: import.meta.env.VITE_SOA_ADAPTER_URL || 'http://localhost:4002',
  SLA_WORKER: import.meta.env.VITE_SLA_WORKER_URL || 'http://localhost:4003',
  LEGACY_SOAP: import.meta.env.VITE_LEGACY_SOAP_URL || 'http://localhost:4004'
};

async function request(url, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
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
    }),

  getCliente: (dni) => request(`${ENDPOINTS.CRM_CORE}/api/v1/clientes/${dni}`),
  getCasos: () => request(`${ENDPOINTS.CRM_CORE}/api/v1/casos`),
  createCaso: (payload, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(payload)
    }),
  deleteCaso: (id, token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/casos/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token)
    }),
  getAuditoria: (token) =>
    request(`${ENDPOINTS.CRM_CORE}/api/v1/auditoria/bitacora`, {
      headers: authHeaders(token)
    }),

  getBoleto: (nroBoleto) => request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/boletos/${nroBoleto}`),
  reprogramarBoleto: (nroBoleto, payload) =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/boletos/${nroBoleto}/reprogramar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  getGuiaCargo: (nroGuia) => request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/guias/${nroGuia}`),
  getCircuitBreaker: () => request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/circuit-breaker/estado`),
  toggleCircuitBreaker: () =>
    request(`${ENDPOINTS.SOA_ADAPTER}/api/v1/circuit-breaker/toggle`, { method: 'POST' }),

  simularSla: (idCaso, dias) =>
    request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/simular-avance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_caso: idCaso, dias_habiles_a_simular: dias })
    }),
  getCsat: () => request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/csat`),
  postCsat: (payload) =>
    request(`${ENDPOINTS.SLA_WORKER}/api/v1/sla/csat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
};
