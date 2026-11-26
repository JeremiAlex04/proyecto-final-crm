import React, { useState } from 'react';
import { Search, ShieldCheck, Ticket, Package, FilePlus2, Code2, Loader2 } from 'lucide-react';
import { Badge, Skeleton } from '../common/Primitives';

const CLIENTES_RECIENTES = [
  { dni: '44892103', nombre: 'Carlos Mendoza' },
  { dni: '72109845', nombre: 'María Rojas' },
  { dni: '41283950', nombre: 'Jorge Paredes' },
  { dni: '70549122', nombre: 'Lucía Salazar' },
  { dni: '46812039', nombre: 'Ricardo Villanueva' },
  { dni: '73910488', nombre: 'Valeria Castillo' }
];

export default function Padron360View({
  cliente,
  loadingCliente,
  guiaInfo,
  loadingGuia,
  onSearchCliente,
  onSelectBoleto,
  onConsultarGuia,
  onOpenXml,
  onOpenNewReclamo
}) {
  const [dniInput, setDniInput] = useState('44892103');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dniInput.trim()) onSearchCliente(dniInput.trim());
  };

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda + accesos recientes */}
      <div className="crm-panel p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <span className="crm-label">Consulta de Padrón Único</span>
          <form onSubmit={handleSubmit} className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dniInput}
                onChange={(e) => setDniInput(e.target.value)}
                placeholder="Número de DNI..."
                className="pl-10 pr-4 py-2.5 text-sm font-mono rounded-lg border border-cds-border bg-cds-surface focus:bg-white focus:border-cds-blue focus:outline-none w-56 tabular-nums"
              />
            </div>
            <button
              type="submit"
              disabled={loadingCliente}
              className="px-5 py-2.5 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold disabled:opacity-60 inline-flex items-center space-x-2 transition"
            >
              {loadingCliente && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loadingCliente ? 'Consultando...' : 'Consultar'}</span>
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-cds-border/70">
          <span className="text-xs text-slate-400 font-medium mr-1">Recientes:</span>
          {CLIENTES_RECIENTES.map(c => (
            <button
              key={c.dni}
              type="button"
              onClick={() => { setDniInput(c.dni); onSearchCliente(c.dni); }}
              className={`px-3 py-1 rounded-md text-xs font-medium border transition ${
                cliente?.dni === c.dni
                  ? 'bg-cds-dark text-white border-cds-dark'
                  : 'bg-cds-surface text-slate-700 border-cds-border hover:border-cds-blue'
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {loadingCliente ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="crm-panel p-6 space-y-4">
            <div className="flex items-center space-x-3">
              <Skeleton className="w-14 h-14 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
              </div>
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div className="lg:col-span-2 crm-panel p-6 space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-5 w-44 mt-4" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      ) : cliente && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Perfil del Cliente */}
          <div className="crm-panel p-6 space-y-5">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-xl bg-cds-dark text-cds-yellow font-display font-bold text-lg flex items-center justify-center flex-shrink-0">
                {cliente.nombre_completo.split(' ').slice(0, 2).map(n => n[0]).join('')}
              </div>
              <div className="min-w-0">
                <h4 className="font-display font-bold text-cds-dark text-base truncate">{cliente.nombre_completo}</h4>
                <Badge variant="blue" className="mt-1.5">{cliente.segmento}</Badge>
              </div>
            </div>

            <div className="space-y-3 text-sm border-t border-cds-border pt-4">
              <div className="flex justify-between">
                <span className="text-slate-500">DNI</span>
                <span className="font-mono font-semibold text-cds-dark tabular-nums">{cliente.dni}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Correo</span>
                <span className="font-medium text-slate-800 truncate">{cliente.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Teléfono</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">{cliente.telefono}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Datos personales</span>
                <Badge variant="success">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Autorizado</span>
                </Badge>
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

            <button
              onClick={onOpenNewReclamo}
              className="w-full py-3 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold flex items-center justify-center space-x-2 transition"
            >
              <FilePlus2 className="w-4 h-4 text-cds-yellow" />
              <span>Nuevo reclamo</span>
            </button>
          </div>

          {/* Pasajes y Encomiendas */}
          <div className="lg:col-span-2 crm-panel p-6 space-y-6">
            <div>
              <h4 className="crm-label flex items-center mb-3.5">
                <Ticket className="w-4 h-4 mr-2 text-cds-blue" />
                Pasajes vigentes
              </h4>
              <div className="divide-y divide-slate-100 border border-cds-border rounded-xl overflow-hidden">
                {cliente.boletos_asociados.map(b => (
                  <div key={b} className="px-5 py-4 bg-white hover:bg-cds-surface flex items-center justify-between transition">
                    <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{b}</span>
                    <button
                      onClick={() => onSelectBoleto(b)}
                      className="px-4 py-2 bg-cds-sky hover:bg-cds-blue hover:text-white text-cds-blue text-sm font-semibold rounded-lg transition"
                    >
                      Gestionar
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="crm-label flex items-center mb-3.5">
                <Package className="w-4 h-4 mr-2 text-amber-600" />
                Encomiendas Cargo
              </h4>
              <div className="divide-y divide-slate-100 border border-cds-border rounded-xl overflow-hidden">
                {cliente.guias_asociadas.map(g => (
                  <div key={g} className="px-5 py-4 bg-white hover:bg-cds-surface flex items-center justify-between gap-3 transition">
                    <span className="font-mono font-semibold text-sm text-cds-dark tabular-nums">{g}</span>
                    <div className="flex items-center space-x-2.5">
                      <button
                        onClick={() => onConsultarGuia(g)}
                        disabled={loadingGuia}
                        className="px-4 py-2 bg-cds-yellow hover:bg-cds-yellow-dark text-cds-dark text-sm font-semibold rounded-lg disabled:opacity-60 transition"
                      >
                        {loadingGuia ? 'Consultando...' : 'Ver estado'}
                      </button>
                      <button
                        onClick={() =>
                          onOpenXml(
                            `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="http://cruzdelsur.com.pe/soa/legacy">\n  <soap:Body>\n    <tns:ConsultarGuiaCargoRequest>\n      <tns:nro_guia>${g}</tns:nro_guia>\n    </tns:ConsultarGuiaCargoRequest>\n  </soap:Body>\n</soap:Envelope>`
                          )
                        }
                        title="Inspeccionar mensaje XML"
                        className="p-2 text-slate-400 hover:text-cds-blue rounded-lg hover:bg-cds-sky transition"
                      >
                        <Code2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {guiaInfo && (
                <div className="mt-4 p-5 rounded-xl bg-cds-surface border border-cds-border text-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-cds-dark tabular-nums">{guiaInfo.nro_guia}</span>
                    <Badge variant="blue" dot>{guiaInfo.estado_envio}</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-600">
                    <div>
                      <span className="crm-label block mb-0.5">Ruta</span>
                      <strong className="text-slate-800">{guiaInfo.origen} → {guiaInfo.destino}</strong>
                    </div>
                    <div>
                      <span className="crm-label block mb-0.5">Destinatario</span>
                      <strong className="text-slate-800">{guiaInfo.consignatario_nombre}</strong>
                    </div>
                    <div>
                      <span className="crm-label block mb-0.5">Contenido</span>
                      <strong className="text-slate-800">{guiaInfo.descripcion_carga}</strong>
                    </div>
                    <div>
                      <span className="crm-label block mb-0.5">Peso</span>
                      <strong className="font-mono text-slate-800 tabular-nums">{guiaInfo.peso_kg} kg</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
