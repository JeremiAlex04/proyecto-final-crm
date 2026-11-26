import React, { useState, useMemo } from 'react';
import { Lock, RefreshCw, Search, ClipboardList } from 'lucide-react';
import { Badge, EmptyState, Skeleton } from '../common/Primitives';

export default React.memo(function AuditoriaView({ logs, loading, error, onLoginSupervisor, onRefresh }) {
  const [query, setQuery] = useState('');

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs || [];
    return (logs || []).filter(
      ev =>
        ev.usuario.toLowerCase().includes(q) ||
        ev.accion.toLowerCase().includes(q) ||
        ev.detalle.toLowerCase().includes(q)
    );
  }, [logs, query]);

  return (
    <div className="space-y-6">
      {!error && (
        <div className="crm-panel p-5 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar usuario o acción..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none"
            />
          </div>
          <button
            onClick={onRefresh}
            className="p-2.5 rounded-lg bg-cds-surface hover:bg-cds-sky text-cds-blue border border-cds-border transition"
            title="Actualizar"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="crm-panel overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : error ? (
          <EmptyState
            icon={Lock}
            title="Acceso exclusivo para Supervisores"
            description={error}
            action={
              <button
                onClick={onLoginSupervisor}
                className="px-5 py-2.5 bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold rounded-lg transition"
              >
                Ingresar como Supervisor
              </button>
            }
          />
        ) : filteredLogs.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Sin resultados" description="No se encontraron eventos para esa búsqueda." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EEF2F7] text-slate-500 font-semibold border-b border-cds-border uppercase text-xs tracking-[0.06em]">
                <tr>
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-5 py-3.5">Fecha</th>
                  <th className="px-5 py-3.5">Usuario</th>
                  <th className="px-5 py-3.5">Acción</th>
                  <th className="px-5 py-3.5">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredLogs.map(ev => (
                  <tr key={ev.id} className="hover:bg-cds-surface transition">
                    <td className="px-5 py-4 font-mono font-bold text-slate-400 tabular-nums">{ev.id}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {new Date(ev.timestamp).toLocaleString('es-PE')}
                    </td>
                    <td className="px-5 py-4 font-semibold text-cds-dark">{ev.usuario}</td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          ev.accion.includes('DENEGADO')
                            ? 'danger'
                            : ev.accion.includes('LOGIN')
                            ? 'yellow'
                            : 'success'
                        }
                      >
                        {ev.accion}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">{ev.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
});
