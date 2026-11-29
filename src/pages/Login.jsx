import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorMsg, Field } from '../components/ui.jsx';
import { vibrar } from '../lib/haptics.js';

export default function Login() {
  const { user, entrar } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (user) return <Navigate to={user.rol === 'admin' ? '/admin' : '/conductor'} replace />;

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const u = await entrar(email, password);
      vibrar('ok');
      nav(u.rol === 'admin' ? '/admin' : '/conductor', { replace: true });
    } catch (err) {
      vibrar('error');
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <div className="login-art">
        <img src="/brand/sos-fondo-oscuro.svg" alt="SOS Conductores" />
        <div>
          <h1 className="page">Cada servicio, de la asignación a la <em>conformidad</em>.</h1>
          <div className="login-feats stagger">
            <div><span className="ic"><Icon name="calendar" size={17} /></span>Crea y asigna servicios en segundos</div>
            <div><span className="ic"><Icon name="camera" size={17} /></span>Inspección con fotos y diagrama de daños</div>
            <div><span className="ic"><Icon name="edit" size={17} /></span>Firma digital y acta en PDF al cliente</div>
          </div>
        </div>
        <p className="small" style={{ color: '#7E7A72', position: 'relative' }}>© {new Date().getFullYear()} SOS Conductores · Lima, Perú</p>
      </div>
      <div className="login-form">
        <form className="stack page" onSubmit={submit}>
          <div>
            <h1>Iniciar sesión</h1>
            <p className="muted" style={{ marginTop: 6 }}>Para administradores y conductores.</p>
          </div>
          <ErrorMsg error={error} />
          <Field label="Correo">
            <div className="input-ic"><span className="ic"><Icon name="user" size={18} /></span>
              <input className="input" type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tu@correo.com" /></div>
          </Field>
          <Field label="Contraseña">
            <div className="input-ic"><span className="ic"><Icon name="shield" size={18} /></span>
              <input className="input" type={ver ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ paddingRight: 70 }} />
              <button type="button" className="btn btn-sm btn-ghost" style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }} onClick={() => setVer((v) => !v)}>{ver ? 'Ocultar' : 'Ver'}</button>
            </div>
          </Field>
          <button className="btn btn-pri btn-lg btn-block" disabled={enviando}>{enviando ? <div className="spinner" /> : null}{enviando ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
      </div>
    </div>
  );
}
