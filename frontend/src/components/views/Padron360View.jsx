import React, { useState, useMemo } from 'react';
import {
  Search, ShieldCheck, ShieldOff, Ticket, Package, FilePlus2, Inbox, Loader2,
  ArrowRight, UserPlus, Pencil, MessageSquarePlus, PhoneCall, MapPin, Mail, Phone
} from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const SEMAFORO_VARIANT = {
  VERDE: 'success',
  AMBAR: 'warning',
  ROJO: 'danger'
};

const CANALES_INTERACCION = [
  'Call Center Fonobús',
  'BOT AVI WhatsApp',
  'Ventanilla Terminal',
  'Correo / Web'
];

const TIPOS_INTERACCION = ['Consulta', 'Seguimiento', 'Solicitud', 'Soporte'];

export default function Padron360View({
  clientesLista,
  loadingClientesLista,
  cliente,
  loadingCliente,
  savingInteraccion,
  onSearchCliente,
  onOpenNewCliente,
  onOpenEditCliente,
  onRegistrarInteraccion,
  onSelectBoleto,
  onSelectGuia,
  onOpenCaso,
  onOpenNewReclamo
}) {
  const [dniInput, setDniInput] = useState('44892103');
  const [dirSearch, setDirSearch] = useState('');
  const [showIntForm, setShowIntForm] = useState(false);
  const [intForm, setIntForm] = useState({
    canal: 'Call Center Fonobús',
    tipo: 'Seguimiento',
    resumen: ''
  });

  const directorioFiltrado = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    const list = clientesLista || [];
    if (!q) return list;
    return list.filter(c =>
      c.dni.toLowerCase().includes(q) ||
      c.nombre_completo.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.segmento || '').toLowerCase().includes(q)
    );
  }, [clientesLista, dirSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dniInput.trim()) onSearchCliente(dniInput.trim());
  };

  const handleAddInteraccion = async (e) => {
    e.preventDefault();
    if (!cliente || !intForm.resumen.trim()) return;
    const res = await onRegistrarInteraccion(cliente.dni, intForm);
    if (res?.ok) {
      setIntForm(prev => ({ ...prev, resumen: '' }));
      setShowIntForm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Barra superior de búsqueda directa + alta de cliente + directorio */}
      <div className="crm-panel p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="crm-label">Directorio y Padrón Único 360°</span>
            <p className="text-xs text-slate-500 mt-0.5">
              {clientesLista?.length || 0} clientes consolidados entre Pasajes y Cargo
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dniInput}
                  onChange={(e) => { setDniInput(e.target.value); setDirSearch(e.target.value); }}
                  placeholder="Buscar DNI, nombre o correo..."
                  className="pl-10 pr-4 py-2 text-sm rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-64"
                />
              </div>
              <button
                type="submit"
                disabled={loadingCliente}
                className="px-4 py-2 rounded-lg bg-cds-dark hover:bg-cds-navy text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center space-x-2 transition"
              >
                {loadingCliente && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Consultar DNI</span>
              </button>
            </form>

            <button
              type="button"
              onClick={onOpenNewCliente}
              className="px-4 py-2 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold inline-flex items-center space-x-2 transition"
            >
              <UserPlus className="w-4 h-4 text-cds-yellow" />
              <span>Nuevo cliente</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-cds-border/70">
          <span className="text-xs text-slate-400 font-medium mr-1">
            {loadingClientesLista ? 'Cargando directorio...' : `Directorio (${directorioFiltrado.length}):`}
          </span>
          {directorioFiltrado.map(c => (
            <button
              key={c.dni}
              type="button"
              onClick={() => { setDniInput(c.dni); setDirSearch(''); onSearchCliente(c.dni); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition inline-flex items-center space-x-1.5 ${
                cliente?.dni === c.dni
                  ? 'bg-cds-dark text-white border-cds-dark'
                  : 'bg-cds-surface text-slate-700 border-cds-border hover:border-cds-blue'
              }`}
            >
              <span>{c.nombre_completo.split(' ').slice(0, 2).join(' ')}</span>
              <span className={`font-mono text-[10px] ${cliente?.dni === c.dni ? 'text-cds-yellow' : 'text-slate-400'}`}>
                {c.dni}
              </span>
            </button>
          ))}
        </div>
      </div>

      {loadingCliente ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="crm-panel p-6 space-y-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="lg:col-span-2 crm-panel p-6 space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </div>
      ) : cliente && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna Izquierda: Perfil del Cliente + Edición + Acciones */}
          <div className="crm-panel p-6 space-y-5 h-fit">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center space-x-3.5 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-cds-dark text-cds-yellow font-display font-bold text-lg flex items-center justify-center flex-shrink-0">
                  {cliente.nombre_completo.split(' ').slice(0, 2).map(n => n[0]).join('')}
                </div>
                <div className="min-w-0">
                  <h4 className="font-display font-bold text-cds-dark text-base truncate">{cliente.nombre_completo}</h4>
                  <Badge variant="blue" className="mt-1.5">{cliente.segmento}</Badge>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenEditCliente(cliente)}
                title="Editar perfil del cliente"
                className="p-2 rounded-lg text-slate-500 hover:text-cds-blue hover:bg-cds-sky/60 border border-cds-border transition"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm border-t border-cds-border pt-4">
              <div className="flex justify-between">
                <span className="text-slate-500">DNI / RUC</span>
                <span className="font-mono font-semibold text-cds-dark tabular-nums">{cliente.dni}</span>
              </div>
              <div className="flex justify-between gap-3 items-center">
                <span className="text-slate-500 inline-flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />Correo</span>
                <span className="font-medium text-slate-800 truncate">{cliente.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 inline-flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />Teléfono</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">{cliente.telefono}</span>
              </div>
              <div className="flex justify-between gap-3 items-start">
                <span className="text-slate-500 inline-flex items-center gap-1.5 flex-shrink-0"><MapPin className="w-3.5 h-3.5" />Dirección</span>
                <span className="font-medium text-slate-700 text-right text-xs leading-relaxed">{cliente.direccion || 'No registrada'}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-slate-500">Datos personales</span>
                {cliente.consentimiento_lpdp ? (
                  <Badge variant="success">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Autorizado</span>
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <ShieldOff className="w-3.5 h-3.5" />
                    <span>No autorizado</span>
                  </Badge>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-cds-surface border border-cds-border/70 text-center">
                <div className="font-display text-2xl font-bold text-cds-dark tabular-nums">{cliente.total_viajes_ano}</div>
                <div className="crm-label mt-1">Viajes</div>
              </div>
              <div className="p-4 rounded-xl bg-cds-surface border border-cds-border/70 text-center">
                <div className="font-display text-2xl font-bold text-cds-dark tabular-nums">{cliente.total_guias_ano}</div>
                <div className="crm-label mt-1">Envíos</div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowIntForm(prev => !prev)}
                className="w-full py-2.5 rounded-lg bg-cds-surface hover:bg-cds-sky border border-cds-border text-cds-dark text-sm font-semibold flex items-center justify-center space-x-2 transition"
              >
                <MessageSquarePlus className="w-4 h-4 text-cds-blue" />
                <span>Registrar interacción</span>
              </button>
              <button
                type="button"
                onClick={onOpenNewReclamo}
                className="w-full py-2.5 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold flex items-center justify-center space-x-2 transition"
              >
                <FilePlus2 className="w-4 h-4 text-cds-yellow" />
                <span>Nuevo reclamo</span>
              </button>
            </div>
          </div>

          {/* Columna Derecha: Pasajes, Cargo, Interacciones Omnicanal y Reclamos */}
          <div className="lg:col-span-2 space-y-6">
            {/* Formulario inline de nueva interacción omnicanal */}
            {showIntForm && (
              <form onSubmit={handleAddInteraccion} className="crm-panel p-5 border-l-4 border-l-cds-blue space-y-4">
                <div className="flex items-center justify-between">
                  <span className="crm-label text-cds-blue">Nueva Interacción Omnicanal · {cliente.nombre_completo}</span>
                  <button type="button" onClick={() => setShowIntForm(false)} className="text-xs text-slate-400 hover:text-slate-600">
                    Cerrar
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={intForm.canal}
                    onChange={(e) => setIntForm({ ...intForm, canal: e.target.value })}
                    className="px-3.5 py-2 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
                  >
                    {CANALES_INTERACCION.map(ch => <option key={ch} value={ch}>{ch}</option>)}
                  </select>
                  <select
                    value={intForm.tipo}
                    onChange={(e) => setIntForm({ ...intForm, tipo: e.target.value })}
                    className="px-3.5 py-2 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
                  >
                    {TIPOS_INTERACCION.map(tp => <option key={tp} value={tp}>{tp}</option>)}
                  </select>
                </div>
                <textarea
                  rows="2"
                  required
                  value={intForm.resumen}
                  onChange={(e) => setIntForm({ ...intForm, resumen: e.target.value })}
                  placeholder="Resumen de la llamada, chat WhatsApp o atención en ventanilla..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-cds-border bg-white focus:border-cds-blue focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingInteraccion}
                    className="px-4 py-2 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center space-x-2 transition"
                  >
                    {savingInteraccion && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{savingInteraccion ? 'Guardando...' : 'Guardar en línea de tiempo'}</span>
                  </button>
                </div>
              </form>
            )}

            <div className="crm-panel p-6 space-y-6">
              {/* Pasajes y Cargo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <h4 className="crm-label flex items-center mb-3">
                    <Ticket className="w-4 h-4 mr-2 text-cds-blue" />
                    Pasajes asociados ({cliente.boletos_asociados?.length || 0})
                  </h4>
                  {(!cliente.boletos_asociados || cliente.boletos_asociados.length === 0) ? (
                    <div className="p-4 rounded-xl bg-cds-surface border border-cds-border text-xs text-slate-500 text-center">
                      Sin pasajes registrados aún.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-cds-border rounded-xl overflow-hidden">
                      {cliente.boletos_asociados.map(b => (
                        <div key={b} className="px-4 py-3 bg-white hover:bg-cds-surface flex items-center justify-between transition">
                          <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{b}</span>
                          <button
                            onClick={() => onSelectBoleto(b)}
                            className="px-3 py-1.5 bg-cds-sky hover:bg-cds-blue hover:text-white text-cds-blue text-xs font-semibold rounded-lg inline-flex items-center space-x-1 transition"
                          >
                            <span>Ver pasaje</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="crm-label flex items-center mb-3">
                    <Package className="w-4 h-4 mr-2 text-amber-600" />
                    Encomiendas asociadas ({cliente.guias_asociadas?.length || 0})
                  </h4>
                  {(!cliente.guias_asociadas || cliente.guias_asociadas.length === 0) ? (
                    <div className="p-4 rounded-xl bg-cds-surface border border-cds-border text-xs text-slate-500 text-center">
                      Sin encomiendas Cargo asociadas.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-cds-border rounded-xl overflow-hidden">
                      {cliente.guias_asociadas.map(g => (
                        <div key={g} className="px-4 py-3 bg-white hover:bg-cds-surface flex items-center justify-between transition">
                          <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{g}</span>
                          <button
                            onClick={() => onSelectGuia(g)}
                            className="px-3 py-1.5 bg-cds-yellow-soft hover:bg-cds-yellow text-cds-dark text-xs font-semibold rounded-lg inline-flex items-center space-x-1 transition"
                          >
                            <span>Rastrear</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Línea de tiempo de Interacciones Omnicanal */}
              <div>
                <h4 className="crm-label flex items-center mb-3">
                  <PhoneCall className="w-4 h-4 mr-2 text-cds-blue" />
                  Línea de tiempo de interacciones ({cliente.interacciones?.length || 0})
                </h4>
                {(!cliente.interacciones || cliente.interacciones.length === 0) ? (
                  <div className="p-4 rounded-xl bg-cds-surface border border-cds-border text-sm text-slate-500 text-center">
                    No se registran interacciones recientes. Usa «Registrar interacción» para documentar llamadas o chats.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {cliente.interacciones.map(item => (
                      <div key={item.id} className="p-3.5 rounded-xl bg-cds-surface border border-cds-border/80 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center space-x-2">
                            <Badge variant="blue">{item.canal}</Badge>
                            <span className="font-semibold text-cds-dark">{item.tipo}</span>
                          </div>
                          <span className="font-mono text-slate-400">
                            {new Date(item.fecha).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · {item.usuario}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{item.resumen}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Historial de Reclamos del Cliente */}
              <div>
                <h4 className="crm-label flex items-center mb-3">
                  <Inbox className="w-4 h-4 mr-2 text-cds-navy" />
                  Historial de reclamos ({cliente.historial_casos?.length || 0})
                </h4>
                {!cliente.historial_casos || cliente.historial_casos.length === 0 ? (
                  <div className="p-4 rounded-xl bg-cds-surface border border-cds-border text-sm text-slate-500 text-center">
                    El cliente no registra reclamos activos.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-cds-border rounded-xl overflow-hidden">
                    {cliente.historial_casos.map(caso => (
                      <div
                        key={caso.id_caso}
                        onClick={() => onOpenCaso && onOpenCaso(caso)}
                        className="px-5 py-3.5 bg-white hover:bg-cds-sky/40 cursor-pointer flex items-center justify-between gap-3 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{caso.id_caso}</span>
                            <Badge variant="neutral">{caso.estado}</Badge>
                          </div>
                          <div className="text-xs text-slate-500 truncate mt-0.5">{caso.servicio_relacionado || caso.tipo_caso}</div>
                        </div>
                        <Badge variant={SEMAFORO_VARIANT[caso.semaforo] || 'neutral'} dot className="font-mono tabular-nums">
                          {caso.dias_habiles_transcurridos ?? 0}/15d
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
