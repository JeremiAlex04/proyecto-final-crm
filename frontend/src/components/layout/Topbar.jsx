import React, { useState } from 'react';
import { Menu, Search, Plus, ShieldCheck, LogOut } from 'lucide-react';

const TAB_TITLES = {
  dashboard: 'Panel de Control',
  padron: 'Directorio de Clientes',
  'simulador-soa': 'Gestión de Pasajes',
  cargo: 'Encomiendas y Carga',
  'reclamos-sla': 'Mesa de Reclamos',
  'circuit-breaker': 'Estado de Servicios',
  auditoria: 'Registro de Auditoría'
};

export default function Topbar({
  activeTab,
  user,
  token,
  authenticating,
  onOpenMobileMenu,
  onToggleRole,
  onLogout,
  onGlobalSearch,
  onOpenNewReclamo
}) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    onGlobalSearch(cleaned);
    setQuery('');
  };

  return (
    <header className="h-20 bg-white border-b border-cds-border px-5 sm:px-8 flex items-center justify-between gap-5 sticky top-0 z-30">
      <div className="flex items-center space-x-3.5 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú"
          className="lg:hidden p-2.5 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-3 min-w-0">
          <span className="hidden sm:inline-block w-1.5 h-6 rounded-full bg-cds-yellow" />
          <h1 className="font-display text-xl sm:text-2xl font-bold text-cds-dark truncate">
            {TAB_TITLES[activeTab] || 'CRM Omnicanal'}
          </h1>
        </div>
      </div>

      {/* Búsqueda rápida global */}
      <form onSubmit={handleSubmit} className="hidden md:flex items-center flex-1 max-w-lg">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar DNI, boleto o guía..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-cds-surface border border-cds-border focus:bg-white focus:border-cds-blue focus:ring-2 focus:ring-cds-blue/15 focus:outline-none transition"
          />
        </div>
      </form>

      {/* Acciones y Usuario */}
      <div className="flex items-center space-x-3 flex-shrink-0">
        <button
          onClick={onOpenNewReclamo}
          className="px-4 py-2.5 rounded-lg bg-cds-blue hover:bg-cds-royal text-white text-sm font-semibold flex items-center space-x-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4 text-cds-yellow" />
          <span className="hidden sm:inline">Nuevo reclamo</span>
        </button>

        <button
          onClick={onToggleRole}
          disabled={authenticating}
          title="Cambiar perfil (Agente / Supervisor)"
          className="flex items-center space-x-3 pl-2 pr-3.5 py-1.5 rounded-lg border border-cds-border hover:border-cds-blue/40 hover:bg-cds-surface transition text-left"
        >
          <div className="w-9 h-9 rounded-lg bg-cds-dark text-cds-yellow flex items-center justify-center font-display text-sm font-bold">
            {user.rol === 'Supervisor' ? 'MB' : 'PH'}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-cds-dark leading-tight">
              {user.nombre.split(' ').slice(0, 2).join(' ')}
            </div>
            <div className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
              <ShieldCheck className={`w-3.5 h-3.5 ${token ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span>{user.rol}</span>
            </div>
          </div>
        </button>

        <button
          onClick={onLogout}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          className="p-2.5 rounded-lg border border-cds-border text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
