import { Link, Outlet } from 'react-router';
import { useAuth } from '../lib/auth.jsx';

export default function ConductorLayout() {
  const { user, salir } = useAuth();
  return (
    <div className="app">
      <header className="app-top">
        <Link to="/conductor" className="brand"><img src="/brand/sos-icono-app.svg" alt="" /><span>SOS Conductores</span></Link>
        <button className="btn btn-sm btn-ghost" onClick={salir} aria-label={`Cerrar sesión de ${user?.nombre}`}>Salir</button>
      </header>
      <div className="app-body"><Outlet /></div>
    </div>
  );
}
