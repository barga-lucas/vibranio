// La configuración se genera al verificar el servidor o la sirve Canchero al alojar /web/.
// Sin conexión configurada, conservamos la solicitud por WhatsApp y sus aclaraciones.
export function validarConexion(datos, origen = location.origin) {
  if (!datos || datos.version !== 1 || datos.slug !== 'vibranio' ||
      !['simulado', 'mercadopago'].includes(datos.pagos) || typeof datos.reservasHabilitadas !== 'boolean') return null;
  const enlaces = {};
  const rutas = {
    reservas: '/c/vibranio#turnos', vaquita: '/c/vibranio?vaquita=1#turnos',
    comunidad: '/c/vibranio#comunidad', equipo: '/c/vibranio/mi-equipo',
    rivales: '/c/vibranio/partidos', torneos: '/c/vibranio/torneos',
    ranking: '/c/vibranio/ranking', panel: '/panel', gimnasio: '/c/vibranio/gimnasio',
  };
  let servidor;
  for (const [nombre, ruta] of Object.entries(rutas)) {
    if (!datos.enlaces?.[nombre]) continue;
    let url;
    try { url = new URL(datos.enlaces[nombre], origen); } catch { return null; }
    if (url.username || url.password ||
        !(url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))) ||
        url.pathname + url.search + url.hash !== ruta || (servidor && servidor !== url.origin)) return null;
    servidor = url.origin;
    enlaces[nombre] = url.href;
  }
  if (!enlaces.reservas || !enlaces.vaquita || !enlaces.panel) return null;
  if (datos.gimnasioHabilitado === true && !enlaces.gimnasio) return null;
  return { ...datos, enlaces };
}

async function conectar() {
  let datos;
  try {
    const respuesta = await fetch(new URL('./canchero-config.json', import.meta.url), { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (!respuesta.ok) return;
    datos = validarConexion(await respuesta.json());
  } catch { return; }
  if (!datos) return;
  if (datos.gimnasioHabilitado === true && datos.enlaces.gimnasio) {
    for (const enlace of document.querySelectorAll('[data-gimnasio-url]')) {
      enlace.href = datos.enlaces.gimnasio;
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
    }
    for (const zona of document.querySelectorAll('[data-gimnasio-online]')) zona.hidden = false;
    for (const zona of document.querySelectorAll('[data-gimnasio-solicitud]')) zona.hidden = true;
    for (const aviso of document.querySelectorAll('[data-gimnasio-intro]')) aviso.textContent = 'Consultá las clases disponibles y gestioná tus reservas desde la agenda del gimnasio.';
    for (const acceso of document.querySelectorAll('[data-gimnasio-salto]')) {
      acceso.href = '#agenda-online';
      acceso.textContent = 'Ir a la agenda del gimnasio';
    }
    for (const aviso of document.querySelectorAll('[data-gimnasio-estado]')) aviso.textContent = datos.pagos === 'simulado'
      ? 'Agenda de demostración: clases y abonos de prueba. No se reserva un lugar real.'
      : 'Ingresá con tu cuenta de alumno para reservar clases y consultar tu abono.';
  }
  for (const enlace of document.querySelectorAll('[data-canchero]')) {
    const destino = datos.enlaces[enlace.dataset.canchero];
    if (!destino) { enlace.hidden = true; continue; }
    enlace.href = destino;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
  }
  if (datos.reservasHabilitadas) {
    for (const titulo of document.querySelectorAll('[data-reservas-titulo]')) titulo.textContent = datos.pagos === 'simulado' ? 'Probá la reserva de cancha.' : 'Reservá tu cancha.';
    const reservas = new URL(datos.enlaces.reservas);
    reservas.hash = '';
    for (const enlace of document.querySelectorAll('[data-reservas-url]')) {
      enlace.href = reservas.href;
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
    }
  }
  for (const zona of document.querySelectorAll('[data-canchero-conectado]')) zona.hidden = false;
  for (const zona of document.querySelectorAll('[data-canchero-solo-reservas]')) zona.hidden = !datos.reservasHabilitadas;
  for (const zona of document.querySelectorAll('[data-canchero-sin-conexion]')) zona.hidden = true;
  for (const aviso of document.querySelectorAll('[data-canchero-estado]')) {
    aviso.textContent = datos.pagos === 'simulado'
      ? 'Demo de Canchero: las reservas son de prueba y los pagos son simulados. No se guarda un turno real en el complejo.'
      : datos.reservasHabilitadas
        ? 'Consultá disponibilidad y reservá en Canchero. La confirmación y las condiciones aparecen antes de finalizar.'
        : 'El cobro online todavía no está habilitado. Coordiná tu turno por WhatsApp; podés acceder a la comunidad.';
  }
  if (datos.reservasHabilitadas) {
    for (const zona of document.querySelectorAll('[data-canchero-solicitud]')) zona.hidden = true;
  } else {
    for (const enlace of document.querySelectorAll('[data-canchero="reservas"], [data-canchero="vaquita"]')) enlace.hidden = true;
  }
}

if (typeof document !== 'undefined') conectar();
