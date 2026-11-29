import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { vibrar } from '../lib/haptics.js';

const ToastCtx = createContext(() => {});

// Avisos breves que entran desde abajo y se cierran solos
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const id = useRef(0);

  const cerrar = useCallback((tid) => {
    setItems((xs) => xs.map((t) => (t.id === tid ? { ...t, saliendo: true } : t)));
    setTimeout(() => setItems((xs) => xs.filter((t) => t.id !== tid)), 180);
  }, []);

  const toast = useCallback((mensaje, tipo = 'ok') => {
    const tid = ++id.current;
    setItems((xs) => [...xs.slice(-2), { id: tid, mensaje, tipo }]);
    vibrar(tipo === 'error' ? 'error' : 'tap');
    setTimeout(() => cerrar(tid), tipo === 'error' ? 5000 : 3200);
  }, [cerrar]);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.tipo}${t.saliendo ? ' out' : ''}`} onClick={() => cerrar(t.id)}>
            <span className="toast-ic"><Icon name={t.tipo === 'error' ? 'alert' : 'check'} size={16} strokeWidth={2.6} /></span>
            <span>{t.mensaje}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
