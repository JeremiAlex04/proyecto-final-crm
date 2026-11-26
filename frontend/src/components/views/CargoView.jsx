import React, { useState } from 'react';
import { Package, Code2, Search, ArrowRight, CheckCircle2, Truck, MapPin, Building2 } from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const GUIAS_LIST = [
  { id: 'GUIA-2026-8801', ruta: 'LIM → AQP' },
  { id: 'GUIA-2026-8802', ruta: 'AQP → CUZ' },
  { id: 'GUIA-2026-8803', ruta: 'LIM → TRU' },
  { id: 'GUIA-2026-8804', ruta: 'CUZ → LIM' },
  { id: 'GUIA-2026-8805', ruta: 'CIX → PIU' }
];

const STEPS = [
  { key: 'RECEPCIONADO', label: 'Recepción' },
  { key: 'EN_TRANSITO', label: 'En tránsito' },
  { key: 'EN_ALMACEN_DESTINO', label: 'Almacén destino' },
  { key: 'EN_REPARTO', label: 'En reparto' },
  { key: 'ENTREGADO', label: 'Entregado' }
];

function cityCode(name = '') {
  const upper = name.toUpperCase();
  if (upper.includes('LIMA')) return 'LIM';
  if (upper.includes('AREQUIPA')) return 'AQP';
  if (upper.includes('CUSCO')) return 'CUZ';
  if (upper.includes('TRUJILLO')) return 'TRU';
  if (upper.includes('CHICLAYO')) return 'CIX';
  if (upper.includes('PIURA')) return 'PIU';
  return upper.slice(0, 3) || '---';
}

function getStepIndex(estado = '') {
  const idx = STEPS.findIndex(s => s.key === estado);
  return idx === -1 ? 1 : idx;
}

function getEstadoVariant(estado = '') {
  if (estado === 'ENTREGADO') return 'success';
  if (estado === 'EN_REPARTO' || estado === 'EN_ALMACEN_DESTINO') return 'yellow';
  return 'blue';
}

