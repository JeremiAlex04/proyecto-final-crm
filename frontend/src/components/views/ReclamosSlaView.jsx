import React, { useState, useMemo, useEffect } from 'react';
import {
  FilePlus2, Trash2, ShieldAlert, Star, Search, Inbox, Loader2, Lock,
  GitBranch, Send, MessageSquare, Download, CheckCircle2, Mail
} from 'lucide-react';
import { Badge, EmptyState, Skeleton } from '../common/Primitives';

const SEMAFORO_VARIANT = {
  VERDE: 'success',
  AMBAR: 'warning',
  ROJO: 'danger'
};

const RAIL_COLOR = {
  VERDE: 'border-l-emerald-500',
  AMBAR: 'border-l-amber-400',
  ROJO: 'border-l-red-500'
};

const FILTERS = [
  { id: 'ALL', label: 'Todos' },
  { id: 'ROJO', label: 'Críticos' },
  { id: 'AMBAR', label: 'Alerta' },
  { id: 'VERDE', label: 'En tiempo' }
];

const ESTADOS_CASO = [
  'Registrado',
  'En Investigación',
  'Derivado a Área',
  'Escalado',
  'Resuelto',
  'Cerrado'
];

const AREAS_RESOLUTORAS = [
  'Mesa de Ayuda y Triaje',
  'Tráfico y Operaciones',
  'Calidad y Siniestros',
  'Mesa de Ayuda Cargo',
  'Facturación y Cobranzas Cargo',
  'Gerencia de Atención al Cliente',
  'Asesoría Legal INDECOPI'
];

const CANALES_NOTIFICACION = ['Correo electrónico', 'WhatsApp BOT AVI', 'SMS Corporativo'];

