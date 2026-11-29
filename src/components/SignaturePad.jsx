import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

// Panel de firma con el dedo o el mouse. Expone: isEmpty(), clear(), toDataURL()
const SignaturePad = forwardRef(function SignaturePad({ onChange }, ref) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const last = useRef(null);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = canvasRef.current;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const { width, height } = c.getBoundingClientRect();
      const prev = empty ? null : c.toDataURL();
      c.width = width * ratio;
      c.height = height * ratio;
      const ctx = c.getContext('2d');
      ctx.scale(ratio, ratio);
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#151514';
      if (prev) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, width, height); img.src = prev; }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e) => {
    if (drawing.current) return; // ignora un segundo dedo
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = e.pointerId;
    last.current = pos(e);
  };
  const move = (e) => {
    if (drawing.current !== e.pointerId) return;
    const ctx = canvasRef.current.getContext('2d');
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    if (empty) { setEmpty(false); onChange?.(false); }
  };
  const up = (e) => { if (drawing.current === e.pointerId) drawing.current = false; };

  useImperativeHandle(ref, () => ({
    isEmpty: () => empty,
    clear: () => {
      const c = canvasRef.current;
      c.getContext('2d').clearRect(0, 0, c.width, c.height);
      setEmpty(true);
      onChange?.(true);
    },
    // PNG con fondo blanco para el acta
    toDataURL: () => {
      const c = canvasRef.current;
      const out = document.createElement('canvas');
      out.width = c.width; out.height = c.height;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(c, 0, 0);
      return out.toDataURL('image/png');
    },
  }), [empty, onChange]);

  return (
    <div className="sig">
      <div className="baseline" aria-hidden="true" />
      <canvas ref={canvasRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Área de firma" />
      {empty && <div className="ph"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>Firma aquí con el dedo</div>}
    </div>
  );
});

export default SignaturePad;
