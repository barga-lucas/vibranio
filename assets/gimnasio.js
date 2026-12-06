const form = document.querySelector('#gym-form');
const field = (id) => document.getElementById(id);
const plans = { '8': '8 clases · $45.000', '12': '12 clases · $50.000', '24': '24 clases · $55.000', comunidad: 'Pase libre Comunidad VibraGym · $50.000', actual: 'Ya tengo un plan', consulta: 'Quiero consultar antes de elegir' };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const selectedDate = () => new Date(`${field('fecha').value}T12:00:00-03:00`);
const showError = (id, message) => { field(id).setCustomValidity(message); field(`${id}-error`).textContent = message; field(id).setAttribute('aria-invalid', String(!!message)); };
const validateDate = () => {
  const date = field('fecha');
  date.min = today();
  const day = selectedDate().getUTCDay();
  const start = day === 6 ? '09:00' : '07:00';
  const end = day === 6 ? '13:00' : '21:00';
  field('hora').min = start;
  field('hora').max = day === 6 ? '12:59' : '20:59';
  field('hora-help').textContent = day === 0 ? 'Los domingos el gimnasio está cerrado.' : `Hora preferida entre las ${start} y las ${end}. El gimnasio confirma la duración.`;
  showError('fecha', date.value && date.value < today() ? 'Elegí hoy o una fecha futura.' : day === 0 ? 'Los domingos está cerrado. Elegí de lunes a sábado.' : '');
  const hour = field('hora').value;
  const past = date.value && hour && Date.parse(`${date.value}T${hour}:00-03:00`) <= Date.now();
  showError('hora', past ? 'Ese horario ya pasó. Elegí una hora futura.' : hour && (hour < start || hour >= end) ? `Elegí una hora desde las ${start} y anterior a las ${end}.` : '');
};
field('fecha').min = today();
form.hidden = false;
field('plan').addEventListener('change', () => {
  const community = field('plan').value === 'comunidad';
  field('community-field').hidden = !community;
  field('comunidad').required = community;
  if (!community) field('comunidad').checked = false;
});
field('fecha').addEventListener('change', validateDate);
field('hora').addEventListener('input', validateDate);
field('nombre').addEventListener('input', () => showError('nombre', ''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  validateDate();
  const name = field('nombre').value.trim();
  showError('nombre', name ? '' : 'Escribí tu nombre y apellido.');
  if (!form.reportValidity()) return;
  const date = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate());
  const text = [
    'Hola Vibra Gym, quiero solicitar un turno.',
    `Nombre: ${name}`,
    `Plan: ${plans[field('plan').value]}`,
    ...(['8', '12', '24', 'comunidad'].includes(field('plan').value) ? ['Valores de referencia del flyer de diciembre.'] : []),
    `Actividad: ${field('actividad').value}`,
    `Día preferido: ${date}`,
    `Hora preferida: ${field('hora').value}`,
    ...(field('comunidad').checked ? ['Soy parte de Comunidad VibraGym; quisiera confirmar el beneficio.'] : []),
    ...(field('nota').value.trim() ? [`Consulta: ${field('nota').value.trim()}`] : []),
    '¿Me confirman disponibilidad, duración de la clase y condiciones del plan?',
  ].join('\n');
  field('summary-text').textContent = text;
  field('whatsapp-send').href = `https://wa.me/5493364354009?text=${encodeURIComponent(text)}`;
  form.hidden = true;
  field('summary').hidden = false;
  field('summary').focus();
});
field('edit-request').addEventListener('click', () => {
  field('summary').hidden = true;
  form.hidden = false;
  field('nombre').focus();
});
