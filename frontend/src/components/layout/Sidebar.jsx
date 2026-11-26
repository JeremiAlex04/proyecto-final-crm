import React from 'react';
import {
  LayoutDashboard, Users, Ticket, Package, Inbox, Server, ClipboardList, X
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
  { id: 'padron', label: 'Clientes', icon: Users },
  { id: 'simulador-soa', label: 'Pasajes', icon: Ticket },
  { id: 'cargo', label: 'Cargo', icon: Package },
  { id: 'reclamos-sla', label: 'Reclamos', icon: Inbox },
  { id: 'circuit-breaker', label: 'Servicios', icon: Server },
  { id: 'auditoria', label: 'Auditoría', icon: ClipboardList }
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  totalCasos,
  rojosCount,
  circuitBreakerActive,
  health,
  mobileOpen,
  onCloseMobile
}) {
  const allOnline = Object.values(health || {}).every(s => s === 'ONLINE') && !circuitBreakerActive;

  const renderItem = ({ id, label, icon: Icon }) => {
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        onClick={() => {
          onSelectTab(id);
          onCloseMobile();
        }}
        className={`relative w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-white/[0.11] text-white font-semibold'
            : 'text-blue-100/75 hover:bg-white/[0.06] hover:text-white'
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-cds-yellow" />
        )}
        <span className="flex items-center space-x-3.5">
          <Icon className={`w-5 h-5 ${isActive ? 'text-cds-yellow' : 'text-blue-300/65'}`} />
          <span>{label}</span>
        </span>
        {id === 'reclamos-sla' && totalCasos > 0 && (
          <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold tabular-nums ${
            rojosCount > 0
              ? 'bg-red-500/90 text-white'
              : isActive
              ? 'bg-cds-yellow text-cds-dark'
              : 'bg-white/10 text-blue-100'
          }`}>
            {totalCasos}
          </span>
        )}
        {id === 'circuit-breaker' && circuitBreakerActive && (
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
        )}
      </button>
    );
  };

  const content = (
    <div className="flex flex-col h-full crm-sidebar-pattern text-white w-72 select-none">
      {/* Brand Header */}
      <div className="h-20 px-6 flex items-center justify-between border-b border-white/[0.08]">
        <img
          src="/logo-cruzdelsur.png"
          alt="Cruz del Sur"
          className="h-9 w-auto object-contain"
        />
        <button
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden p-1.5 text-blue-200 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <div className="px-4 pb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-300/55">
          Operaciones
        </div>
        {NAV_ITEMS.slice(0, 5).map(renderItem)}

        <div className="px-4 pt-7 pb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-300/55">
          Administración
        </div>
        {NAV_ITEMS.slice(5).map(renderItem)}
      </div>

      {/* System Status Footer */}
      <div className="p-4 border-t border-white/[0.08]">
        <button
          onClick={() => {
            onSelectTab('circuit-breaker');
            onCloseMobile();
          }}
          className="w-full px-3.5 py-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.10] transition flex items-center space-x-3 text-left"
        >
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${allOnline ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {allOnline ? 'Sistemas operativos' : 'Modo contingencia'}
            </div>
            <div className="text-[11px] font-mono text-blue-300/65">CRM v1.0</div>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-shrink-0 border-r border-cds-navy">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-cds-dark/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 flex">{content}</div>
        </div>
      )}
    </>
  );
}
