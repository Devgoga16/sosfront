import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { relativo } from '../lib/format.js';
import Icon from './Icon.jsx';
import { Sheet } from './Sheet.jsx';
import { useToast } from './Toast.jsx';
import { Empty } from './ui.jsx';

const NotifCtx = createContext(null);

const TIPOS = {
  asignado: { ic: 'calendar', bg: 'var(--amber-soft)', c: 'var(--amber-deep)' },
  actualizado: { ic: 'edit', bg: 'var(--blue-soft)', c: 'var(--blue)' },
  reasignado: { ic: 'user', bg: 'var(--bg-2)', c: 'var(--muted)' },
  cancelado: { ic: 'x', bg: 'var(--red-soft)', c: 'var(--red)' },
  iniciado: { ic: 'car', bg: 'var(--blue-soft)', c: 'var(--blue)' },
  finalizado: { ic: 'flag', bg: 'var(--bg-2)', c: 'var(--ink)' },
  conforme: { ic: 'check', bg: 'var(--green-soft)', c: 'var(--green)' },
  observaciones: { ic: 'alert', bg: 'var(--red-soft)', c: 'var(--red)' },
};

// Avisos dentro de la app: se consultan cada 25 s y muestran un aviso emergente al llegar uno nuevo
export function NotificacionesProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const vistos = useRef(null);

  const cargar = useCallback(async () => {
    if (!user) return;
    try {
      const r = await api('/notificaciones?limit=30');
      if (vistos.current) {
        const nuevos = r.items.filter((n) => !n.leida && !vistos.current.has(n._id));
        if (nuevos.length) toast(nuevos[0].titulo, 'ok');
      }
      vistos.current = new Set(r.items.map((n) => n._id));
      setItems(r.items); setNoLeidas(r.noLeidas);
    } catch { /* sin conexión: se reintenta */ }
  }, [user, toast]);

  useEffect(() => {
    vistos.current = null;
    cargar();
    const t = setInterval(() => { if (document.visibilityState === 'visible') cargar(); }, 25000);
    const onVis = () => { if (document.visibilityState === 'visible') cargar(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [cargar]);

  const marcarTodas = async () => {
    setItems((xs) => xs.map((n) => ({ ...n, leida: true }))); setNoLeidas(0);
    try { await api('/notificaciones/leer', { method: 'POST', body: {} }); } catch { /* se corrige en la próxima carga */ }
  };
  const marcar = async (id) => {
    setItems((xs) => xs.map((n) => (n._id === id ? { ...n, leida: true } : n))); setNoLeidas((k) => Math.max(0, k - 1));
    try { await api('/notificaciones/leer', { method: 'POST', body: { ids: [id] } }); } catch { /* idem */ }
  };

  return (
    <NotifCtx.Provider value={{ items, noLeidas, abrir: () => setAbierto(true), cargar }}>
      {children}
      <PanelAvisos abierto={abierto} cerrar={() => setAbierto(false)} items={items} noLeidas={noLeidas} marcar={marcar} marcarTodas={marcarTodas} rol={user?.rol} />
    </NotifCtx.Provider>
  );
}

export const useNotificaciones = () => useContext(NotifCtx);

function PanelAvisos({ abierto, cerrar, items, noLeidas, marcar, marcarTodas, rol }) {
  const nav = useNavigate();
  return (
    <Sheet open={abierto} onClose={cerrar} title="Notificaciones"
      footer={noLeidas > 0 ? <button className="btn btn-out" onClick={marcarTodas}><Icon name="check" size={16} />Marcar todas como leídas</button> : null}>
      {items.length === 0 ? (
        <Empty icon="bell" titulo="Sin notificaciones" texto="Aquí verás los avisos de tus servicios." />
      ) : (
        <div className="stack-sm" style={{ margin: '0 -8px' }}>
          {items.map((n) => {
            const t = TIPOS[n.tipo] || TIPOS.actualizado;
            return (
              <div key={n._id} className={`notif${n.leida ? '' : ' unread'}`} role="button" tabIndex={0}
                onClick={() => { marcar(n._id); cerrar(); if (n.servicio) nav(rol === 'admin' ? `/admin/servicios/${n.servicio}` : `/conductor/servicios/${n.servicio}`); }}>
                <span className="nic" style={{ background: t.bg, color: t.c }}><Icon name={t.ic} size={18} /></span>
                <div className="grow">
                  <div className="b" style={{ fontSize: 14 }}>{n.titulo}</div>
                  {n.cuerpo && <div className="small muted">{n.cuerpo}</div>}
                  <div className="xs muted-2" style={{ marginTop: 2 }}>{relativo(n.createdAt)}</div>
                </div>
                {!n.leida && <span className="ndot" />}
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}

export function Campana({ dark }) {
  const n = useNotificaciones();
  return (
    <button className="icon-btn bell" onClick={n.abrir} aria-label={`Notificaciones${n.noLeidas ? `, ${n.noLeidas} sin leer` : ''}`} style={dark ? { color: '#CFCBC2' } : undefined}>
      <Icon name="bell" size={20} />
      {n.noLeidas > 0 && <span className="badge red" key={n.noLeidas}>{n.noLeidas > 9 ? '9+' : n.noLeidas}</span>}
    </button>
  );
}
