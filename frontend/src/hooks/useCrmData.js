import { useState, useCallback, useEffect, useMemo } from 'react';
import { api } from '../services/api';

export function useCrmData({ token, user, showToast }) {
  const [health, setHealth] = useState({
    crmCore: 'ONLINE',
    soaAdapter: 'ONLINE',
    slaWorker: 'ONLINE',
    legacySoap: 'ONLINE'
  });

  // Padrón 360° + Cargo independiente
  const [cliente, setCliente] = useState(null);
  const [loadingCliente, setLoadingCliente] = useState(false);
  const [selectedGuia, setSelectedGuia] = useState('GUIA-2026-8801');
  const [guiaInfo, setGuiaInfo] = useState(null);
  const [loadingGuia, setLoadingGuia] = useState(false);

  // Reprogramación SOA
  const [selectedBoleto, setSelectedBoleto] = useState('BOL-2026-001');
  const [boletoInfo, setBoletoInfo] = useState(null);
  const [loadingBoleto, setLoadingBoleto] = useState(false);
  const [processingReprog, setProcessingReprog] = useState(false);
  const [reprogResult, setReprogResult] = useState(null);

  // Reclamos, SLA & CSAT
  const [casos, setCasos] = useState([]);
  const [loadingCasos, setLoadingCasos] = useState(false);
  const [selectedCaso, setSelectedCaso] = useState(null);
  const [slaSimulado, setSlaSimulado] = useState(null);
  const [deleteBlockedAlert, setDeleteBlockedAlert] = useState(null);
  const [csatStats, setCsatStats] = useState({ promedio: 4.6, total: 5 });
  const [savingCsat, setSavingCsat] = useState(false);

  // Circuit Breaker
  const [togglingCb, setTogglingCb] = useState(false);
  const [circuitBreaker, setCircuitBreaker] = useState({
    active: false,
    estado: 'CERRADO (NORMAL)',
    metricas: { total_consultas: 0, atendidas_via_soap: 0, atendidas_via_cache_resiliencia: 0, reprogramaciones_aprobadas: 0, reprogramaciones_bloqueadas_rn02: 0 }
  });

  // Auditoría RBAC
  const [auditoriaLogs, setAuditoriaLogs] = useState([]);
  const [loadingAuditoria, setLoadingAuditoria] = useState(false);
  const [auditoriaError, setAuditoriaError] = useState('');

  const refreshHealth = useCallback(async () => {
    const status = await api.checkHealth();
    setHealth(status);
  }, []);

  const fetchCliente = useCallback(async (dni) => {
    setLoadingCliente(true);
    try {
      const { ok, data } = await api.getCliente(dni);
      if (ok) {
        setCliente(data);
      } else {
        showToast('error', 'Cliente no encontrado', data.mensaje || `No se encontró un cliente con DNI ${dni}.`);
      }
    } catch {
      showToast('error', 'Error de conexión', 'No se pudo consultar el directorio de clientes.');
    } finally {
      setLoadingCliente(false);
    }
  }, [showToast]);

  const fetchBoleto = useCallback(async (nro) => {
    setSelectedBoleto(nro);
    setLoadingBoleto(true);
    setReprogResult(null);
    try {
      const { ok, data } = await api.getBoleto(nro);
      if (ok) {
        setBoletoInfo(data);
      } else {
        showToast('warning', 'Boleto no disponible', data.mensaje || `No se pudo obtener el boleto ${nro}.`);
      }
    } catch {
      showToast('error', 'Error de conexión', 'No se pudo consultar el servicio de pasajes.');
    } finally {
      setLoadingBoleto(false);
    }
  }, [showToast]);

  const fetchGuiaCargo = useCallback(async (nroGuia, silent = false) => {
    setSelectedGuia(nroGuia);
    setLoadingGuia(true);
    try {
      const { ok, data } = await api.getGuiaCargo(nroGuia);
      if (ok) {
        setGuiaInfo(data);
        if (!silent) {
          showToast('success', 'Encomienda consultada', `Guía ${nroGuia} · Estado: ${data.estado_envio}.`);
        }
      } else {
        showToast('error', 'Guía no encontrada', data.mensaje || 'No se encontró la guía solicitada.');
      }
    } catch {
      showToast('error', 'Error de conexión', 'No se pudo consultar el servicio de encomiendas.');
    } finally {
      setLoadingGuia(false);
    }
  }, [showToast]);

  const fetchCasos = useCallback(async () => {
    setLoadingCasos(true);
    try {
      const { ok, data } = await api.getCasos();
      if (ok) {
        setCasos(data.casos || []);
        setSelectedCaso(prev => prev ? (data.casos.find(c => c.id_caso === prev.id_caso) || data.casos[0]) : data.casos[0] || null);
      }
    } catch {} finally {
      setLoadingCasos(false);
    }
  }, []);

  const fetchCsat = useCallback(async () => {
    try {
      const { ok, data } = await api.getCsat();
      if (ok) {
        setCsatStats({ promedio: data.promedio_csat, total: data.total_encuestas });
      }
    } catch {}
  }, []);

  const fetchCircuitBreaker = useCallback(async () => {
    try {
      const { ok, data } = await api.getCircuitBreaker();
      if (ok) {
        setCircuitBreaker({
          active: data.simular_caida_core_soap,
          estado: data.estado_circuit_breaker,
          metricas: data.metricas
        });
      }
    } catch {}
  }, []);

  const fetchAuditoria = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? token;
    if (!activeToken) return;
    setLoadingAuditoria(true);
    try {
      const { ok, data } = await api.getAuditoria(activeToken);
      if (ok) {
        setAuditoriaLogs(data.eventos || []);
        setAuditoriaError('');
      } else {
        setAuditoriaLogs([]);
        setAuditoriaError(data.mensaje || 'Acceso restringido (403 Forbidden): requiere rol Supervisor.');
      }
    } catch {} finally {
      setLoadingAuditoria(false);
    }
  }, [token]);

  const ejecutarReprogramacion = useCallback(async (nuevoAsiento) => {
    setProcessingReprog(true);
    try {
      const { ok, data } = await api.reprogramarBoleto(selectedBoleto, {
        nuevo_asiento: nuevoAsiento,
        motivo: 'Solicitud omnicanal CRM Cruz del Sur'
      });
      setReprogResult(data);
      fetchCircuitBreaker();
      if (ok) {
        showToast('success', 'Reprogramación confirmada', `Boleto ${selectedBoleto} actualizado al asiento ${nuevoAsiento}.`);
        fetchBoleto(selectedBoleto);
      } else {
        showToast('error', 'Reprogramación no permitida', data.mensaje || 'Requiere al menos 24 horas de anticipación.');
      }
    } catch {
      showToast('error', 'Error de operación', 'No se pudo completar la reprogramación.');
    } finally {
      setProcessingReprog(false);
    }
  }, [selectedBoleto, fetchBoleto, fetchCircuitBreaker, showToast]);

  const crearReclamo = useCallback(async (form) => {
    const { ok, data } = await api.createCaso({
      documento_cliente: form.documento,
      tipo_caso: form.tipo,
      servicio_relacionado: form.servicio,
      detalle_original: form.detalle
    }, token);

    if (ok) {
      showToast('success', 'Reclamo registrado', `Expediente ${data.caso?.id_caso} creado con plazo legal de 15 días hábiles.`);
      fetchCasos();
      return { ok: true };
    }
    return { ok: false, error: data.mensaje || 'No se pudo registrar el reclamo.' };
  }, [token, fetchCasos, showToast]);

  const intentarEliminarCaso = useCallback(async (idCaso) => {
    try {
      const { data } = await api.deleteCaso(idCaso, token);
      setDeleteBlockedAlert(data);
      showToast('error', 'Acción no permitida', 'Los reclamos registrados no pueden eliminarse por normativa INDECOPI.');
    } catch {}
  }, [token, showToast]);

  const simularAvanceSla = useCallback(async (idCaso, dias) => {
    try {
      const { ok, data } = await api.simularSla(idCaso, dias);
      if (ok) {
        setSlaSimulado(data);
        showToast(
          data.semaforo_resultante === 'ROJO' ? 'error' : data.semaforo_resultante === 'AMBAR' ? 'warning' : 'success',
          `Estado de plazo: ${data.semaforo_resultante}`,
          data.alerta_disparada?.mensaje || `Día ${dias} de 15 hábiles.`
        );
      }
    } catch {}
  }, [showToast]);

  const registrarCsat = useCallback(async (idCaso, puntaje, comentario) => {
    setSavingCsat(true);
    try {
      const { ok } = await api.postCsat({
        id_caso: idCaso,
        puntaje_estrellas: puntaje,
        comentario: comentario || 'Caso atendido dentro del plazo legal.',
        canal_atencion: user.canal
      });
      if (ok) {
        showToast('success', 'Calificación guardada', `Evaluación de ${puntaje}/5 registrada para ${idCaso}.`);
        fetchCsat();
      }
    } catch {} finally {
      setSavingCsat(false);
    }
  }, [user.canal, fetchCsat, showToast]);

  const toggleCircuitBreaker = useCallback(async () => {
    setTogglingCb(true);
    try {
      const { ok, data } = await api.toggleCircuitBreaker();
      if (ok) {
        setCircuitBreaker({
          active: data.simular_caida_core_soap,
          estado: data.estado_circuit_breaker,
          metricas: data.metricas
        });
        showToast(
          data.simular_caida_core_soap ? 'warning' : 'success',
          'Estado de conexión Core',
          data.simular_caida_core_soap ? 'Modo contingencia activado (caché local).' : 'Conexión normal restablecida.'
        );
      }
    } catch {} finally {
      setTogglingCb(false);
    }
  }, [showToast]);

  // Carga inicial y polling de salud cada 20s
  useEffect(() => {
    refreshHealth();
    fetchCliente('44892103');
    fetchBoleto('BOL-2026-001');
    fetchGuiaCargo('GUIA-2026-8801', true);
    fetchCasos();
    fetchCsat();
    fetchCircuitBreaker();
    const interval = setInterval(refreshHealth, 20000);
    return () => clearInterval(interval);
  }, [refreshHealth, fetchCliente, fetchBoleto, fetchGuiaCargo, fetchCasos, fetchCsat, fetchCircuitBreaker]);

  // Sincronizar auditoría solo si el usuario tiene rol Supervisor (evita 403 innecesario en consola)
  useEffect(() => {
    if (!token) return;
    if (user?.rol === 'Supervisor') {
      fetchAuditoria(token);
    } else {
      setAuditoriaLogs([]);
      setAuditoriaError('Esta sección requiere perfil de Supervisor.');
    }
  }, [token, user?.rol, fetchAuditoria]);

  // KPIs derivados con useMemo
  const kpis = useMemo(() => {
    const verdes = casos.filter(c => c.semaforo === 'VERDE').length;
    const ambar = casos.filter(c => c.semaforo === 'AMBAR').length;
    const rojos = casos.filter(c => c.semaforo === 'ROJO').length;
    return {
      totalCasos: casos.length,
      verdes,
      ambar,
      rojos,
      csatPromedio: csatStats.promedio,
      csatTotal: csatStats.total
    };
  }, [casos, csatStats]);

  return {
    health,
    kpis,
    cliente,
    loadingCliente,
    fetchCliente,
    selectedGuia,
    guiaInfo,
    loadingGuia,
    fetchGuiaCargo,
    selectedBoleto,
    boletoInfo,
    loadingBoleto,
    processingReprog,
    reprogResult,
    fetchBoleto,
    ejecutarReprogramacion,
    casos,
    loadingCasos,
    selectedCaso,
    setSelectedCaso,
    slaSimulado,
    simularAvanceSla,
    deleteBlockedAlert,
    setDeleteBlockedAlert,
    intentarEliminarCaso,
    crearReclamo,
    csatStats,
    savingCsat,
    registrarCsat,
    circuitBreaker,
    togglingCb,
    toggleCircuitBreaker,
    auditoriaLogs,
    loadingAuditoria,
    auditoriaError,
    fetchAuditoria
  };
}
