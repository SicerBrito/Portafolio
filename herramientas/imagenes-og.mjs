// Genera public/og/*.png: la vista previa de cada página al compartirla (1200 × 630).
// Uso: node herramientas/imagenes-og.mjs   (necesita Chrome; otra ruta con la variable CHROME)
// Las torres son los commits de contenido/pulso.ts: en la portada, todos; en un mundo, los suyos.
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const { PULSO } = await import(pathToFileURL(join(RAIZ, 'src/app/contenido/pulso.ts')).href);
const { PROYECTOS, SELLO_AUTORIA } = await import(pathToFileURL(join(RAIZ, 'src/app/contenido/proyectos.ts')).href);
const archivo = (ruta) => pathToFileURL(join(RAIZ, 'public', ruta)).href;

const paginas = [
  { nombre: 'inicio', titulo: 'Llevo software de la <u>idea</u> a <u>producción</u>.', rotulo: 'Sicer Brito · Full Stack .NET y Angular', foto: true },
  { nombre: 'en', titulo: 'I take software from <u>idea</u> to <u>production</u>.', rotulo: 'Sicer Brito · Full Stack .NET & Angular', foto: true },
  { nombre: 'servicios', titulo: 'Servicios para <u>empresas</u>', rotulo: 'Facturación · Pagos · WhatsApp · IA', foto: true },
  ...PROYECTOS.map((p) => ({ nombre: p.id, titulo: p.nombre, rotulo: `${SELLO_AUTORIA.es[p.autoria]} · ${p.periodo}`, proyecto: p })),
];

function torres(soloId) {
  const de = (m) => PROYECTOS.filter((p) => (!soloId || p.id === soloId) && m.commits[p.id]).map((p) => [p.color, m.commits[p.id]]);
  const suma = (pisos) => pisos.reduce((s, [, n]) => s + n, 0);
  const maximo = Math.max(...PULSO.map((m) => suma(de(m))));
  return PULSO.map((m) => {
    const pisos = de(m);
    return `<div class="t" style="height:${(suma(pisos) / maximo) * 100}%">${pisos.map(([c, n]) => `<i style="flex-grow:${n};background-color:${c}"></i>`).join('')}</div>`;
  }).join('');
}

const html = (p) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:800;src:url(${archivo('fuentes/barlow-condensed-800.woff2')})}
@font-face{font-family:M;src:url(${archivo('fuentes/ibm-plex-mono-400.woff2')})}
*{box-sizing:border-box;margin:0}
body{position:relative;width:1200px;height:630px;overflow:hidden;color:#f1eefc;
 background:radial-gradient(70% 90% at 90% 20%,${p.proyecto?.color ?? '#5b3fc0'}55,transparent 70%),#07050d}
.torres{position:absolute;inset:auto 0 0;height:${p.proyecto ? 300 : 230}px;display:flex;align-items:flex-end;gap:8px;padding:0 64px;opacity:.9}
.t{flex:1;display:flex;flex-direction:column-reverse}
.t i{flex-basis:0;min-height:2px;background-image:repeating-linear-gradient(to top,transparent 0 9px,#07050d99 9px 12px)}
.velo{position:absolute;inset:0;background:linear-gradient(180deg,#07050d00 55%,#07050d66)}
main{position:absolute;inset:56px 64px auto;display:grid;gap:26px;max-width:${p.foto ? 720 : 1072}px}
p{font:26px M;letter-spacing:.02em;color:#aaaaff}
h1{font:800 ${p.proyecto ? (p.titulo.length > 12 ? 172 : 230) : 104}px/${p.proyecto ? 0.92 : 1.04} B;text-transform:uppercase}
u{text-decoration-color:#8b5ffc;text-decoration-thickness:.1em;text-underline-offset:.06em}
b{position:absolute;right:64px;top:56px;font:800 34px B;letter-spacing:.04em;text-transform:uppercase}
img{position:absolute;right:56px;top:36px;width:360px;filter:grayscale(1) contrast(1.1)}
</style><div class="torres">${torres(p.proyecto?.id)}</div><div class="velo"></div>
${p.foto ? `<img src="${archivo('img/retrato-sicer.webp')}">` : '<b>Sicer Brito</b>'}
<main><p>${p.rotulo}</p><h1>${p.titulo}</h1></main>`;

const temporal = await mkdtemp(join(tmpdir(), 'og-'));
try {
  await Promise.all(
    paginas.map(async (p) => {
      const fuente = join(temporal, `${p.nombre}.html`);
      await writeFile(fuente, html(p));
      await promisify(execFile)(CHROME, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
        `--user-data-dir=${join(temporal, `perfil-${p.nombre}`)}`,
        '--window-size=1200,630', '--virtual-time-budget=2000',
        `--screenshot=${join(RAIZ, 'public/og', `${p.nombre}.png`)}`,
        pathToFileURL(fuente).href,
      ]);
      console.log(p.nombre);
    }),
  );
} finally {
  await rm(temporal, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
