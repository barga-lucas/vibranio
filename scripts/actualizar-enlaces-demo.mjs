// Uso: node scripts/actualizar-enlaces-demo.mjs https://nombre.trycloudflare.com
// Genera sólo los tres accesos públicos. No publica ni guarda credenciales.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const base = process.argv[2];
if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(base ?? '')) {
  throw new Error('Indicá la URL HTTPS vigente de la demo, sin barra final.');
}
const root = new URL('../', import.meta.url);
for (const [folder, path, title, description] of [
  ['demo', '/web/', 'Vibranio · Demo del complejo', 'Conocé Vibranio: fútbol, gimnasio y bienestar.'],
  ['reservas', '/c/vibranio', 'Vibranio · Reservas y comunidad', 'Probá las reservas, los equipos y los torneos de Vibranio.'],
  ['panel', '/panel', 'Vibranio · Panel del dueño', 'Accedé al panel de demostración de Vibranio con tu usuario y contraseña.'],
]) {
  const dir = new URL(folder + '/', root);
  const destination = base + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description} Demostración con datos de ejemplo y pagos simulados.">
<meta property="og:type" content="website">
<meta http-equiv="refresh" content="0;url=${destination}">
<script>location.replace(${JSON.stringify(destination)});</script>
</head>
<body>
<h1>Vibranio · Club de Amigos</h1>
<p>Abriendo la demo… <a href="${destination}">Continuar a ${title}</a>.</p>
<p>Datos de ejemplo y pagos simulados: no se cobra dinero real.</p>
</body>
</html>
`);
  console.log(fileURLToPath(new URL('index.html', dir)));
}
