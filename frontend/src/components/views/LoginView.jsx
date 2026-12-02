import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    username: 'agente',
    password: 'cruz2026',
    nombre: 'Pedro Huamán',
    rol: 'Agente'
  },
  {
    username: 'supervisor',
    password: 'cruz2026',
    nombre: 'Mariana Benavides',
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
    <div className="min-h-screen w-full crm-sidebar-pattern text-white relative overflow-hidden flex flex-col justify-between font-sans">
      {/* Iluminación ambiental sutil (sin recuadros ni divisiones) */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-[34rem] h-[34rem] rounded-full bg-cds-blue/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 w-[32rem] h-[32rem] rounded-full bg-cds-yellow/10 blur-3xl" />

      {/* Cabecera limpia con logo directo sobre el fondo */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-7 flex items-center justify-between">
        <img
          src="/logo-cruzdelsur.png"
          alt="Transportes Cruz del Sur"
          className="h-10 sm:h-11 w-auto object-contain"
        />
        <span className="hidden sm:inline-flex items-center space-x-2 text-xs font-medium text-blue-100/80">
          <ShieldCheck className="w-4 h-4 text-cds-yellow" />
          <span>Acceso corporativo · JWT + RBAC</span>
        </span>
      </header>

      {/* Contenido principal unificado */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 sm:px-10 py-8 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
        {/* Parte izquierda: identidad + bus libre sobre el fondo (sin recuadro) */}
        <div className="hidden lg:flex flex-1 flex-col items-start justify-center min-w-0">
          <div className="w-12 h-1 rounded-full bg-cds-yellow mb-5" />
          <h1 className="font-display text-4xl xl:text-[42px] font-bold leading-[1.12] tracking-tight text-white max-w-lg">
            Plataforma CRM Omnicanal
          </h1>
          <p className="text-blue-100/75 text-base mt-3 max-w-md leading-relaxed">
            Atención unificada de Pasajes, Cargo y Reclamos INDECOPI con integración SOA y trazabilidad 360°.
          </p>

          {/* Imagen del bus libre, sin recuadro ni borde, con halo suave */}
          <div className="relative w-full max-w-[560px] mt-8 flex items-center justify-center">
            <div className="pointer-events-none absolute inset-x-4 top-6 bottom-2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.24)_0%,rgba(59,130,246,0.12)_45%,transparent_72%)] blur-xl" />
            <img
              src="/bus-cruzdelsur.png"
              alt="Bus Cruzero Suite - Transportes Cruz del Sur"
              className="relative z-10 w-full h-auto object-contain drop-shadow-[0_26px_32px_rgba(0,0,0,0.55)] select-none"
            />
          </div>
        </div>

        {/* Parte derecha: Tarjeta de Inicio de Sesión */}
        <div className="w-full max-w-[420px] flex-shrink-0">
          <div className="bg-white text-slate-800 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.35)] p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-cds-dark">Iniciar sesión</h2>
              <p className="text-sm text-slate-500 mt-1">
                Ingresa tus credenciales para acceder a la consola operativa.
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
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-cds-blue focus:ring-2 focus:ring-cds-blue/15 focus:outline-none transition"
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
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:border-cds-blue focus:ring-2 focus:ring-cds-blue/15 focus:outline-none transition"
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

            {/* Accesos demo compactos */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                Usuarios de demostración
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = username === acc.username;
                  return (
                    <button
                      key={acc.username}
                      type="button"
                      onClick={() => handleSelectDemo(acc)}
                      className={`text-left p-2.5 rounded-xl border transition ${
                        selected
                          ? 'border-cds-blue bg-cds-blue/5'
                          : 'border-slate-200 hover:border-cds-blue/40 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-cds-dark truncate">{acc.rol}</span>
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          acc.rol === 'Supervisor' ? 'bg-amber-500' : 'bg-cds-blue'
                        }`} />
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 font-mono truncate">
                        {acc.username} / {acc.password}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pie discreto sin barra ni borde */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pb-6 flex items-center justify-between text-xs text-blue-200/55">
        <span>Transportes Cruz del Sur S.A.C.</span>
        <span>Arquitectura Empresarial · Grupo N.º 2</span>
      </footer>
    </div>
  );
}
