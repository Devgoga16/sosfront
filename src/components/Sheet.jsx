import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

// Ventana modal: hoja inferior en celular, diálogo centrado en escritorio
export function Sheet({ open, onClose, title, children, footer, size }) {
  const [visible, setVisible] = useState(open);
  const [saliendo, setSaliendo] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    if (open) { setVisible(true); setSaliendo(false); }
    else if (visible) { setSaliendo(true); const t = setTimeout(() => setVisible(false), 200); return () => clearTimeout(t); }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [visible, onClose]);

  if (!visible) return null;
  return (
    <div className={`sheet-wrap${saliendo ? ' out' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`sheet${size === 'lg' ? ' sheet-lg' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel}>
        <div className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

// Confirmación con promesa: const ok = await confirmar({ titulo, texto, accion, peligro })
const ConfirmCtx = createContext(async () => false);

export function ConfirmProvider({ children }) {
  const [req, setReq] = useState(null);
  const resolver = useRef(null);
  const confirmar = useCallback((opts) => new Promise((resolve) => { resolver.current = resolve; setReq(opts); }), []);
  const cerrar = (valor) => { resolver.current?.(valor); setReq(null); };
  return (
    <ConfirmCtx.Provider value={confirmar}>
      {children}
      <Sheet open={Boolean(req)} onClose={() => cerrar(false)} title={req?.titulo || '¿Confirmar?'}
        footer={<>
          <button className="btn btn-out" onClick={() => cerrar(false)}>{req?.cancelar || 'Volver'}</button>
          <button className={`btn ${req?.peligro ? 'btn-danger-solid' : 'btn-dark'}`} onClick={() => cerrar(true)}>{req?.accion || 'Confirmar'}</button>
        </>}>
        {req?.texto && <p className="muted">{req.texto}</p>}
      </Sheet>
    </ConfirmCtx.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmCtx);
