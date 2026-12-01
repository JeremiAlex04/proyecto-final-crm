import React, { useMemo } from 'react';
import { ShieldCheck, Inbox, Star, Server, ArrowUpRight, Ticket, Users, Package } from 'lucide-react';
import { Badge } from '../common/Primitives';

const SEMAFORO_VARIANT = {
  VERDE: 'success',
  AMBAR: 'warning',
  ROJO: 'danger'
};

export default React.memo(function DashboardView({
  kpis,
  casos,
  circuitBreaker,
  onNavigate,
  onOpenCaso
}) {
  const casosPrioritarios = useMemo(() => {
    return [...(casos || [])]
      .sort((a, b) => (b.dias_habiles_transcurridos || 0) - (a.dias_habiles_transcurridos || 0))
      .slice(0, 5);
  }, [casos]);

  const total = Math.max(1, kpis.totalCasos);
  const enPlazoLegal = (casos || []).filter(
    c => (c.dias_habiles_transcurridos || 0) <= (c.plazo_dias_habiles || 15)
  ).length;
  const cumplimientoPct = casos && casos.length > 0
    ? Number(((enPlazoLegal / casos.length) * 100).toFixed(1))
    : 100;
  const pctVerde = Math.round((kpis.verdes / total) * 100);
  const pctAmbar = Math.round((kpis.ambar / total) * 100);
  const pctRojo = Math.round((kpis.rojos / total) * 100);

  return (
    <div className="space-y-7">
      {/* KPIs Ejecutivos con escala amplia */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="crm-panel p-6 border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between">
            <span className="crm-label">Cumplimiento SLA</span>
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold text-cds-dark tabular-nums">{cumplimientoPct}%</div>
          <div className="w-full h-2 bg-slate-100 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${cumplimientoPct}%` }} />
          </div>
        </div>

        <div className="crm-panel p-6 border-t-4 border-t-cds-blue">
          <div className="flex items-center justify-between">
            <span className="crm-label">Reclamos abiertos</span>
            <Inbox className="w-5 h-5 text-cds-blue" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold text-cds-dark tabular-nums">{kpis.totalCasos}</div>
          <div className="flex items-center space-x-4 mt-3.5 text-xs font-mono font-semibold tabular-nums">
            <span className="text-emerald-600">● {kpis.verdes}</span>
            <span className="text-amber-500">● {kpis.ambar}</span>
            <span className="text-red-600">● {kpis.rojos}</span>
          </div>
        </div>

        <div className="crm-panel p-6 border-t-4 border-t-cds-yellow">
          <div className="flex items-center justify-between">
            <span className="crm-label">Satisfacción CSAT</span>
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold text-cds-dark tabular-nums">
            {kpis.csatPromedio}
            <span className="text-base font-sans font-medium text-slate-400 ml-1">/ 5</span>
          </div>
          <div className="text-xs text-slate-500 mt-3 tabular-nums">{kpis.csatTotal} evaluaciones</div>
        </div>

        <div className="crm-panel p-6 border-t-4 border-t-cds-navy">
          <div className="flex items-center justify-between">
            <span className="crm-label">Conexión Core</span>
            <Server className={`w-5 h-5 ${circuitBreaker.active ? 'text-amber-500' : 'text-emerald-600'}`} />
          </div>
          <div className="mt-4">
            <Badge variant={circuitBreaker.active ? 'warning' : 'success'} dot className="text-sm px-3 py-1">
              {circuitBreaker.active ? 'Contingencia' : 'Operativo'}
            </Badge>
          </div>
          <div className="text-xs font-mono text-slate-500 mt-3.5 tabular-nums">
            {circuitBreaker.metricas.total_consultas} consultas
          </div>
        </div>
      </div>

      {/* Tabla de Casos Prioritarios + Distribución SLA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 crm-panel overflow-hidden">
          <div className="px-6 py-4 border-b border-cds-border flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-cds-dark">Reclamos prioritarios</h2>
            <button
              onClick={() => onNavigate('reclamos-sla')}
              className="text-sm font-semibold text-cds-blue hover:text-cds-royal inline-flex items-center space-x-1"
            >
              <span>Ver bandeja</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EEF2F7] text-slate-500 font-semibold text-xs uppercase tracking-[0.06em] border-b border-cds-border">
                <tr>
                  <th className="px-6 py-3.5">Expediente</th>
                  <th className="px-5 py-3.5">Cliente</th>
                  <th className="px-5 py-3.5">Servicio</th>
                  <th className="px-6 py-3.5 text-right">Plazo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {casosPrioritarios.map(c => (
                  <tr
                    key={c.id_caso}
                    onClick={() => onOpenCaso(c)}
                    className="hover:bg-cds-sky/50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-cds-dark tabular-nums">{c.id_caso}</td>
                    <td className="px-5 py-4 text-slate-800 font-medium">{c.cliente_nombre}</td>
                    <td className="px-5 py-4 text-slate-500">{c.servicio_relacionado}</td>
                    <td className="px-6 py-4 text-right">
                      <Badge variant={SEMAFORO_VARIANT[c.semaforo] || 'neutral'} dot className="font-mono tabular-nums">
                        {c.dias_habiles_transcurridos}/15d
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <div className="crm-panel p-6 space-y-5">
            <h2 className="font-display font-semibold text-base text-cds-dark">Distribución de plazos</h2>
            <div className="space-y-4 text-sm">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-600 font-medium">Crítico (≥ 90%)</span>
                  <span className="font-mono font-semibold text-red-600 tabular-nums">{kpis.rojos} ({pctRojo}%)</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 rounded-full transition-all" style={{ width: `${pctRojo}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-600 font-medium">Próximo a vencer</span>
                  <span className="font-mono font-semibold text-amber-600 tabular-nums">{kpis.ambar} ({pctAmbar}%)</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pctAmbar}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-600 font-medium">En tiempo</span>
                  <span className="font-mono font-semibold text-emerald-600 tabular-nums">{kpis.verdes} ({pctVerde}%)</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pctVerde}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="crm-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-sm text-cds-dark">Actividad omnicanal</h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {kpis.totalClientes || 6} clientes · {kpis.casosResueltos || 0} resueltos
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Ventanilla', match: 'Ventanilla' },
                { label: 'Web', match: 'Web' },
                { label: 'Fonobús', match: 'Fonobús' },
                { label: 'BOT AVI', match: 'BOT AVI' }
              ].map(ch => {
                const count = (casos || []).filter(c => (c.canal_origen || '').includes(ch.match)).length;
                return (
                  <div key={ch.label} className="px-3 py-2 rounded-lg bg-cds-surface border border-cds-border/70 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">{ch.label}</span>
                    <span className="font-mono font-bold text-cds-dark tabular-nums">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => onNavigate('padron')}
              className="crm-panel p-4 hover:border-cds-blue hover:bg-cds-sky/30 transition text-left space-y-2"
            >
              <Users className="w-5 h-5 text-cds-blue" />
              <div className="font-display font-semibold text-sm text-cds-dark">Clientes</div>
            </button>
            <button
              onClick={() => onNavigate('simulador-soa')}
              className="crm-panel p-4 hover:border-cds-blue hover:bg-cds-sky/30 transition text-left space-y-2"
            >
              <Ticket className="w-5 h-5 text-cds-navy" />
              <div className="font-display font-semibold text-sm text-cds-dark">Pasajes</div>
            </button>
            <button
              onClick={() => onNavigate('cargo')}
              className="crm-panel p-4 hover:border-cds-blue hover:bg-cds-sky/30 transition text-left space-y-2"
            >
              <Package className="w-5 h-5 text-amber-600" />
              <div className="font-display font-semibold text-sm text-cds-dark">Cargo</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
