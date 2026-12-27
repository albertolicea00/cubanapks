// Se carga antes de pintar para que no parpadee el tema.
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
} catch { /* almacenamiento bloqueado: se usa el tema del sistema */ }
