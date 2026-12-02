import { useState, useCallback } from 'react';
import { api } from '../services/api';

const STORAGE_KEY = 'cds_crm_auth';

function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: '', user: null };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user) return parsed;
  } catch {}
  return { token: '', user: null };
}

export function useAuth(showToast) {
  const initial = loadSavedSession();
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [authenticating, setAuthenticating] = useState(false);

  const persistSession = (nextToken, nextUser) => {
    try {
      if (nextToken && nextUser) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {}
  };

  const login = useCallback(async (username, password, silent = false) => {
    setAuthenticating(true);
    try {
      const { ok, data } = await api.login(username, password);
      if (ok && data.token && data.usuario) {
        setToken(data.token);
        setUser(data.usuario);
        persistSession(data.token, data.usuario);
        if (!silent && showToast) {
          showToast('success', 'Sesión iniciada', `Bienvenido, ${data.usuario.nombre} (${data.usuario.rol}).`);
        }
        return { ok: true, token: data.token, user: data.usuario };
      }
      return { ok: false, error: data?.mensaje || 'Usuario o contraseña incorrectos.' };
    } catch {
      return { ok: false, error: 'No se pudo conectar con el servicio de autenticación (crm-core).' };
    } finally {
      setAuthenticating(false);
    }
  }, [showToast]);

  const loginAs = useCallback((username, silent = false) => {
    return login(username, 'cruz2026', silent);
  }, [login]);

  const logout = useCallback(() => {
    setToken('');
    setUser(null);
    persistSession('', null);
    if (showToast) {
      showToast('info', 'Sesión cerrada', 'Has salido de la consola CRM de forma segura.');
    }
  }, [showToast]);

  const toggleRole = useCallback(() => {
    if (!user) return null;
    const nextUsername = user.rol === 'Agente' ? 'supervisor' : 'agente';
    return loginAs(nextUsername, false);
  }, [user, loginAs]);

  return {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    authenticating,
    isSupervisor: user?.rol === 'Supervisor',
    login,
    loginAs,
    logout,
    toggleRole
  };
}
