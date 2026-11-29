import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

// Carga datos de la API. Opciones: { refresco: ms } para actualizar en segundo plano.
// Expone { data, error, cargando, recargar, setData }
export function useApi(path, deps = [], { refresco } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(Boolean(path));
  const vivo = useRef(true);

  const recargar = useCallback(async ({ silencioso } = {}) => {
    if (!path) { setCargando(false); return; }
    if (!silencioso) setCargando(true);
    try {
      const d = await api(path);
      if (vivo.current) { setData(d); setError(null); }
    } catch (e) {
      if (vivo.current && !silencioso) setError(e);
    } finally {
      if (vivo.current) setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  useEffect(() => { vivo.current = true; recargar(); return () => { vivo.current = false; }; }, [recargar]);

  // Actualización silenciosa periódica (y al volver a la pestaña)
  useEffect(() => {
    if (!refresco || !path) return;
    const t = setInterval(() => { if (document.visibilityState === 'visible') recargar({ silencioso: true }); }, refresco);
    const onVis = () => { if (document.visibilityState === 'visible') recargar({ silencioso: true }); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [refresco, path, recargar]);

  return { data, error, cargando, recargar, setData };
}
