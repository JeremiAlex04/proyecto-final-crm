import { useState, useCallback, useRef, useEffect } from 'react';

export function useToast(duration = 4800) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((type, title, message) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ type, title, message });
    timerRef.current = setTimeout(() => setToast(null), duration);
  }, [duration]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { toast, showToast, dismissToast };
}
