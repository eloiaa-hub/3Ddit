// Hace las imágenes de la página de presentación: node herramientas/portada.src.js carpeta
const path = require('path'), { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), sal = process.argv[2];
function piezasMuestra() {
  const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], forma = (n, r) => carga(n, { mat: [[r]], claras: [] }), ej = i => carga(EJ[i].n, deSVG(EJ[i].s));
  const ext = z => fija({ ...mod, op: 'ext', fondo: z }), rev = c => fija({ ...mod, eje: { t: 'v', c }, op: 'rev' }), mas = o => { const m = agrega(mod, o); solido(m, 120, true); fija(m); };
  const taza = () => {
    forma('Taza', rect(64, 74)); rev(0); mas({ k: 'canto', p: [32, -37, 0], r: 6, red: 1 }); mas({ k: 'vacia', p: [0, 37, 0], n: [0, 1, 0], g: 3.5 });
    const el = (a, b) => Array.from({ length: 72 }, (_, i) => [32 + a * Math.cos(i / 36 * Math.PI), b * Math.sin(i / 36 * Math.PI)]), pol = clip.difference([el(24, 25)], [el(15.5, 17)], [[[-99, -99], [30, -99], [30, 99], [-99, 99]]]);
    mas({ k: 'une', s: 1, pol: normaliza(pol), M: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, sim: true, z0: -5, z1: 5, k3: [1, 1, 1] });
  };
  return {
    taza, copa() { ej(1); rev(caja(dib.piezas).x0); }, columna() { forma('Columna', rect(38, 110)); ext(38); mas({ k: 'tuerce', u: [0, 1, 0], c: [0, 0, 19], l: 110, ang: 150 }); },
    placa() { ej(2); ext(16); mas({ k: 'canto', p: [0, 34, 16], r: 3, red: 1 }); },
    jarron() { forma('Jarrón', rect(56, 100)); rev(0); mas({ k: 'tira', p: [28, 40, 0], v: [22, 12, 0], R: 40, sx: 0 }); mas({ k: 'tira', p: [28, -14, 0], v: [-13, 0, 0], R: 34, sx: 0 }); },
    arco() { forma('Arco', rect(30, 130)); ext(26); mas({ k: 'dobla', u: [0, 1, 0], b: [1, 0, 0], c: [0, 0, 13], l: 130, ang: 150 }); }
  };
}
(async () => {
  const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), abre = async (idi, w, h) => { const p = await nav.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, colorScheme: 'light' }); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('file://' + path.resolve(__dirname, '../3Ddit.html') + '?idioma=' + idi); await p.evaluate(() => motor); await p.waitForTimeout(500); return p; };
  const g = await abre('es', 480, 360); await g.addStyleTag({ content: 'header,footer,#vista,#aviso,#medidas,#triedro{display:none!important}' }); await g.waitForTimeout(300);
  for (const n of ['taza', 'copa', 'columna', 'placa', 'jarron', 'arco']) { await g.evaluate(`(${piezasMuestra})()[${JSON.stringify(n)}]()`); await g.evaluate(() => { M.eje.visible = false; ve({ ...encuadre(false), th: .62, ph: .42 }, true); C.d *= .92; }); await g.waitForTimeout(400); await g.screenshot({ path: path.join(sal, n + '.png') }); console.log(n, await g.evaluate(() => mod.ops.length + ' ' + document.getElementById('medidas').textContent)); }
  for (const i of ['es', 'va']) {
    const p = await abre(i, 1200, 675); await p.evaluate(`(${piezasMuestra})().jarron()`); await p.evaluate(() => { M.eje.visible = false; deformar = simetria = true; pinta(); }); await p.waitForTimeout(500); await p.evaluate(() => { ve({ ...encuadre(false), th: .3, ph: .3 }, true); C.d *= 1.2; coloca(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = cajaPx(mod), q = [b.x1 - 12, b.y0 + 40]; empieza(q); clearTimeout(tr.reloj); for (let i = 1; i < 12; i++) sigue([q[0] + i * 7, q[1] - i * 3]); }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(sal, 'portada' + (i === 'va' ? '-va' : '') + '.png') });
  }
  await nav.close();
})();
