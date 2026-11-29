import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../lib/auth.jsx';
import Icon from './Icon.jsx';
import { Avatar } from './ui.jsx';
import { Campana, useNotificaciones } from './Notificaciones.jsx';
import { useConfirm } from './Sheet.jsx';

const NAV = [
  { to: '/admin', end: true, ic: 'home', label: 'Inicio' },
  { to: '/admin/servicios', ic: 'list', label: 'Servicios' },
  { to: '/admin/conductores', ic: 'users', label: 'Conductores' },
];

export default function AdminLayout() {
  const { user, salir } = useAuth();
  const loc = useLocation();
  const confirmar = useConfirm();
  const notif = useNotificaciones();

  useEffect(() => { document.body.classList.add('has-bnav'); return () => document.body.classList.remove('has-bnav'); }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [loc.pathname]);

  const cerrarSesion = async () => {
    if (await confirmar({ titulo: '¿Cerrar sesión?', texto: 'Tendrás que volver a ingresar con tu correo y contraseña.', accion: 'Cerrar sesión' })) salir();
  };

  return (
    <div className="admin">
      <aside className="side">
        <div className="brand"><img src="/brand/sos-icono-app.svg" alt="" /><div>SOS Conductores<small>Panel de servicios</small></div></div>
        <Link to="/admin/servicios/nuevo" className="btn btn-pri new-btn"><Icon name="plus" size={18} strokeWidth={2.6} />Nuevo servicio</Link>
        <div className="sect">Gestión</div>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="nav-a"><Icon name={n.ic} size={19} />{n.label}</NavLink>
        ))}
        <button className="nav-a" style={{ border: 0, background: 'none', cursor: 'pointer', color: 'inherit', textAlign: 'left', width: '100%' }} onClick={notif.abrir}>
          <Icon name="bell" size={19} />Notificaciones{notif.noLeidas > 0 && <span className="badge red">{notif.noLeidas}</span>}
        </button>
        <div className="me">
          <Avatar nombre={user?.nombre} size={34} dark />
          <div className="grow"><div className="b truncate" style={{ color: '#fff', fontSize: 14 }}>{user?.nombre}</div><div className="xs truncate" style={{ color: '#8E8A82' }}>{user?.email}</div></div>
          <button className="icon-btn" onClick={cerrarSesion} aria-label="Cerrar sesión" title="Cerrar sesión"><Icon name="logout" size={18} /></button>
        </div>
      </aside>

      <header className="topbar">
        <Link to="/admin" className="brand"><img src="/brand/sos-icono-app.svg" alt="" /><span>SOS Panel</span></Link>
        <div className="row" style={{ gap: 4 }}>
          <Campana />
          <button className="icon-btn" onClick={cerrarSesion} aria-label="Cerrar sesión"><Avatar nombre={user?.nombre} size={30} /></button>
        </div>
      </header>

      <main className="main"><div className="page" key={loc.pathname}><Outlet /></div></main>

      <nav className="bnav" aria-label="Navegación">
        <NavLink to="/admin" end><Icon name="home" size={22} />Inicio</NavLink>
        <NavLink to="/admin/servicios" end><Icon name="list" size={22} />Servicios</NavLink>
        <Link to="/admin/servicios/nuevo" aria-label="Nuevo servicio"><span className="fab"><Icon name="plus" size={24} strokeWidth={2.6} /></span></Link>
        <NavLink to="/admin/conductores"><Icon name="users" size={22} />Conductores</NavLink>
        <button onClick={notif.abrir}><Icon name="bell" size={22} />Avisos{notif.noLeidas > 0 && <span className="badge red">{notif.noLeidas}</span>}</button>
      </nav>
    </div>
  );
}
