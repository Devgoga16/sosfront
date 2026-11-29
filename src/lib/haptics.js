// Vibración corta en acciones clave (solo en celulares que la soportan)
export function vibrar(tipo = 'tap') {
  try {
    const patron = { tap: 8, ok: [12, 40, 18], error: [30, 50, 30] }[tipo] || 8;
    navigator.vibrate?.(patron);
  } catch { /* sin vibración */ }
}
