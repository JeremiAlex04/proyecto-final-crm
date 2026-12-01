import React, { useState, useMemo } from 'react';
import {
  Clock, CheckCircle, XCircle, Code2, RefreshCw, Search, ArrowRight,
  Calendar, User, Send, FilePlus2, Armchair
} from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const BOLETOS_LIST = [
  { id: 'BOL-2026-001', ruta: 'LIM → AQP' },
  { id: 'BOL-2026-002', ruta: 'LIM → CUZ' },
  { id: 'BOL-2026-003', ruta: 'AQP → PUN' },
  { id: 'BOL-2026-004', ruta: 'LIM → TRU' },
  { id: 'BOL-2026-005', ruta: 'CUZ → LIM' },
  { id: 'BOL-2026-006', ruta: 'LIM → CIX' },
  { id: 'BOL-2026-007', ruta: 'PIU → LIM' }
];

const MOTIVOS_REPROG = [
  'Cambio de itinerario personal',
  'Motivo laboral / corporativo',
  'Emergencia médica / salud',
  'Conexión con otro viaje'
];

// Mapa simplificado de asientos tipo bus interprovincial Cruz del Sur (filas ventana/pasillo)
const BUS_SEATS = [
  { code: '04A', occupied: true }, { code: '04B', occupied: false },
  { code: '08A', occupied: false }, { code: '08B', occupied: true },
  { code: '12A', occupied: false }, { code: '12B', occupied: false },
  { code: '16A', occupied: true }, { code: '16B', occupied: false },
  { code: '18A', occupied: false }, { code: '18B', occupied: false },
  { code: '22A', occupied: false }, { code: '22B', occupied: true }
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

function defaultRescheduleDate() {
  const d = new Date(Date.now() + 72 * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T20:30`;
}

export default React.memo(function ReprogramacionSoaView({
  selectedBoleto,
  boletoInfo,
  loadingBoleto,
  processingReprog,
  reprogResult,
  onSelectBoleto,
  onReprogramar,
  onOpenXml,
  onVerCliente,
  onCrearReclamoBoleto,
  onReenviarConstancia
}) {
  const [nuevoAsiento, setNuevoAsiento] = useState('18A');
  const [nuevaFecha, setNuevaFecha] = useState(defaultRescheduleDate);
  const [motivo, setMotivo] = useState(MOTIVOS_REPROG[0]);
  const [customBoleto, setCustomBoleto] = useState('');

  const fechaFormateada = useMemo(() => {
    if (!boletoInfo?.fecha_hora_salida) return 'No definida';
    return new Date(boletoInfo.fecha_hora_salida).toLocaleString('es-PE', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }, [boletoInfo?.fecha_hora_salida]);

  const handleSearchBoleto = (e) => {
    e.preventDefault();
    if (customBoleto.trim()) {
      onSelectBoleto(customBoleto.trim().toUpperCase());
      setCustomBoleto('');
    }
  };

  const handleConfirmar = () => {
    const isoDate = nuevaFecha ? new Date(nuevaFecha).toISOString() : undefined;
    onReprogramar({ nuevoAsiento, nuevaFechaSalida: isoDate, motivo });
  };

  const abrirXml = () => {
    const isoDate = nuevaFecha ? new Date(nuevaFecha).toISOString() : new Date(Date.now() + 72 * 3600 * 1000).toISOString();
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ReprogramarBoletoRequest>\n      <tns:nro_boleto>${selectedBoleto}</tns:nro_boleto>\n      <tns:nueva_fecha_salida>${isoDate}</tns:nueva_fecha_salida>\n      <tns:nuevo_asiento>${nuevoAsiento}</tns:nuevo_asiento>\n      <tns:motivo>${motivo}</tns:motivo>\n    </tns:ReprogramarBoletoRequest>\n  </soap:Body>\n</soap:Envelope>`;
    onOpenXml(xml);
  };

  return (
    <div className="space-y-6">
      {/* Selector de 7 boletos + Buscador */}
      <div className="crm-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {BOLETOS_LIST.map(b => {
            const active = selectedBoleto === b.id;
            return (
              <button
                key={b.id}
                onClick={() => onSelectBoleto(b.id)}
                className={`px-3.5 py-2 rounded-lg text-xs border transition text-left ${
                  active
                    ? 'bg-cds-dark text-white border-cds-dark'
                    : 'bg-cds-surface text-slate-700 border-cds-border hover:border-cds-blue'
                }`}
              >
                <div className="font-mono font-semibold tabular-nums">{b.id}</div>
                <div className={`text-[11px] font-display font-semibold tracking-wider mt-0.5 ${active ? 'text-cds-yellow' : 'text-slate-400'}`}>
                  {b.ruta}
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchBoleto} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customBoleto}
              onChange={(e) => setCustomBoleto(e.target.value)}
              placeholder="Código BOL-..."
              className="pl-10 pr-3.5 py-2 text-sm font-mono rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-40"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-cds-surface hover:bg-cds-sky text-cds-blue text-sm font-semibold border border-cds-border transition"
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
            <Skeleton className="h-28 w-full" />
          </div>
        </div>
      ) : boletoInfo && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tarjeta Boarding Pass + Acciones CRM del Pasajero */}
          <div className="lg:col-span-2 crm-panel overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-cds-dark text-white px-7 py-6 flex flex-wrap items-center justify-between gap-5 border-b-2 border-cds-yellow">
                <div className="flex items-center space-x-6">
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-white">
                      {cityCode(boletoInfo.origen)}
                    </div>
                    <div className="text-xs text-blue-200/85 max-w-[190px] truncate mt-1">{boletoInfo.origen}</div>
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
                    <div className="text-xs text-blue-200/85 max-w-[190px] truncate mt-1">{boletoInfo.destino}</div>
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
                    <div className="font-mono text-xs text-slate-500 mt-0.5 tabular-nums">DNI {boletoInfo.dni_pasajero}</div>
                  </div>
                  <div>
                    <div className="crm-label">Fecha de embarque</div>
                    <div className="font-semibold text-cds-dark mt-1.5 text-sm inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cds-blue flex-shrink-0" />
                      <span>{fechaFormateada}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{boletoInfo.servicio}</div>
                  </div>
                  <div>
                    <div className="crm-label">Anticipación (RN-02)</div>
                    <div className="mt-1.5">
                      <Badge variant={boletoInfo.elegible_reprogramacion ? 'success' : 'danger'} dot className="font-mono text-sm">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{boletoInfo.horas_para_salida}h</span>
                      </Badge>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {boletoInfo.elegible_reprogramacion ? 'Elegible (≥ 24 h)' : 'Fuera de plazo (< 24 h)'}
                    </div>
                  </div>
                  <div className="bg-cds-yellow-soft border border-cds-yellow/50 rounded-xl px-4 py-2.5 text-center">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-900">Asiento</div>
                    <div className="font-display text-2xl font-bold text-cds-dark tabular-nums leading-tight mt-0.5">
                      {boletoInfo.asiento}
                    </div>
                  </div>
                </div>

                {/* Acciones reales de atención posventa CRM sobre el boleto */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onVerCliente && onVerCliente(boletoInfo.dni_pasajero)}
                    className="px-3.5 py-2 rounded-lg bg-cds-surface hover:bg-cds-sky text-cds-dark border border-cds-border text-xs font-semibold inline-flex items-center space-x-1.5 transition"
                  >
                    <User className="w-3.5 h-3.5 text-cds-blue" />
                    <span>Ver ficha 360°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onReenviarConstancia && onReenviarConstancia(boletoInfo)}
                    className="px-3.5 py-2 rounded-lg bg-cds-surface hover:bg-cds-sky text-cds-dark border border-cds-border text-xs font-semibold inline-flex items-center space-x-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Reenviar e-ticket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCrearReclamoBoleto && onCrearReclamoBoleto(boletoInfo)}
                    className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold inline-flex items-center space-x-1.5 transition"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>Reportar incidencia / reclamo</span>
                  </button>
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
          </div>

          {/* Panel Real de Reprogramación: Fecha/Hora + Mapa de Asientos + Motivo + XML SOAP */}
          <div className="crm-panel p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h4 className="font-display font-semibold text-base text-cds-dark">Reprogramar viaje</h4>

              <div>
                <label className="crm-label block mb-1.5">Nueva fecha y hora de salida</label>
                <input
                  type="datetime-local"
                  value={nuevaFecha}
                  onChange={(e) => setNuevaFecha(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-cds-border bg-cds-surface focus:bg-white text-cds-dark font-mono text-xs focus:border-cds-blue focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="crm-label inline-flex items-center gap-1">
                    <Armchair className="w-3.5 h-3.5 text-cds-blue" />
                    <span>Selección de asiento</span>
                  </label>
                  <span className="font-mono text-xs font-bold text-cds-blue">Elegido: {nuevoAsiento}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 p-2.5 rounded-lg bg-cds-surface border border-cds-border">
                  {BUS_SEATS.map(seat => {
                    const isCurrent = boletoInfo.asiento === seat.code;
                    const isSelected = nuevoAsiento === seat.code;
                    const disabled = seat.occupied && !isCurrent;
                    return (
                      <button
                        key={seat.code}
                        type="button"
                        disabled={disabled}
                        onClick={() => setNuevoAsiento(seat.code)}
                        title={disabled ? 'Ocupado' : isCurrent ? 'Asiento actual' : `Seleccionar ${seat.code}`}
                        className={`py-1.5 rounded text-xs font-mono font-semibold border transition ${
                          isSelected
                            ? 'bg-cds-dark text-cds-yellow border-cds-dark'
                            : disabled
                              ? 'bg-slate-200 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                              : isCurrent
                                ? 'bg-cds-yellow-soft text-amber-900 border-cds-yellow'
                                : 'bg-white text-slate-700 border-cds-border hover:border-cds-blue'
                        }`}
                      >
                        {seat.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="crm-label block mb-1.5">Motivo del cambio</label>
                <select
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-cds-border bg-cds-surface focus:bg-white text-sm text-cds-dark focus:border-cds-blue focus:outline-none"
                >
                  {MOTIVOS_REPROG.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              <button
                onClick={handleConfirmar}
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
