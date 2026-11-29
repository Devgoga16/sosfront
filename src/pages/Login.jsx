import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth.jsx';
import { ErrorMsg, Field } from '../components/ui.jsx';

export default function Login() {
  const { user, entrar } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (user) return <Navigate to={user.rol === 'admin' ? '/admin' : '/conductor'} replace />;

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const u = await entrar(email, password);
      nav(u.rol === 'admin' ? '/admin' : '/conductor', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <div className="login-art">
        <img src="/brand/sos-fondo-oscuro.svg" alt="SOS Conductores" />
        <h1>Cada servicio, de la asignación a la <em>conformidad</em>.</h1>
        <p className="small" style={{ color: '#9A9A95' }}>Plataforma de servicios · SOS Conductores</p>
      </div>
      <div className="login-form">
        <form className="stack" onSubmit={submit}>
          <div>
            <h1>Iniciar sesión</h1>
            <p className="muted mt" style={{ marginTop: 6 }}>Administradores y conductores.</p>
          </div>
          <ErrorMsg error={error} />
          <Field label="Correo">
            <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Contraseña">
            <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <button className="btn btn-pri btn-lg" disabled={enviando}>{enviando ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
      </div>
    </div>
  );
}