export default React.memo(function CargoView({
  selectedGuia,
  guiaInfo,
  loadingGuia,
  onSelectGuia,
  onOpenXml
}) {
  const [customGuia, setCustomGuia] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (customGuia.trim()) {
      onSelectGuia(customGuia.trim().toUpperCase());
      setCustomGuia('');
    }
  };

  const abrirXml = () => {
    const code = guiaInfo?.nro_guia || selectedGuia;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ConsultarGuiaCargoRequest>\n      <tns:nro_guia>${code}</tns:nro_guia>\n    </tns:ConsultarGuiaCargoRequest>\n  </soap:Body>\n</soap:Envelope>`;
    onOpenXml(xml);
  };

  const currentStep = getStepIndex(guiaInfo?.estado_envio);

  return (
    <div className="space-y-6">
      {/* Selector + Buscador de Guía */}
      <div className="crm-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2.5">
          {GUIAS_LIST.map(g => {
            const active = selectedGuia === g.id;
            return (
              <button
                key={g.id}
                onClick={() => onSelectGuia(g.id)}
                className={`px-4 py-2.5 rounded-lg text-sm border transition text-left ${
                  active
                    ? 'bg-cds-dark text-white border-cds-dark'
                    : 'bg-cds-surface text-slate-700 border-cds-border hover:border-cds-blue'
                }`}
              >
                <div className="font-mono font-semibold tabular-nums">{g.id}</div>
                <div className={`text-xs font-display font-semibold tracking-wider mt-0.5 ${active ? 'text-cds-yellow' : 'text-slate-400'}`}>
                  {g.ruta}
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customGuia}
              onChange={(e) => setCustomGuia(e.target.value)}
              placeholder="Código GUIA-..."
              className="pl-10 pr-3.5 py-2.5 text-sm font-mono rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-48"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold transition"
          >
            Rastrear
          </button>
        </form>
      </div>

      {loadingGuia ? (
        <div className="crm-panel p-7 space-y-5">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-14 w-full" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        </div>
      ) : guiaInfo && (
        <div className="crm-panel overflow-hidden">
          {/* Cabecera logística estilo Guía de Remisión Cruz del Sur Cargo */}
          <div className="bg-cds-dark text-white px-7 py-6 flex flex-wrap items-center justify-between gap-5 border-b-2 border-cds-yellow">
            <div className="flex items-center space-x-6">
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-white">
                  {cityCode(guiaInfo.origen)}
                </div>
                <div className="text-xs text-blue-200/85 max-w-[200px] truncate mt-1">{guiaInfo.origen}</div>
              </div>
              <div className="flex items-center space-x-2 text-cds-yellow">
                <span className="w-10 border-t-2 border-dashed border-cds-yellow/60" />
                <Truck className="w-5 h-5" />
                <ArrowRight className="w-4 h-4" />
                <span className="w-10 border-t-2 border-dashed border-cds-yellow/60" />
              </div>
              <div>
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-white">
                  {cityCode(guiaInfo.destino)}
                </div>
                <div className="text-xs text-blue-200/85 max-w-[200px] truncate mt-1">{guiaInfo.destino}</div>
              </div>
            </div>

            <div className="text-right space-y-1.5">
              <div className="font-mono text-sm text-cds-yellow font-semibold tabular-nums">{guiaInfo.nro_guia}</div>
              <div className="flex items-center justify-end space-x-2">
                <Badge variant={getEstadoVariant(guiaInfo.estado_envio)} dot>
                  {guiaInfo.estado_envio}
                </Badge>
                {guiaInfo.servido_desde_cache_r01 && (
                  <Badge variant="warning">Caché</Badge>
                )}
              </div>
            </div>
          </div>

          <div className="p-7 space-y-7">
            {/* Línea de trazabilidad logística */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pb-6 border-b border-dashed border-cds-border">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStep;
                const isCurrent = idx === currentStep;
                return (
                  <div
                    key={step.key}
                    className={`p-3 rounded-xl border text-center transition ${
                      isCurrent
                        ? 'bg-cds-sky border-cds-blue'
                        : done
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-cds-surface border-cds-border opacity-60'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-5 h-5 mx-auto mb-1.5 ${
                        isCurrent ? 'text-cds-blue' : done ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <div className={`text-xs font-semibold ${isCurrent ? 'text-cds-dark' : 'text-slate-600'}`}>
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Datos de Remitente, Consignatario y Carga */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl bg-cds-surface border border-cds-border/80 space-y-2">
                <div className="crm-label flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cds-blue" />
                  <span>Remitente</span>
                </div>
                <div className="font-semibold text-cds-dark text-sm">{guiaInfo.remitente_nombre}</div>
                <div className="font-mono text-xs text-slate-500 tabular-nums">DNI {guiaInfo.remitente_dni}</div>
              </div>

              <div className="p-5 rounded-xl bg-cds-surface border border-cds-border/80 space-y-2">
                <div className="crm-label flex items-center space-x-1.5">
                  <Building2 className="w-3.5 h-3.5 text-cds-blue" />
                  <span>Consignatario</span>
                </div>
                <div className="font-semibold text-cds-dark text-sm">{guiaInfo.consignatario_nombre}</div>
                <div className="text-xs text-slate-500">Destino: {guiaInfo.destino}</div>
              </div>

              <div className="p-5 rounded-xl bg-cds-yellow-soft border border-cds-yellow/60 space-y-2">
                <div className="crm-label flex items-center space-x-1.5 text-amber-900">
                  <Package className="w-3.5 h-3.5 text-amber-700" />
                  <span>Detalle de carga</span>
                </div>
                <div className="font-semibold text-cds-dark text-sm">{guiaInfo.descripcion_carga}</div>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="font-mono font-bold text-cds-dark tabular-nums">Peso: {guiaInfo.peso_kg} kg</span>
                  <span className="font-mono text-slate-600 tabular-nums">
                    {guiaInfo.fecha_emision ? new Date(guiaInfo.fecha_emision).toLocaleDateString('es-PE') : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={abrirXml}
                className="px-4 py-2 rounded-lg border border-cds-border text-slate-600 hover:text-cds-blue hover:border-cds-blue/40 hover:bg-cds-sky/40 font-mono text-xs flex items-center space-x-2 transition"
              >
                <Code2 className="w-4 h-4" />
                <span>Inspeccionar XML</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
