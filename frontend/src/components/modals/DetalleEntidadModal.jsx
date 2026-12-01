import React, { useEffect } from 'react';
import {
  X, Ticket, Package, Inbox, User, Clock, Calendar, ArrowRight,
  Truck, CheckCircle2, MapPin, Building2, Lock, ShieldCheck, ShieldOff,
  Code2, Mail, Phone, AlertCircle
} from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const CARGO_STEPS = [
  { key: 'RECEPCIONADO', label: 'Recepción' },
  { key: 'EN_TRANSITO', label: 'En tránsito' },
  { key: 'EN_ALMACEN_DESTINO', label: 'Almacén destino' },
  { key: 'EN_REPARTO', label: 'En reparto' },
  { key: 'ENTREGADO', label: 'Entregado' }
];

const SEMAFORO_VARIANT = { VERDE: 'success', AMBAR: 'warning', ROJO: 'danger' };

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

const HEADER_META = {
  boleto: { icon: Ticket, title: 'Detalle de Pasaje (Core SOAP)' },
  guia: { icon: Package, title: 'Rastreo de Encomienda Cargo (Core SOAP)' },
  caso: { icon: Inbox, title: 'Detalle del Expediente / Reclamo' },
  cliente: { icon: User, title: 'Ficha Única 360° del Cliente' }
};

