import { useState } from 'react';
import { subirImagen } from '../lib/api.js';

// Reduce la foto antes de subirla (máx. 1600 px, JPEG) para ahorrar datos móviles
async function comprimir(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1600;
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
    return blob ? new File([blob], 'foto.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

export default function PhotoUploader({ fotos, onChange, max = 12 }) {
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState('');

  async function elegir(e) {
    const files = [...(e.target.files || [])].slice(0, max - fotos.length);
    e.target.value = '';
    if (!files.length) return;
    setError('');
    setSubiendo((n) => n + files.length);
    const nuevas = [];
    for (const f of files) {
      try { nuevas.push(await subirImagen(await comprimir(f))); }
      catch (err) { setError(err.message); }
      finally { setSubiendo((n) => n - 1); }
    }
    onChange((prev) => [...prev, ...nuevas]);
  }

  return (
    <div className="stack-sm">
      <div className="photos">
        {fotos.map((u) => (
          <div className="photo" key={u}>
            <img src={u} alt="Foto del vehículo" loading="lazy" />
            <button type="button" className="x" aria-label="Quitar foto" onClick={() => onChange((prev) => prev.filter((x) => x !== u))}>×</button>
          </div>
        ))}
        {Array.from({ length: subiendo }).map((_, i) => <div className="photo" key={`s${i}`}><div className="spinner" style={{ margin: '38% auto' }} /></div>)}
        {fotos.length + subiendo < max && (
          <label className="photo-add">
            <span>+ Foto</span>
            <input type="file" accept="image/*" capture="environment" multiple onChange={elegir} />
          </label>
        )}
      </div>
      {error && <div className="alert alert-err">{error}</div>}
    </div>
  );
}

export function PhotoGrid({ fotos = [] }) {
  if (!fotos.length) return <p className="muted small">Sin fotos</p>;
  return (
    <div className="photos">
      {fotos.map((u) => (
        <a className="photo" key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="Foto del vehículo" loading="lazy" /></a>
      ))}
    </div>
  );
}
