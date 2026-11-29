import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../lib/auth.jsx';

export default function AdminLayout() {
  const { user, salir } = useAuth();
  return (
    <div className="admin">
      <aside className="side">
        <div className="brand"><img src="/brand/sos-icono-app.svg" alt="" /><span>SOS Panel</span></div>
        <NavLink to="/admin" end className="nav">Servicios</NavLink>
        <NavLink to="/admin/servicios/nuevo" className="nav">Nuevo servicio</NavLink>
        <NavLink to="/admin/conductores" className="nav">Conductores</NavLink>
        <div className="me">
          <div style={{ color: '#fff', fontWeight: 600 }}>{user?.nombre}</div>
          <div className="small" style={{ color: '#9A9A95' }}>{user?.email}</div>
          <button className="btn btn-sm btn-out mt" style={{ background: 'transparent', color: '#d9d6cf', borderColor: '#3a3936' }} onClick={salir}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
