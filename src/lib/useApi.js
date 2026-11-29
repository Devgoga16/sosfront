import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Carga datos de la API y expone { data, error, cargando, recargar, setData }
export function useApi(path, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    if (!path) { setCargando(false); return; }
    setCargando(true);
    try {
      setData(await api(path));
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  useEffect(() => { recargar(); }, [recargar]);
  return { data, error, cargando, recargar, setData };
}
