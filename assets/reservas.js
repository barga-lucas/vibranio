const CANCHAS = {
  f5: { nombre: 'F5 descubierta', precio: 53000 },
  f6: { nombre: 'F6 techada', precio: 78000 },
};
const SENA_PCT = 30;
const WHATSAPP = '5493364575892';

const form = document.querySelector('#reserva-form');
const resumen = document.querySelector('#resumen');
const resumenFinal = document.querySelector('#resumen-final');
const resumenTexto = document.querySelector('#resumen-texto');
const campo = (id) => document.getElementById(id);

const hoy = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const fechaElegida = () => new Date(`${campo('reserva-fecha').value}T12:00:00-03:00`);
const pesos = (valor) => `$${valor.toLocaleString('es-AR')}`;
const mostrarError = (id, mensaje) => {
  campo(id).setCustomValidity(mensaje);
  campo(`${id}-error`).textContent = mensaje;
  campo(id).setAttribute('aria-invalid', String(!!mensaje));
};

for (let hora = 9; hora <= 23; hora++) {
  const opcion = document.createElement('option');
  opcion.value = `${String(hora).padStart(2, '0')}:00`;
  opcion.textContent = `${String(hora).padStart(2, '0')}:00`;
  campo('reserva-hora').append(opcion);
}

const actualizarResumen = () => {
  const cancha = CANCHAS[campo('reserva-cancha').value];
  const fecha = campo('reserva-fecha').value;
  const hora = campo('reserva-hora').value;
  if (!cancha || !fecha || !hora) {
    resumen.textContent = 'Elegí cancha, día y horario para ver el total y la seña.';
    return;
  }
  const sena = Math.round((cancha.precio * SENA_PCT) / 100);
  const saldo = cancha.precio - sena;
  const dia = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fechaElegida());
  resumen.textContent =
    `${cancha.nombre} · ${dia} a las ${hora}\n` +
    `Total del turno: ${pesos(cancha.precio)} · Seña ${SENA_PCT} %: ${pesos(sena)} · Saldo en cancha: ${pesos(saldo)}`;
};

const validar = () => {
  const fecha = campo('reserva-fecha');
  const hora = campo('reserva-hora');
  fecha.min = hoy();

  mostrarError(
    'reserva-fecha',
    fecha.value && fecha.value < hoy() ? 'Elegí hoy o una fecha futura.' : '',
  );

  let mensajeHora = '';
  if (fecha.value && hora.value && fecha.value === hoy() &&
      Date.parse(`${fecha.value}T${hora.value}:00-03:00`) <= Date.now()) {
    mensajeHora = 'Ese horario ya pasó. Elegí uno más tarde.';
  } else if (campo('reserva-cancha').value && !hora.value) {
    mensajeHora = 'Elegí un horario preferido.';
  }
  hora.setCustomValidity(mensajeHora);
  campo('reserva-hora-help').textContent =
    mensajeHora || 'Turnos de 60 minutos, todos los días de 9 a 00 h.';

  actualizarResumen();
};

campo('reserva-fecha').min = hoy();
form.hidden = false;

campo('reserva-cancha').addEventListener('change', validar);
campo('reserva-fecha').addEventListener('change', validar);
campo('reserva-hora').addEventListener('change', validar);
campo('reserva-nombre').addEventListener('input', () => mostrarError('reserva-nombre', ''));

form.addEventListener('submit', (event) => {
  event.preventDefault();
  validar();
  const nombre = campo('reserva-nombre').value.trim();
  mostrarError('reserva-nombre', nombre ? '' : 'Escribí tu nombre y apellido.');
  if (!form.reportValidity()) return;

  const cancha = CANCHAS[campo('reserva-cancha').value];
  const sena = Math.round((cancha.precio * SENA_PCT) / 100);
  const saldo = cancha.precio - sena;
  const dia = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fechaElegida());
  const texto = [
    'Hola Vibranio, quiero solicitar un turno de fútbol.',
    `Nombre: ${nombre}`,
    `Cancha: ${cancha.nombre}`,
    `Día preferido: ${dia}`,
    `Horario preferido: ${campo('reserva-hora').value}`,
    `Total del turno: ${pesos(cancha.precio)}`,
    `Seña (${SENA_PCT} %): ${pesos(sena)} · Saldo en cancha: ${pesos(saldo)}`,
    ...(campo('reserva-nota').value.trim() ? [`Comentario: ${campo('reserva-nota').value.trim()}`] : []),
    '¿Me confirman disponibilidad y forma de pago? Entiendo que la reserva queda sujeta a confirmación.',
  ].join('\n');

  resumenTexto.textContent = texto;
  campo('enviar-whatsapp').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  form.hidden = true;
  resumenFinal.hidden = false;
  resumenFinal.focus();
});

campo('editar-solicitud').addEventListener('click', () => {
  resumenFinal.hidden = true;
  form.hidden = false;
  campo('reserva-nombre').focus();
});
