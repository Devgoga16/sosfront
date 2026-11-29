// Cliente HTTP para sosback. Guarda el token de sesión en el navegador.
// URL de la API. Si se configuró sin protocolo (p. ej. "api.midominio.com"), se asume https://
function normalizarBase(url = '') {
  const u = url.trim().replace(/\/+$/, '');
  if (!u) return '';
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}
const BASE = normalizarBase(import.meta.env.VITE_API_URL);
const KEY = 'sos-token';

export const tokenStore = {
  get() { try { return localStorage.getItem(KEY); } catch { return null; } },
  set(t) { try { localStorage.setItem(KEY, t); } catch { /* sin almacenamiento */ } },
  clear() { try { localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ } },
};

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function api(path, { method = 'GET', body, form, raw } = {}) {
  const headers = {};
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, { method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined) });
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor. Revisa tu internet.');
  }
  if (res.status === 401 && token) onUnauthorized();
  if (raw && res.ok) return res;
  const data = (res.headers.get('content-type') || '').includes('json') ? await res.json() : null;
  if (!res.ok) throw new ApiError(res.status, data?.error || `Error ${res.status}`);
  return data;
}

// Sube una imagen y devuelve su URL pública
export async function subirImagen(file) {
  const form = new FormData();
  form.append('archivo', file);
  const { url } = await api('/uploads', { method: 'POST', form });
  return url;
}

// Abre el acta en PDF (requiere sesión, por eso se descarga con fetch)
export async function abrirActa(id) {
  const win = window.open('', '_blank');
  const res = await api(`/servicios/${id}/acta`, { raw: true });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  if (win) win.location.href = url; else window.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
