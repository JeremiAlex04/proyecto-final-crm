import React, { useState } from 'react';
import { Clock, CheckCircle, XCircle, Code2, RefreshCw, Search, ArrowRight } from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const BOLETOS_LIST = [
  { id: 'BOL-2026-001', ruta: 'LIM → AQP' },
  { id: 'BOL-2026-002', ruta: 'LIM → CUZ' },
  { id: 'BOL-2026-003', ruta: 'AQP → PUN' },
  { id: 'BOL-2026-004', ruta: 'LIM → TRU' },
  { id: 'BOL-2026-005', ruta: 'CUZ → LIM' }
];

function cityCode(name = '') {
  const upper = name.toUpperCase();
  if (upper.includes('LIMA')) return 'LIM';
  if (upper.includes('AREQUIPA')) return 'AQP';
  if (upper.includes('CUSCO')) return 'CUZ';
  if (upper.includes('PUNO')) return 'PUN';
  if (upper.includes('TRUJILLO')) return 'TRU';
  if (upper.includes('CHICLAYO')) return 'CIX';
  if (upper.includes('PIURA')) return 'PIU';
  return upper.slice(0, 3) || '---';
}

export default React.memo(function ReprogramacionSoaView({
  selectedBoleto,
  boletoInfo,
  loadingBoleto,
  processingReprog,
  reprogResult,
  onSelectBoleto,
  onReprogramar,
  onOpenXml
}) {
  const [nuevoAsiento, setNuevoAsiento] = useState('18A');
  const [customBoleto, setCustomBoleto] = useState('');

  const handleSearchBoleto = (e) => {
    e.preventDefault();
    if (customBoleto.trim()) {
      onSelectBoleto(customBoleto.trim().toUpperCase());
      setCustomBoleto('');
    }
  };

  const abrirXml = () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ReprogramarBoletoRequest>\n      <tns:nro_boleto>${selectedBoleto}</tns:nro_boleto>\n      <tns:nuevo_asiento>${nuevoAsiento}</tns:nuevo_asiento>\n      <tns:motivo>Solicitud de reprogramación</tns:motivo>\n    </tns:ReprogramarBoletoRequest>\n  </soap:Body>\n</soap:Envelope>`;
    onOpenXml(xml);
  };

  return (
    <div className="space-y-6">
      {/* Selector + Buscador */}
      <div className="crm-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2.5">
          {BOLETOS_LIST.map(b => {
            const active = selectedBoleto === b.id;
            return (
              <button
                key={b.id}
                onClick={() => onSelectBoleto(b.id)}
                className={`px-4 py-2.5 rounded-lg text-sm border transition text-left ${
                  active
                    ? 'bg-cds-dark text-white border-cds-dark'
                    : 'bg-cds-surface text-slate-700 border-cds-border hover:border-cds-blue'
                }`}
              >
                <div className="font-mono font-semibold tabular-nums">{b.id}</div>
                <div className={`text-xs font-display font-semibold tracking-wider mt-0.5 ${active ? 'text-cds-yellow' : 'text-slate-400'}`}>
                  {b.ruta}
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchBoleto} className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customBoleto}
              onChange={(e) => setCustomBoleto(e.target.value)}
              placeholder="Código BOL-..."
              className="pl-10 pr-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-44"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-cds-surface hover:bg-cds-sky text-cds-blue text-sm font-semibold border border-cds-border transition"
          >
            Buscar
          </button>
        </form>
      </div>

      {loadingBoleto ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 crm-panel p-7 space-y-5">
            <Skeleton className="h-16 w-full" />
            <div className="grid grid-cols-4 gap-4">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          </div>
          <div className="crm-panel p-6 space-y-4">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      ) : boletoInfo && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tarjeta estilo Boarding Pass Cruz del Sur */}
          <div className="lg:col-span-2 crm-panel overflow-hidden">
            <div className="bg-cds-dark text-white px-7 py-6 flex flex-wrap items-center justify-between gap-5 border-b-2 border-cds-yellow">
              <div className="flex items-center space-x-6">
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-white">
                    {cityCode(boletoInfo.origen)}
                  </div>
                  <div className="text-xs text-blue-200/85 max-w-[180px] truncate mt-1">{boletoInfo.origen}</div>
                </div>
                <div className="flex items-center space-x-2 text-cds-yellow">
                  <span className="w-10 border-t-2 border-dashed border-cds-yellow/60" />
                  <ArrowRight className="w-5 h-5" />
                  <span className="w-10 border-t-2 border-dashed border-cds-yellow/60" />
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-white">
                    {cityCode(boletoInfo.destino)}
                  </div>
                  <div className="text-xs text-blue-200/85 max-w-[180px] truncate mt-1">{boletoInfo.destino}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-sm text-cds-yellow font-semibold">{boletoInfo.nro_boleto}</div>
                <div className="mt-2 flex items-center justify-end space-x-2">
                  <span className="px-2.5 py-1 rounded bg-white/10 text-xs font-semibold text-white">
                    {boletoInfo.estado_boleto}
                  </span>
                  {boletoInfo.servido_desde_cache_r01 && (
                    <span className="px-2.5 py-1 rounded bg-amber-400/20 text-xs font-semibold text-amber-200">
                      Caché
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-7 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pb-6 border-b border-dashed border-cds-border">
                <div>
                  <div className="crm-label">Pasajero</div>
                  <div className="font-semibold text-cds-dark mt-1.5 text-sm">{boletoInfo.nombre_pasajero}</div>
                </div>
                <div>
                  <div className="crm-label">Servicio</div>
                  <div className="font-semibold text-cds-dark mt-1.5 text-sm">{boletoInfo.servicio}</div>
                </div>
                <div>
                  <div className="crm-label">Salida en</div>
                  <div className="mt-1.5">
                    <Badge variant={boletoInfo.elegible_reprogramacion ? 'success' : 'danger'} dot className="font-mono text-sm">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{boletoInfo.horas_para_salida}h</span>
                    </Badge>
                  </div>
                </div>
                <div className="bg-cds-yellow-soft border border-cds-yellow/50 rounded-xl px-4 py-2.5 text-center">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">Asiento</div>
                  <div className="font-display text-2xl font-bold text-cds-dark tabular-nums leading-tight mt-0.5">
                    {boletoInfo.asiento}
                  </div>
                </div>
              </div>

              {reprogResult && (
                <div className={`p-4 rounded-xl border text-sm flex items-start space-x-3 ${
                  reprogResult.resultado === 'REPROGRAMACION_APROBADA'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}>
                  {reprogResult.resultado === 'REPROGRAMACION_APROBADA'
                    ? <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    : <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                  <span>{reprogResult.mensaje}</span>
                </div>
              )}
            </div>
          </div>

          {/* Panel de Reprogramación */}
          <div className="crm-panel p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <h4 className="font-display font-semibold text-base text-cds-dark">Reprogramar viaje</h4>
              <div>
                <label className="crm-label block mb-2">Nuevo asiento</label>
                <input
                  type="text"
                  value={nuevoAsiento}
                  onChange={(e) => setNuevoAsiento(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-cds-border bg-cds-surface focus:bg-white text-cds-dark font-mono text-base font-semibold focus:ring-2 focus:ring-cds-blue/20 focus:border-cds-blue focus:outline-none"
                />
              </div>
              <button
                onClick={() => onReprogramar(nuevoAsiento)}
                disabled={loadingBoleto || processingReprog}
                className="w-full py-3 rounded-lg bg-cds-blue hover:bg-cds-royal text-white font-semibold text-sm flex items-center justify-center space-x-2 disabled:opacity-60 transition"
              >
                <RefreshCw className={`w-4 h-4 text-cds-yellow ${processingReprog ? 'animate-spin' : ''}`} />
                <span>{processingReprog ? 'Procesando cambio...' : 'Confirmar cambio'}</span>
              </button>
            </div>

            <button
              onClick={abrirXml}
              className="w-full py-2.5 rounded-lg border border-cds-border text-slate-600 hover:text-cds-blue hover:border-cds-blue/40 hover:bg-cds-sky/40 font-mono text-xs flex items-center justify-center space-x-2 transition"
            >
              <Code2 className="w-4 h-4" />
              <span>Inspeccionar XML</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
