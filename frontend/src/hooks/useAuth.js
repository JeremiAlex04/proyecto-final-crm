import { useState, useCallback, useEffect, useRef } from 'react';
import { api } from '../services/api';

const DEFAULT_USER = {
  username: 'agente',
  nombre: 'Pedro Huamán Quispe',
  rol: 'Agente',
  canal: 'Plataforma Omnicanal'
};

export function useAuth(showToast) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(DEFAULT_USER);
  const [authenticating, setAuthenticating] = useState(false);
  const didInitRef = useRef(false);

  const loginAs = useCallback(async (username, silent = false) => {
    setAuthenticating(true);
    try {
      const { ok, data } = await api.login(username, 'cruz2026');
      if (ok && data.token) {
        setToken(data.token);
        setUser(data.usuario);
        if (!silent && showToast) {
          showToast('info', 'Perfil actualizado', `Sesión activa: ${data.usuario.nombre} (${data.usuario.rol}).`);
        }
        return { token: data.token, user: data.usuario };
      }
    } catch {
      if (!silent && showToast) {
        showToast('error', 'Error de autenticación', 'No se pudo iniciar sesión en el sistema.');
      }
    } finally {
      setAuthenticating(false);
    }
    return null;
  }, [showToast]);

  const toggleRole = useCallback(() => {
    const nextUsername = user.rol === 'Agente' ? 'supervisor' : 'agente';
    return loginAs(nextUsername, false);
  }, [user.rol, loginAs]);

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    loginAs('agente', true);
  }, [loginAs]);

  return {
    token,
    user,
    authenticating,
    isSupervisor: user.rol === 'Supervisor',
    loginAs,
    toggleRole
  };
}
