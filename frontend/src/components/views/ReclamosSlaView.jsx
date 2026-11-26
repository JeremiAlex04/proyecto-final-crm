import React, { useState, useMemo } from 'react';
import { FilePlus2, Trash2, ShieldAlert, Star, Search, Inbox, Loader2, Lock } from 'lucide-react';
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

export default React.memo(function ReclamosSlaView({
  casos,
  loadingCasos,
  selectedCaso,
  slaSimulado,
  deleteBlockedAlert,
  csatStats,
  savingCsat,
  onSelectCaso,
  onSimularSla,
  onIntentarEliminar,
  onRegistrarCsat,
  onOpenNewReclamo
}) {
  const [filterSemaforo, setFilterSemaforo] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [csatScore, setCsatScore] = useState(5);
  const [csatComment, setCsatComment] = useState('');

  const casosFiltrados = useMemo(() => {
    return (casos || []).filter(c => {
      const matchSem = filterSemaforo === 'ALL' || c.semaforo === filterSemaforo;
      const q = searchTerm.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.id_caso.toLowerCase().includes(q) ||
        c.cliente_nombre.toLowerCase().includes(q) ||
        c.documento_cliente.includes(q);
      return matchSem && matchQuery;
    });
  }, [casos, filterSemaforo, searchTerm]);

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

  return (
    <div className="space-y-6">
      {/* Barra de filtros */}
      <div className="crm-panel p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilterSemaforo(f.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                filterSemaforo === f.id
                  ? 'bg-cds-dark text-white'
                  : 'text-slate-600 hover:bg-cds-surface hover:text-cds-dark'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar caso o DNI..."
              className="pl-10 pr-3.5 py-2 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-52"
            />
          </div>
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
        <div className="crm-panel p-3 space-y-2 max-h-[680px] overflow-y-auto">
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
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{c.id_caso}</span>
                    <Badge variant={SEMAFORO_VARIANT[c.semaforo] || 'neutral'} className="font-mono tabular-nums">
                      {c.dias_habiles_transcurridos}/15d
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-slate-800 mt-1.5">{c.cliente_nombre}</div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{c.servicio_relacionado}</div>
                </button>
              );
            })
          )}
        </div>

        {/* Detalle del expediente */}
        {selectedCaso && (
          <div className="lg:col-span-2 crm-panel p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cds-border pb-5">
              <div>
                <h4 className="font-display font-bold text-cds-dark text-xl tabular-nums">{selectedCaso.id_caso}</h4>
                <p className="text-sm text-slate-500 mt-1">{selectedCaso.cliente_nombre} · {selectedCaso.canal_origen}</p>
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

            <div className="p-5 rounded-xl bg-cds-surface border border-cds-border/70 text-sm text-slate-700 leading-relaxed space-y-3">
              <p>"{selectedCaso.detalle_original}"</p>
              <div className="flex justify-between text-xs text-slate-500 pt-3 border-t border-cds-border/70">
                <span>Área: <strong className="text-slate-800">{selectedCaso.area_asignada}</strong></span>
                <span>Ref.: <strong className="font-mono text-slate-800 tabular-nums">{selectedCaso.referencia_doc}</strong></span>
              </div>
            </div>

            {/* Plazo Legal (Solo lectura — Calculado automáticamente por Ley N° 29571) */}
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
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500">
                <span>
                  Registro:{' '}
                  <strong className="font-mono text-slate-700 tabular-nums">
                    {selectedCaso.fecha_registro
                      ? new Date(selectedCaso.fecha_registro).toLocaleDateString('es-PE')
                      : 'Hoy'}
                  </strong>
                </span>
                <span>
                  Restan:{' '}
                  <strong className="font-mono text-cds-dark tabular-nums">
                    {diasRestantes} días hábiles
                  </strong>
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

            {/* Calificación CSAT */}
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