export default function DetalleEntidadModal({
  open,
  type,
  loading,
  error,
  data,
  onClose,
  onOpenXml
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const meta = HEADER_META[type] || HEADER_META.caso;
  const HeaderIcon = meta.icon;

  const abrirXmlBoleto = () => {
    if (!data) return;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ConsultarBoletoRequest>\n      <tns:nro_boleto>${data.nro_boleto}</tns:nro_boleto>\n    </tns:ConsultarBoletoRequest>\n  </soap:Body>\n</soap:Envelope>`;
    onOpenXml(xml);
  };

  const abrirXmlGuia = () => {
    if (!data) return;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ConsultarGuiaCargoRequest>\n      <tns:nro_guia>${data.nro_guia}</tns:nro_guia>\n    </tns:ConsultarGuiaCargoRequest>\n  </soap:Body>\n</soap:Envelope>`;
    onOpenXml(xml);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-cds-dark/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl border border-cds-border max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera corporativa Cruz del Sur */}
        <div className="bg-cds-dark px-6 py-4 flex items-center justify-between border-b-2 border-cds-yellow flex-shrink-0">
          <div className="flex items-center space-x-2.5 text-white">
            <HeaderIcon className="w-5 h-5 text-cds-yellow" />
            <h4 className="font-display font-bold text-base">{meta.title}</h4>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="text-slate-300 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="p-6 overflow-y-auto space-y-5">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
              <Skeleton className="h-24 w-full" />
            </div>
          ) : error ? (
            <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : !data ? null : (
            <>
              {/* 1. VISTA MODAL DE BOLETO */}
              {type === 'boleto' && (
                <div className="space-y-5">
                  <div className="rounded-xl bg-cds-dark text-white p-5 flex flex-wrap items-center justify-between gap-4 border-b-2 border-cds-yellow">
                    <div className="flex items-center space-x-4">
                      <div>
                        <div className="font-display text-2xl font-bold tracking-wider">{cityCode(data.origen)}</div>
                        <div className="text-xs text-blue-200/85 max-w-[160px] truncate">{data.origen}</div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-cds-yellow" />
                      <div>
                        <div className="font-display text-2xl font-bold tracking-wider">{cityCode(data.destino)}</div>
                        <div className="text-xs text-blue-200/85 max-w-[160px] truncate">{data.destino}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-sm font-bold text-cds-yellow">{data.nro_boleto}</div>
                      <div className="mt-1.5 flex items-center justify-end gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-white/15 text-xs font-semibold">{data.estado_boleto}</span>
                        {data.servido_desde_cache_r01 && (
                          <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 text-xs font-semibold">Caché R-01</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-3.5 rounded-xl bg-cds-surface border border-cds-border">
                      <div className="crm-label">Pasajero</div>
                      <div className="font-semibold text-cds-dark text-sm mt-1">{data.nombre_pasajero}</div>
                      <div className="font-mono text-xs text-slate-500 mt-0.5">DNI {data.dni_pasajero}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-cds-surface border border-cds-border">
                      <div className="crm-label">Embarque</div>
                      <div className="font-semibold text-cds-dark text-xs mt-1 inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cds-blue" />
                        <span>
                          {data.fecha_hora_salida
                            ? new Date(data.fecha_hora_salida).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
                            : 'N/A'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{data.servicio}</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-cds-surface border border-cds-border">
                      <div className="crm-label">Regla RN-02</div>
                      <div className="mt-1.5">
                        <Badge variant={data.elegible_reprogramacion ? 'success' : 'danger'} dot className="font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{data.horas_para_salida}h</span>
                        </Badge>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-cds-yellow-soft border border-cds-yellow/60 text-center">
                      <div className="text-[11px] font-semibold uppercase text-amber-900">Asiento</div>
                      <div className="font-display text-2xl font-bold text-cds-dark mt-0.5">{data.asiento}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. VISTA MODAL DE GUÍA CARGO */}
              {type === 'guia' && (() => {
                const stepIdx = Math.max(0, CARGO_STEPS.findIndex(s => s.key === data.estado_envio));
                return (
                  <div className="space-y-5">
                    <div className="rounded-xl bg-cds-dark text-white p-5 flex flex-wrap items-center justify-between gap-4 border-b-2 border-cds-yellow">
                      <div className="flex items-center space-x-4">
                        <div>
                          <div className="font-display text-2xl font-bold">{cityCode(data.origen)}</div>
                          <div className="text-xs text-blue-200/85 max-w-[165px] truncate">{data.origen}</div>
                        </div>
                        <Truck className="w-5 h-5 text-cds-yellow" />
                        <div>
                          <div className="font-display text-2xl font-bold">{cityCode(data.destino)}</div>
                          <div className="text-xs text-blue-200/85 max-w-[165px] truncate">{data.destino}</div>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-mono text-sm font-bold text-cds-yellow">{data.nro_guia}</div>
                        <div className="flex justify-end gap-1.5">
                          <Badge variant={data.estado_envio === 'ENTREGADO' ? 'success' : 'blue'} dot>{data.estado_envio}</Badge>
                          {data.servido_desde_cache_r01 && <Badge variant="warning">Caché</Badge>}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {CARGO_STEPS.map((st, i) => (
                        <div
                          key={st.key}
                          className={`p-2 rounded-lg border text-center ${
                            i === stepIdx
                              ? 'bg-cds-sky border-cds-blue'
                              : i < stepIdx
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-cds-surface border-cds-border opacity-55'
                          }`}
                        >
                          <CheckCircle2 className={`w-4 h-4 mx-auto mb-1 ${i <= stepIdx ? 'text-cds-blue' : 'text-slate-400'}`} />
                          <div className="text-[10px] font-semibold text-slate-700 leading-tight">{st.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="p-4 rounded-xl bg-cds-surface border border-cds-border">
                        <div className="crm-label flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-cds-blue" />Remitente</div>
                        <div className="font-semibold text-sm text-cds-dark mt-1">{data.remitente_nombre}</div>
                        <div className="font-mono text-xs text-slate-500">DNI {data.remitente_dni}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-cds-surface border border-cds-border">
                        <div className="crm-label flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-cds-blue" />Consignatario</div>
                        <div className="font-semibold text-sm text-cds-dark mt-1">{data.consignatario_nombre}</div>
                      </div>
                      <div className="p-4 rounded-xl bg-cds-yellow-soft border border-cds-yellow/60">
                        <div className="crm-label text-amber-900">Carga</div>
                        <div className="font-semibold text-xs text-cds-dark mt-1">{data.descripcion_carga}</div>
                        <div className="font-mono font-bold text-xs text-cds-dark mt-1.5">Peso: {data.peso_kg} kg</div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 3. VISTA MODAL DE CASO / RECLAMO */}
              {type === 'caso' && (() => {
                const total = data.plazo_dias_habiles || 15;
                const dias = data.dias_habiles_transcurridos ?? 0;
                const pct = Math.min(100, (dias / total) * 100);
                const bar = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-emerald-500';
                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cds-border">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-lg text-cds-dark font-mono">{data.id_caso}</span>
                          <Badge variant="blue">{data.estado}</Badge>
                          <Badge variant={SEMAFORO_VARIANT[data.semaforo] || 'neutral'} dot>{dias}/{total}d</Badge>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {data.cliente_nombre} (DNI {data.documento_cliente}) · {data.canal_origen}
                        </p>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        <div>Área: <strong className="text-cds-dark">{data.area_asignada}</strong></div>
                        <div>Ref.: <strong className="font-mono text-cds-dark">{data.referencia_doc}</strong></div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-cds-surface border border-cds-border space-y-2">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>Detalle original inmutable (RN-05)</span>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed">"{data.detalle_original}"</p>
                    </div>

                    <div className="p-4 rounded-xl border border-cds-border space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-500 uppercase">Plazo legal INDECOPI (Ley N° 29571)</span>
                        <span className={`font-mono ${pct >= 90 ? 'text-red-600' : pct >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {dias} / {total} días ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    {data.notas && data.notas.length > 0 && (
                      <div className="space-y-2">
                        <div className="crm-label">Últimos eventos del expediente ({data.notas.length})</div>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {data.notas.slice(0, 4).map(n => (
                            <div key={n.id} className="p-3 rounded-lg bg-slate-50 border border-cds-border text-xs">
                              <div className="flex justify-between text-slate-500 mb-0.5">
                                <span className="font-semibold text-cds-dark">
                                  {n.tipo === 'respuesta_cliente' ? `Respuesta (${n.canal_notificacion})` : n.usuario}
                                </span>
                                <span className="font-mono">
                                  {new Date(n.timestamp).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-slate-700">{n.texto}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 4. VISTA MODAL DE CLIENTE 360° */}
              {type === 'cliente' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-cds-border">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 rounded-xl bg-cds-dark text-cds-yellow font-display font-bold flex items-center justify-center">
                        {(data.nombre_completo || 'CL').split(' ').slice(0, 2).map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h5 className="font-display font-bold text-cds-dark text-base">{data.nombre_completo}</h5>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="blue">{data.segmento}</Badge>
                          <span className="font-mono text-xs text-slate-500">DNI {data.dni}</span>
                        </div>
                      </div>
                    </div>
                    {data.consentimiento_lpdp ? (
                      <Badge variant="success"><ShieldCheck className="w-3.5 h-3.5" /><span>LPDP Autorizado</span></Badge>
                    ) : (
                      <Badge variant="warning"><ShieldOff className="w-3.5 h-3.5" /><span>Sin autorización</span></Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-cds-surface border border-cds-border">
                      <div className="text-slate-400 inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" />Correo</div>
                      <div className="font-semibold text-cds-dark mt-1 truncate">{data.email}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-cds-surface border border-cds-border">
                      <div className="text-slate-400 inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" />Teléfono</div>
                      <div className="font-mono font-semibold text-cds-dark mt-1">{data.telefono}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-cds-surface border border-cds-border">
                      <div className="text-slate-400">Actividad anual</div>
                      <div className="font-semibold text-cds-dark mt-1">
                        {data.total_viajes_ano} viajes · {data.total_guias_ano} envíos
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl border border-cds-border">
                      <div className="crm-label mb-2">Pasajes ({data.boletos_asociados?.length || 0})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(data.boletos_asociados || []).length === 0
                          ? <span className="text-slate-400">Ninguno</span>
                          : data.boletos_asociados.map(b => (
                            <span key={b} className="px-2.5 py-1 rounded bg-cds-sky text-cds-blue font-mono font-semibold">{b}</span>
                          ))}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl border border-cds-border">
                      <div className="crm-label mb-2">Encomiendas ({data.guias_asociadas?.length || 0})</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(data.guias_asociadas || []).length === 0
                          ? <span className="text-slate-400">Ninguna</span>
                          : data.guias_asociadas.map(g => (
                            <span key={g} className="px-2.5 py-1 rounded bg-cds-yellow-soft text-amber-900 font-mono font-semibold">{g}</span>
                          ))}
                      </div>
                    </div>
                  </div>

                  {data.historial_casos && data.historial_casos.length > 0 && (
                    <div className="p-3.5 rounded-xl border border-cds-border space-y-2">
                      <div className="crm-label">Reclamos del cliente ({data.historial_casos.length})</div>
                      {data.historial_casos.map(cs => (
                        <div key={cs.id_caso} className="flex items-center justify-between text-xs py-1 border-b last:border-b-0 border-slate-100">
                          <span className="font-mono font-semibold text-cds-dark">{cs.id_caso} · <span className="font-sans font-normal text-slate-600">{cs.estado}</span></span>
                          <Badge variant={SEMAFORO_VARIANT[cs.semaforo] || 'neutral'}>{cs.dias_habiles_transcurridos}/15d</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Pie del modal */}
        <div className="px-6 py-3.5 bg-cds-surface border-t border-cds-border flex items-center justify-between flex-shrink-0">
          <div>
            {!loading && data && type === 'boleto' && (
              <button
                type="button"
                onClick={abrirXmlBoleto}
                className="px-3.5 py-2 rounded-lg border border-cds-border bg-white hover:border-cds-blue text-slate-700 hover:text-cds-blue font-mono text-xs inline-flex items-center space-x-1.5 transition"
              >
                <Code2 className="w-4 h-4" />
                <span>Inspeccionar XML</span>
              </button>
            )}
            {!loading && data && type === 'guia' && (
              <button
                type="button"
                onClick={abrirXmlGuia}
                className="px-3.5 py-2 rounded-lg border border-cds-border bg-white hover:border-cds-blue text-slate-700 hover:text-cds-blue font-mono text-xs inline-flex items-center space-x-1.5 transition"
              >
                <Code2 className="w-4 h-4" />
                <span>Inspeccionar XML</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cds-dark hover:bg-cds-navy text-white text-sm font-semibold transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
