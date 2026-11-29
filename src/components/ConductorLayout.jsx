import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useAuth } from '../lib/auth.jsx';
import { Avatar } from './ui.jsx';
import { Campana } from './Notificaciones.jsx';
import { useConfirm } from './Sheet.jsx';

export default function ConductorLayout() {
  const { user, salir } = useAuth();
  const loc = useLocation();
  const confirmar = useConfirm();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);
  const cerrar = async () => { if (await confirmar({ titulo: '¿Cerrar sesión?', accion: 'Cerrar sesión' })) salir(); };
  return (
    <div className="app">
      <header className="app-top">
        <Link to="/conductor" className="brand"><img src="/brand/sos-icono-app.svg" alt="" /><span>SOS Conductores</span></Link>
        <div className="row" style={{ gap: 2 }}>
          <Campana />
          <button className="icon-btn" onClick={cerrar} aria-label={`Cerrar sesión de ${user?.nombre}`}><Avatar nombre={user?.nombre} size={30} /></button>
        </div>
      </header>
      <div className="app-body"><div className="page" key={loc.pathname}><Outlet /></div></div>
    </div>
  );
}
