import React from 'react';
import { Server, ExternalLink, RefreshCw } from 'lucide-react';
import { Badge } from '../common/Primitives';

const SERVICES_META = [
  { key: 'crmCore', name: 'CRM Core', port: '4001', docs: 'http://localhost:4001/api-docs', protocol: 'REST / OpenAPI' },
  { key: 'soaAdapter', name: 'Pasarela SOA', port: '4002', docs: 'http://localhost:4002/api-docs', protocol: 'REST ↔ SOAP' },
  { key: 'slaWorker', name: 'Motor SLA y CSAT', port: '4003', docs: 'http://localhost:4003/api-docs', protocol: 'REST / OpenAPI' },
  { key: 'legacySoap', name: 'Core Pasajes y Cargo', port: '4004', docs: 'http://localhost:4004/soap/core?wsdl', protocol: 'SOAP 1.1 / WSDL' }
];

export default function CircuitBreakerView({ health, circuitBreaker, toggling, onToggle }) {
  const { active, metricas } = circuitBreaker;

  return (
    <div className="space-y-6">
      <div className="crm-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <span className="crm-label">Integraciones y disponibilidad</span>
        <button
          onClick={onToggle}
          disabled={toggling}
          className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center space-x-2 disabled:opacity-60 ${
            active
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-cds-surface hover:bg-cds-sky text-cds-dark border border-cds-border'
          }`}
        >
          <RefreshCw className={`w-4 h-4 ${toggling ? 'animate-spin' : ''}`} />
          <span>{toggling ? 'Aplicando cambio...' : active ? 'Restablecer Core' : 'Activar contingencia'}</span>
        </button>
      </div>

      {/* Tarjetas de estado de servicios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SERVICES_META.map(srv => {
          const isDown = srv.key === 'legacySoap' && active;
          const isOnline = !isDown && health?.[srv.key] === 'ONLINE';
          return (
            <div
              key={srv.key}
              className={`crm-panel p-6 border-t-4 space-y-4 ${
                isOnline ? 'border-t-emerald-500' : 'border-t-amber-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <Server className={`w-5 h-5 ${isOnline ? 'text-cds-blue' : 'text-amber-500'}`} />
                <Badge variant={isOnline ? 'success' : 'warning'} dot>
                  {isOnline ? 'En línea' : 'Contingencia'}
                </Badge>
              </div>
              <div>
                <h4 className="font-display font-semibold text-base text-cds-dark">{srv.name}</h4>
                <p className="text-xs font-mono text-slate-500 mt-1">{srv.protocol} · :{srv.port}</p>
              </div>
              <a
                href={srv.docs}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1.5 text-sm font-semibold text-cds-blue hover:text-cds-royal"
              >
                <span>Documentación</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          );
        })}
      </div>

      {/* Resumen de Tráfico */}
      <div className="crm-panel p-7 grid grid-cols-3 divide-x divide-cds-border text-center">
        <div>
          <div className="font-display text-3xl font-bold text-cds-dark tabular-nums">{metricas.total_consultas}</div>
          <div className="crm-label mt-1.5">Consultas totales</div>
        </div>
        <div>
          <div className="font-display text-3xl font-bold text-cds-blue tabular-nums">{metricas.atendidas_via_soap}</div>
          <div className="crm-label mt-1.5">Atendidas vía Core</div>
        </div>
        <div>
          <div className="font-display text-3xl font-bold text-amber-600 tabular-nums">{metricas.atendidas_via_cache_resiliencia}</div>
          <div className="crm-label mt-1.5">Servidas desde caché</div>
        </div>
      </div>
    </div>
  );
}
