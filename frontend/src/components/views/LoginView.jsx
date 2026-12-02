import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, Layers, FileCheck2 } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    username: 'agente',
    password: 'cruz2026',
    nombre: 'Pedro Huamán Quispe',
    rol: 'Agente',
    descripcion: 'Atención omnicanal (Pasajes, Cargo y Reclamos). Auditoría restringida por RBAC.'
  },
  {
    username: 'supervisor',
    password: 'cruz2026',
    nombre: 'Lic. Mariana Benavides',
    rol: 'Supervisor',
    descripcion: 'Acceso completo operativo y consulta de Bitácora de Auditoría inmutable.'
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
      <div className="hidden lg:flex lg:w-[46%] bg-cds-dark text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-cds-blue/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-96 h-96 rounded-full bg-cds-yellow/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-cds-yellow text-cds-dark flex items-center justify-center font-display font-extrabold text-lg shadow-sm">
              CS
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-tight leading-none">
                CRUZ DEL SUR
              </div>
              <div className="text-xs text-slate-300 mt-1">
                Plataforma CRM Omnicanal
              </div>
            </div>
          </div>

          <div className="mt-14 max-w-md">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-cds-yellow">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Acceso corporativo Zero-Trust (JWT + RBAC)</span>
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight mt-5">
              Gestión unificada de Pasajes, Cargo y Reclamos INDECOPI
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed mt-4">
              Consola operativa integrada mediante arquitectura SOA (REST ↔ SOAP 1.1) y microservicios para la atención omnicanal de clientes 360°.
            </p>
          </div>

          <div className="mt-10 space-y-3.5 max-w-md">
            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-5 h-5 text-cds-yellow flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Control de acceso por roles (RBAC)</div>
                <div className="text-xs text-slate-300 mt-0.5">Tokens JWT firmados y separación de privilegios entre Agente y Supervisor.</div>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
              <Layers className="w-5 h-5 text-cds-yellow flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Mediación SOA y Resiliencia</div>
                <div className="text-xs text-slate-300 mt-0.5">Integración con Core SOAP legado, regla RN-02 (24 h) y Circuit Breaker.</div>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
              <FileCheck2 className="w-5 h-5 text-cds-yellow flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold">Cumplimiento Normativo</div>
                <div className="text-xs text-slate-300 mt-0.5">Plazo INDECOPI 15 días (RN-01), inmutabilidad (RN-05) y filtro PCI-DSS (RN-07).</div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400 border-t border-white/10 pt-5">
          Transportes Cruz del Sur S.A.C. · Prototipo DIAE — Grupo N.º 2
        </div>
      </div>

      {/* Formulario de Inicio de Sesión */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Header móvil */}
          <div className="flex lg:hidden items-center space-x-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-cds-dark text-cds-yellow flex items-center justify-center font-display font-extrabold text-base">
              CS
            </div>
            <div>
              <div className="font-display text-base font-bold text-cds-dark">CRUZ DEL SUR</div>
              <div className="text-xs text-slate-500">Plataforma CRM Omnicanal</div>
            </div>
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
