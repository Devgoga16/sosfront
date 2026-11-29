import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './lib/auth.jsx';
import { NotificacionesProvider } from './components/Notificaciones.jsx';
import Login from './pages/Login.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Servicios from './pages/admin/Servicios.jsx';
import ServicioForm from './pages/admin/ServicioForm.jsx';
import ServicioDetalle from './pages/admin/ServicioDetalle.jsx';
import Conductores from './pages/admin/Conductores.jsx';
import ConductorLayout from './components/ConductorLayout.jsx';
import MisServicios from './pages/conductor/MisServicios.jsx';
import ServicioConductor from './pages/conductor/ServicioConductor.jsx';
import Inspeccion from './pages/conductor/Inspeccion.jsx';
import Conformidad from './pages/conductor/Conformidad.jsx';

function Cargando() {
  return <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><img src="/brand/sos-icono-app.svg" alt="" width="56" style={{ borderRadius: 16, animation: 'pop 500ms var(--ease) both' }} /></div>;
}

function Protegida({ rol, children }) {
  const { user, cargando } = useAuth();
  if (cargando) return <Cargando />;
  if (!user) return <Navigate to="/login" replace />;
  if (rol && user.rol !== rol) return <Navigate to={user.rol === 'admin' ? '/admin' : '/conductor'} replace />;
  return <NotificacionesProvider>{children}</NotificacionesProvider>;
}

function Inicio() {
  const { user, cargando } = useAuth();
  if (cargando) return <Cargando />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.rol === 'admin' ? '/admin' : '/conductor'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<Protegida rol="admin"><AdminLayout /></Protegida>}>
        <Route index element={<Dashboard />} />
        <Route path="servicios" element={<Servicios />} />
        <Route path="servicios/nuevo" element={<ServicioForm />} />
        <Route path="servicios/:id" element={<ServicioDetalle />} />
        <Route path="servicios/:id/editar" element={<ServicioForm />} />
        <Route path="conductores" element={<Conductores />} />
      </Route>

      <Route path="/conductor" element={<Protegida rol="conductor"><ConductorLayout /></Protegida>}>
        <Route index element={<MisServicios />} />
        <Route path="servicios/:id" element={<ServicioConductor />} />
        <Route path="servicios/:id/inspeccion/:tipo" element={<Inspeccion />} />
        <Route path="servicios/:id/conformidad" element={<Conformidad />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