export default React.memo(function ReclamosSlaView({
  casos,
  loadingCasos,
  selectedCaso,
  deleteBlockedAlert,
  csatStats,
  savingCsat,
  savingTransicion,
  savingNota,
  onSelectCaso,
  onTransicionarCaso,
  onAgregarNotaCaso,
  onIntentarEliminar,
  onRegistrarCsat,
  onOpenNewReclamo
}) {
  const [filterSemaforo, setFilterSemaforo] = useState('ALL');
  const [filterEstado, setFilterEstado] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Workflow de estado y derivación (RF-08)
  const [nextEstado, setNextEstado] = useState('Registrado');
  const [nextArea, setNextArea] = useState('Mesa de Ayuda y Triaje');

  // Hilo de notas internas y respuesta al cliente (RF-09)
  const [notaTipo, setNotaTipo] = useState('nota_interna');
  const [notaCanal, setNotaCanal] = useState('Correo electrónico');
  const [notaTexto, setNotaTexto] = useState('');

  // CSAT (RN-08)
  const [csatScore, setCsatScore] = useState(5);
  const [csatComment, setCsatComment] = useState('');

  useEffect(() => {
    if (selectedCaso) {
      setNextEstado(selectedCaso.estado || 'Registrado');
      setNextArea(selectedCaso.area_asignada || 'Mesa de Ayuda y Triaje');
      setNotaTexto('');
    }
  }, [selectedCaso?.id_caso, selectedCaso?.estado, selectedCaso?.area_asignada]);

  const casosFiltrados = useMemo(() => {
    return (casos || []).filter(c => {
      const matchSem = filterSemaforo === 'ALL' || c.semaforo === filterSemaforo;
      const matchEst = filterEstado === 'ALL' || c.estado === filterEstado;
      const q = searchTerm.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.id_caso.toLowerCase().includes(q) ||
        c.cliente_nombre.toLowerCase().includes(q) ||
        c.documento_cliente.includes(q) ||
        (c.canal_origen || '').toLowerCase().includes(q);
      return matchSem && matchEst && matchQuery;
    });
  }, [casos, filterSemaforo, filterEstado, searchTerm]);

  const handleExportCsv = () => {
    const headers = ['ID_CASO', 'DNI', 'CLIENTE', 'TIPO', 'CANAL', 'SERVICIO', 'AREA', 'ESTADO', 'DIAS_HABILES', 'SEMAFORO'];
    const rows = casosFiltrados.map(c => [
      c.id_caso, c.documento_cliente, `"${c.cliente_nombre}"`, `"${c.tipo_caso}"`,
      `"${c.canal_origen}"`, `"${c.servicio_relacionado}"`, `"${c.area_asignada}"`,
      `"${c.estado}"`, c.dias_habiles_transcurridos, c.semaforo
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reclamos_cruzdelsur_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAplicarGestion = async (e) => {
    e.preventDefault();
    if (!selectedCaso) return;
    await onTransicionarCaso(selectedCaso.id_caso, {
      nuevo_estado: nextEstado,
      area_asignada: nextArea
    });
  };

  const handleEnviarNota = async (e) => {
    e.preventDefault();
    if (!selectedCaso || !notaTexto.trim()) return;
    const res = await onAgregarNotaCaso(selectedCaso.id_caso, {
      texto: notaTexto,
      tipo: notaTipo,
      canal_notificacion: notaTipo === 'respuesta_cliente' ? notaCanal : null
    });
    if (res?.ok) setNotaTexto('');
  };

  const handleCsat = () => {
    if (!selectedCaso) return;
    onRegistrarCsat(selectedCaso.id_caso, csatScore, csatComment);
    setCsatComment('');
  };

  const plazoTotal = selectedCaso?.plazo_dias_habiles || 15;
  const diasTranscurridos = selectedCaso?.dias_habiles_transcurridos ?? 0;
  const diasRestantes = Math.max(0, Number((plazoTotal - diasTranscurridos).toFixed(1)));
  const pct = Math.min(100, (diasTranscurridos / plazoTotal) * 100);
  const barColor = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500';
  const currentStageIdx = Math.max(0, ESTADOS_CASO.indexOf(selectedCaso?.estado || 'Registrado'));

  return (
    <div className="space-y-6">
      {/* Barra de filtros CRM + Exportar CSV + Nuevo */}
      <div className="crm-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilterSemaforo(f.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                filterSemaforo === f.id
                  ? 'bg-cds-dark text-white'
                  : 'text-slate-600 hover:bg-cds-surface hover:text-cds-dark'
              }`}
            >
              {f.label}
            </button>
          ))}
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="ml-1 px-3 py-2 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none text-slate-700 font-medium"
          >
            <option value="ALL">Todos los estados</option>
            {ESTADOS_CASO.map(est => <option key={est} value={est}>{est}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar caso, DNI o canal..."
              className="pl-10 pr-3.5 py-2 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-52"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            title="Exportar bandeja filtrada a CSV"
            className="px-3.5 py-2 rounded-lg border border-cds-border bg-white hover:bg-cds-surface text-slate-700 text-sm font-semibold inline-flex items-center space-x-1.5 transition"
          >
            <Download className="w-4 h-4 text-cds-blue" />
            <span>CSV</span>
          </button>
          <button
            onClick={onOpenNewReclamo}
            className="px-4 py-2 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold flex items-center space-x-2 transition"
          >
            <FilePlus2 className="w-4 h-4 text-cds-yellow" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bandeja izquierda */}
        <div className="crm-panel p-3 space-y-2 max-h-[820px] overflow-y-auto">
          {loadingCasos && casosFiltrados.length === 0 ? (
            <div className="p-2 space-y-2.5">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : casosFiltrados.length === 0 ? (
            <EmptyState icon={Inbox} title="Sin expedientes" description="No hay reclamos que coincidan con el filtro." />
          ) : (
            casosFiltrados.map(c => {
              const active = selectedCaso?.id_caso === c.id_caso;
              return (
                <button
                  key={c.id_caso}
                  onClick={() => onSelectCaso(c)}
                  className={`w-full text-left p-4 rounded-xl border-l-4 border transition ${
                    RAIL_COLOR[c.semaforo] || 'border-l-slate-300'
                  } ${
                    active
                      ? 'bg-cds-sky/80 border-cds-blue/40'
                      : 'bg-white border-transparent hover:bg-cds-surface'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{c.id_caso}</span>
                    <Badge variant={SEMAFORO_VARIANT[c.semaforo] || 'neutral'} className="font-mono tabular-nums">
                      {c.dias_habiles_transcurridos}/15d
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-slate-800 mt-1.5">{c.cliente_nombre}</div>
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <span className="text-xs text-slate-500 truncate">{c.servicio_relacionado}</span>
                    <span className="text-[11px] font-semibold text-cds-blue bg-cds-sky px-2 py-0.5 rounded flex-shrink-0">
                      {c.estado}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detalle y Gestión del Expediente */}
        {selectedCaso && (
          <div className="lg:col-span-2 crm-panel p-6 sm:p-7 space-y-6">
            {/* Cabecera del expediente */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cds-border pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="font-display font-bold text-cds-dark text-xl tabular-nums">{selectedCaso.id_caso}</h4>
                  <Badge variant="blue">{selectedCaso.estado}</Badge>
                  <Badge variant="neutral">{selectedCaso.tipo_caso}</Badge>
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  {selectedCaso.cliente_nombre} (DNI {selectedCaso.documento_cliente}) · {selectedCaso.canal_origen}
                </p>
              </div>
              <button
                onClick={() => onIntentarEliminar(selectedCaso.id_caso)}
                className="px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 text-sm font-semibold flex items-center space-x-2 transition"
              >
                <Trash2 className="w-4 h-4" />
                <span>Eliminar</span>
              </button>
            </div>

            {deleteBlockedAlert && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start space-x-3">
                <ShieldAlert className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{deleteBlockedAlert.mensaje}</span>
              </div>
            )}

            {/* Pipeline de Ciclo de Vida + Gestión y Derivación (RF-08) */}
            <div className="p-5 rounded-xl bg-cds-surface border border-cds-border space-y-4">
              <div className="flex items-center justify-between">
                <span className="crm-label flex items-center space-x-1.5">
                  <GitBranch className="w-4 h-4 text-cds-blue" />
                  <span>Flujo de atención y derivación (RF-08)</span>
                </span>
                <span className="text-xs text-slate-500">Etapa {currentStageIdx + 1} de {ESTADOS_CASO.length}</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {ESTADOS_CASO.map((stage, i) => {
                  const done = i <= currentStageIdx;
                  return (
                    <div
                      key={stage}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold text-center border transition ${
                        i === currentStageIdx
                          ? 'bg-cds-dark text-cds-yellow border-cds-dark'
                          : done
                            ? 'bg-cds-sky text-cds-blue border-cds-blue/30'
                            : 'bg-white text-slate-400 border-cds-border'
                      }`}
                    >
                      {stage}
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleAplicarGestion} className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-cds-border/70">
                <div className="sm:col-span-4">
                  <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Cambiar estado</label>
                  <select
                    value={nextEstado}
                    onChange={(e) => setNextEstado(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
                  >
                    {ESTADOS_CASO.map(est => <option key={est} value={est}>{est}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-5">
                  <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">Derivar a área resolutora</label>
                  <select
                    value={nextArea}
                    onChange={(e) => setNextArea(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
                  >
                    {AREAS_RESOLUTORAS.map(ar => <option key={ar} value={ar}>{ar}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-3 flex items-end">
                  <button
                    type="submit"
                    disabled={savingTransicion}
                    className="w-full py-2 px-3 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center justify-center space-x-1.5 transition"
                  >
                    {savingTransicion ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 text-cds-yellow" />}
                    <span>{savingTransicion ? 'Aplicando...' : 'Aplicar'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Descripción original inmutable */}
            <div className="p-5 rounded-xl bg-white border border-cds-border text-sm text-slate-700 leading-relaxed space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="inline-flex items-center space-x-1 font-semibold uppercase tracking-wide">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Detalle original inmutable (RN-05)</span>
                </span>
                <span>Ref.: <strong className="font-mono text-slate-700 tabular-nums">{selectedCaso.referencia_doc}</strong></span>
              </div>
              <p className="text-slate-800">"{selectedCaso.detalle_original}"</p>
            </div>

            {/* Plazo Legal INDECOPI (Solo lectura — Ley N° 29571) */}
            <div className="p-5 rounded-xl border border-cds-border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="crm-label flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Plazo legal INDECOPI</span>
                </span>
                <span className={`font-mono font-bold tabular-nums ${pct >= 90 ? 'text-red-600' : pct >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {diasTranscurridos} / {plazoTotal} días hábiles ({pct.toFixed(1)}%)
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct}%` }} />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500">
                <span>
                  Registro:{' '}
                  <strong className="font-mono text-slate-700 tabular-nums">
                    {selectedCaso.fecha_registro ? new Date(selectedCaso.fecha_registro).toLocaleDateString('es-PE') : 'Hoy'}
                  </strong>
                </span>
                <span>
                  Restan:{' '}
                  <strong className="font-mono text-cds-dark tabular-nums">{diasRestantes} días hábiles</strong>
                </span>
              </div>

              {pct >= 90 && (
                <div className="p-3.5 rounded-lg text-sm bg-red-50 text-red-800 border border-red-200">
                  <strong>Alerta crítica:</strong> Expediente próximo a vencer el plazo legal de 15 días hábiles (Ley N° 29571). Escalamiento prioritario a Gerencia.
                </div>
              )}
              {pct >= 70 && pct < 90 && (
                <div className="p-3.5 rounded-lg text-sm bg-amber-50 text-amber-800 border border-amber-200">
                  <strong>Alerta preventiva:</strong> Se ha consumido más del 70% del plazo legal. Priorizar resolución del área asignada.
                </div>
              )}
            </div>

            {/* Hilo de Seguimiento, Notas Internas y Notificación al Cliente (RF-09) */}
            <div className="p-5 rounded-xl border border-cds-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="crm-label flex items-center space-x-1.5">
                  <MessageSquare className="w-4 h-4 text-cds-blue" />
                  <span>Seguimiento y comunicación al cliente ({selectedCaso.notas?.length || 0})</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNotaTipo('nota_interna')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                      notaTipo === 'nota_interna' ? 'bg-cds-dark text-white' : 'bg-cds-surface text-slate-600'
                    }`}
                  >
                    Nota interna
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotaTipo('respuesta_cliente')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center space-x-1 transition ${
                      notaTipo === 'respuesta_cliente' ? 'bg-cds-blue text-white' : 'bg-cds-surface text-slate-600'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Notificar al cliente</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleEnviarNota} className="space-y-3">
                {notaTipo === 'respuesta_cliente' && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 font-medium">Canal de envío (RF-09):</span>
                    <select
                      value={notaCanal}
                      onChange={(e) => setNotaCanal(e.target.value)}
                      className="px-2.5 py-1 rounded-md border border-cds-border bg-white text-cds-dark font-medium focus:border-cds-blue focus:outline-none"
                    >
                      {CANALES_NOTIFICACION.map(cn => <option key={cn} value={cn}>{cn}</option>)}
                    </select>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={notaTexto}
                    onChange={(e) => setNotaTexto(e.target.value)}
                    placeholder={
                      notaTipo === 'respuesta_cliente'
                        ? 'Redacta la respuesta oficial o aviso de resolución para el cliente...'
                        : 'Agrega una nota interna de seguimiento o coordinación con el área...'
                    }
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingNota || !notaTexto.trim()}
                    className="px-4 py-2.5 rounded-lg bg-cds-dark hover:bg-cds-navy text-white text-sm font-semibold disabled:opacity-50 inline-flex items-center justify-center space-x-2 transition"
                  >
                    {savingNota ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-cds-yellow" />}
                    <span>{notaTipo === 'respuesta_cliente' ? 'Enviar aviso' : 'Registrar'}</span>
                  </button>
                </div>
              </form>

              {selectedCaso.notas && selectedCaso.notas.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto pt-2 border-t border-cds-border/70">
                  {selectedCaso.notas.map(n => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-lg text-xs border ${
                        n.tipo === 'respuesta_cliente'
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : n.tipo === 'sistema'
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-cds-sky/40 border-cds-blue/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-cds-dark">
                          {n.tipo === 'respuesta_cliente'
                            ? `Respuesta enviada (${n.canal_notificacion})`
                            : n.tipo === 'sistema'
                              ? 'Evento del sistema'
                              : `Nota interna · ${n.usuario}`}
                        </span>
                        <span className="font-mono text-slate-400">
                          {new Date(n.timestamp).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{n.texto}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Calificación CSAT (RN-08) */}
            <div className="p-5 rounded-xl bg-cds-surface border border-cds-border/70 space-y-4">
              <div className="flex items-center justify-between">
                <span className="crm-label flex items-center space-x-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  <span>Calificación del cliente</span>
                </span>
                <span className="font-mono text-sm font-semibold text-slate-600 tabular-nums">
                  {csatStats.promedio} / 5.0
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCsatScore(star)}
                    className={`px-3 py-2 rounded-lg text-sm font-mono font-semibold border transition ${
                      csatScore === star
                        ? 'bg-cds-dark border-cds-dark text-cds-yellow'
                        : 'bg-white border-cds-border text-slate-600 hover:border-cds-blue'
                    }`}
                  >
                    {star}★
                  </button>
                ))}
                <input
                  type="text"
                  value={csatComment}
                  onChange={(e) => setCsatComment(e.target.value)}
                  placeholder="Comentario opcional..."
                  className="flex-1 min-w-[180px] px-3.5 py-2 text-sm rounded-lg border border-cds-border bg-white focus:outline-none focus:border-cds-blue"
                />
                <button
                  type="button"
                  onClick={handleCsat}
                  disabled={savingCsat}
                  className="px-5 py-2 bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold rounded-lg disabled:opacity-60 inline-flex items-center space-x-2 transition"
                >
                  {savingCsat && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{savingCsat ? 'Guardando...' : 'Guardar'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
