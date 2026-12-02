import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, Layers, FileCheck2 } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    username: 'agente',
    password: 'cruz2026',
    nombre: 'Pedro Huamán Quispe',
    rol: 'Agente'
  },
  {
    username: 'supervisor',
    password: 'cruz2026',
    nombre: 'Lic. Mariana Benavides',
    rol: 'Supervisor'
  }
];

export default function LoginView({ onLogin, authenticating }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const u = username.trim();
    if (!u || !password) {
      setError('Ingresa tu usuario y contraseña para continuar.');
      return;
    }
    const res = await onLogin(u, password);
    if (!res?.ok) {
      setError(res?.error || 'Credenciales inválidas. Verifica usuario y contraseña.');
    }
  };

  const handleSelectDemo = (acc) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-cds-surface flex font-sans text-slate-800">
      {/* Panel lateral corporativo */}
      <div className="hidden lg:flex lg:w-[48%] crm-sidebar-pattern text-white flex-col justify-between p-10 xl:p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-cds-blue/30 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-96 h-96 rounded-full bg-cds-yellow/10 blur-3xl pointer-events-none" />

        {/* Logo corporativo */}
        <div className="relative z-10 flex items-center justify-between">
          <img
            src="/logo-cruzdelsur.png"
            alt="Transportes Cruz del Sur"
            className="h-11 w-auto object-contain"
          />
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-cds-yellow">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero-Trust · JWT</span>
          </span>
        </div>

        {/* Contenido central + Bus Cruzero Suite */}
        <div className="relative z-10 my-6">
          <h1 className="font-display text-3xl xl:text-[34px] font-bold leading-tight">
            Plataforma CRM Omnicanal
          </h1>
          <p className="text-blue-100/80 text-sm leading-relaxed mt-2.5 max-w-lg">
            Gestión unificada de clientes 360°, reprogramación de Pasajes, seguimiento de Cargo y control regulatorio INDECOPI sobre arquitectura SOA y microservicios.
          </p>

          {/* Escaparate visual del bus */}
          <div className="mt-7 rounded-2xl bg-gradient-to-br from-white via-slate-50 to-blue-50/90 p-5 shadow-xl border border-white/20">
            <img
              src="/bus-cruzdelsur.png"
              alt="Bus Cruzero Suite - Cruz del Sur"
              className="w-full max-h-56 object-contain mx-auto drop-shadow-md select-none"
            />
          </div>

          {/* Pilares compactos */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10">
              <ShieldCheck className="w-4 h-4 text-cds-yellow mb-1.5" />
              <div className="text-xs font-semibold">RBAC + JWT</div>
              <div className="text-[11px] text-blue-100/70 mt-0.5">Agente y Supervisor</div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10">
              <Layers className="w-4 h-4 text-cds-yellow mb-1.5" />
              <div className="text-xs font-semibold">SOA REST ↔ SOAP</div>
              <div className="text-[11px] text-blue-100/70 mt-0.5">Pasajes y Cargo</div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10">
              <FileCheck2 className="w-4 h-4 text-cds-yellow mb-1.5" />
              <div className="text-xs font-semibold">INDECOPI & PCI</div>
              <div className="text-[11px] text-blue-100/70 mt-0.5">RN-01, RN-05, RN-07</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-blue-200/60 border-t border-white/10 pt-4">
          Transportes Cruz del Sur S.A.C. · Prototipo DIAE — Grupo N.º 2
        </div>
      </div>

      {/* Formulario de Inicio de Sesión */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Header móvil con logo oficial */}
          <div className="flex lg:hidden items-center justify-between mb-6 px-4 py-3 rounded-xl crm-sidebar-pattern shadow-sm">
            <img
              src="/logo-cruzdelsur.png"
              alt="Transportes Cruz del Sur"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[11px] font-semibold text-cds-yellow">CRM Omnicanal</span>
          </div>

          <div className="bg-white rounded-2xl border border-cds-border shadow-sm p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-cds-dark">Iniciar sesión</h2>
              <p className="text-sm text-slate-500 mt-1">
                Ingresa tus credenciales corporativas para acceder a la consola CRM.
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-username" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Usuario
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="agente o supervisor"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-cds-surface border border-cds-border focus:bg-white focus:border-cds-blue focus:ring-2 focus:ring-cds-blue/15 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-lg bg-cds-surface border border-cds-border focus:bg-white focus:border-cds-blue focus:ring-2 focus:ring-cds-blue/15 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authenticating}
                className="w-full py-2.5 px-4 rounded-lg bg-cds-blue hover:bg-cds-royal disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center space-x-2 shadow-sm transition mt-2"
              >
                <span>{authenticating ? 'Validando credenciales...' : 'Ingresar a la consola'}</span>
                {!authenticating && <ArrowRight className="w-4 h-4 text-cds-yellow" />}
              </button>
            </form>

            {/* Cuentas de demostración */}
            <div className="mt-7 pt-6 border-t border-cds-border">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Usuarios de demostración (clic para autocompletar)
              </div>
              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = username === acc.username;
                  return (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => handleSelectDemo(acc)}
                      className={`w-full text-left p-3 rounded-xl border transition ${
                        selected
                          ? 'border-cds-blue bg-cds-blue/5'
                          : 'border-cds-border hover:border-cds-blue/40 hover:bg-cds-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-cds-dark">{acc.nombre}</span>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          acc.rol === 'Supervisor'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-cds-blue'
                        }`}>
                          {acc.rol}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Usuario: <code className="font-mono text-slate-700">{acc.username}</code> · Clave: <code className="font-mono text-slate-700">{acc.password}</code>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
