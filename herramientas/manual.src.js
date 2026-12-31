// Graba las animaciones del manual con la propia aplicación: [IDIOMA=va] node herramientas/manual.src.js carpeta [nombre...]
// Deja los fotogramas en la carpeta; herramientas/manual.py los convierte en manual/img/*.webp
const fs = require('fs'), path = require('path'), { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const sal = process.argv[2], idi = process.env.IDIOMA || 'es', solo = process.argv.slice(3), raiz = 'file://' + path.resolve(__dirname, '../3Ddit.html') + '?idioma=' + idi;

// Todo esto se ejecuta dentro de la página, con sus propias funciones y variables.
function guion() {
  const cl = [...Array(5)].map(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;opacity:0'; d.innerHTML = '<svg width="110" height="150" viewBox="-30 -30 110 150" style="position:absolute;left:-30px;top:-30px;overflow:visible"><circle class="o" r="21" fill="#c2127a" opacity=".25"/><g transform="rotate(-24)" stroke="#7a4b32" stroke-width="2.200" stroke-linejoin="round"><path d="M-13 98V10a13 13 0 0 1 26 0V98" fill="#f2c4a3"/><path d="M-7.500 13V7a7.500 7.500 0 0 1 15 0V13Q0 17-7.500 13Z" fill="#ffe9dc" stroke-width="1.500"/><path d="M-7 42q7 4 14 0M-6 47q6 3 12 0" fill="none" stroke-width="1.500"/></g></svg>'; document.body.append(d); return d; });
  const pon = (i, p, o, baja) => { const d = cl[i], r = zona.getBoundingClientRect(), k = baja ? 0 : 1; d.style.opacity = o; d.style.transform = `translate(${p[0] + r.left + 9 * k}px,${p[1] + r.top + 12 * k}px)`; d.querySelector('.o').style.display = baja ? '' : 'none'; };
  const ev = (t, i, p) => { const r = zona.getBoundingClientRect(); zona.dispatchEvent(new PointerEvent(t, { pointerId: i + 1, pointerType: 'touch', isPrimary: !i, button: 0, buttons: 1, clientX: p[0] + r.left, clientY: p[1] + r.top, bubbles: true })); };
  const suave = t => .65 * t + .35 * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
  function* espera(n) { for (let i = 0; i < n; i++) yield; }
  // f: un recorrido por dedo. n: fotogramas. quieto: fotogramas pulsando antes de mover.
  function* traza(f, n = 20, quieto = 0) {
    f = [].concat(f); for (let k = 1; k < 4; k++) { f.forEach((g, i) => pon(i, g(0), k / 3, false)); yield; }
    f.forEach((g, i) => { ev('pointerdown', i, g(0)); pon(i, g(0), 1, true); }); yield* espera(quieto);
    let ant = 0; for (let k = 1; k <= n; k++) { const u = suave(k / n); for (let s = 1; s <= 4; s++) f.forEach((g, i) => ev('pointermove', i, g(ant + (u - ant) * s / 4))); ant = u; f.forEach((g, i) => pon(i, g(u), 1, true)); if (k === n) window.__poster = true; yield; }
    yield* espera(3); f.forEach((g, i) => { ev('pointerup', i, g(1)); pon(i, g(1), .8, false); }); yield; f.forEach((g, i) => pon(i, g(1), .35, false)); yield; f.forEach((g, i) => pon(i, g(1), 0, false)); yield;
  }
  function* toque(p, veces = 1) { for (let k = 1; k < 5; k++) { pon(0, p, k / 4, false); yield; } for (let v = 0; v < veces; v++) { ev('pointerdown', 0, p); pon(0, p, 1, true); if (v === veces - 1) window.__poster = true; yield; yield; ev('pointerup', 0, p); pon(0, p, 1, false); yield; yield; } pon(0, p, .4, false); yield; pon(0, p, 0, false); yield; }
  function* mantiene(p) { for (let k = 1; k < 5; k++) { pon(0, p, k / 4, false); yield; } ev('pointerdown', 0, p); pon(0, p, 1, true); yield* espera(6); window.__poster = true; yield* espera(6); ev('pointerup', 0, p); pon(0, p, .5, false); yield; pon(0, p, 0, false); yield; }
  function* boton(b) { const r = b.getBoundingClientRect(), z = zona.getBoundingClientRect(), p = [r.left + r.width / 2 - z.left, r.top + r.height / 2 - z.top]; for (let k = 1; k < 5; k++) { pon(0, p, k / 4, false); yield; } pon(0, p, 1, true); yield; yield; b.click(); yield; pon(0, p, .4, false); yield; pon(0, p, 0, false); yield; }
  const L = (...v) => t => { const n = v.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return [0, 1].map(k => v[i][k] + (v[i + 1][k] - v[i][k]) * f); };
  const O = (x, y, r, a = -90, g = 360) => t => [x + r * Math.cos((a + g * t) * RAD), y + r * Math.sin((a + g * t) * RAD)];
  const B = () => { coloca(); const b = cajaPx(mod); return { ...b, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2 }; };
  // Punto en pantalla de una dirección de la pieza: 0 0 es el centro, 1 el borde.
  const en = (x, y, z) => { coloca(); const [a, b] = cota3(mod); return px([x, y, z].map((v, i) => (a[i] + b[i]) / 2 + v * (b[i] - a[i]) / 2)); };
  const forma = (n, ...rs) => carga(n, { mat: clip.union(...rs.map(r => [r])), claras: [] }), rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], ej = i => carga(EJ[i].n, deSVG(EJ[i].s));
  const tresYa = () => { ve({ ...encuadre(false), th: .62, ph: .42 }, true); C.d *= 1.25; };
  const ext = z => { fija({ ...mod, op: 'ext', fondo: z }); tresYa(); }, rev = (c = 0, ang = 360) => { fija({ ...mod, eje: { t: 'v', c }, op: 'rev', ang }); tresYa(); };
  const bloque = () => { forma('Bloque', rect(80, 60)); ext(40); }, columna = () => { forma('Columna', rect(34, 110)); ext(34); }, cil = () => { forma('Vaso', rect(70, 90)); rev(); };
  const def = () => { deformar = true; pinta(); }, eje3 = () => { ejes = true; pinta(); }, bt = t => [...document.querySelectorAll('footer button')].find(b => b.textContent.includes(tx(t))), mudo = () => di('');
  const G = {
    'dibujar-figuras': { todo: 1, pre() { ej(2); abrePluma({ nuevo: true }); }, *ir() { yield* traza(L([W / 2 - 110, H / 2 - 80], [W / 2 + 110, H / 2 - 80], [W / 2 + 110, H / 2 + 80], [W / 2 - 110, H / 2 + 80], [W / 2 - 110, H / 2 - 80]), 30); yield* espera(8); yield* traza(O(W / 2, H / 2, 45), 22); yield* espera(8); yield* boton(bt('Pasar a 3D')); yield* espera(8); } },
    'dibujar-lineas': { pre() { ej(2); abrePluma({ nuevo: true }); }, *ir() { const a = [W / 2 - 100, H / 2 + 70], b = [W / 2 + 100, H / 2 + 70], c = [W / 2 + 100, H / 2 - 20]; yield* traza(L(a, b), 13); yield* espera(3); yield* traza(L(b, c), 10); yield* espera(3); yield* traza(t => [W / 2 + 100 * Math.cos(t * Math.PI), H / 2 - 20 - 90 * Math.sin(t * Math.PI)], 18); yield* espera(3); yield* traza(L([W / 2 - 100, H / 2 - 20], a), 10); yield* espera(10); } },
    'quitar-pieza': { pre() { ej(0); }, *ir() { const c = caja([piezas(mod)[1] || piezas(mod)[0]]), p = px([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, 0]); yield* mantiene(p); yield* espera(14); yield* mantiene(p); yield* espera(8); } },
    'revolucion-eje': { pre() { ej(1); }, *ir() { const b = B(); yield* toque([b.x0 + 1, b.y0 - 18]); yield* espera(6); yield* toque([b.x0 + 1, b.y1 + 14]); yield* espera(10); yield* traza(O(W / 2, H / 2, 105), 26); yield* espera(14); } },
    'eje-inclinado': { pre() { forma('Chapa', rect(70, 24)); C.d *= 1.25; }, *ir() { const b = B(); yield* toque([b.x0 + 8, b.y0 - 36]); yield* espera(6); yield* toque([b.x1 + 10, b.y0 - 8]); yield* espera(10); yield* traza(O(W / 2, H / 2, 105), 26); yield* espera(14); } },
    'revolucion-abierta': { pre() { ej(1); fija({ ...mod, eje: { t: 'v', c: caja(dib.piezas).x0 } }); }, *ir() { yield* traza(O(W / 2, H / 2, 105, -90, 235), 26); yield* espera(14); } },
    'extrusion': { pre() { ej(0); }, *ir() { const b = B(); yield* traza(L([b.x1 - 30, b.y0 + 60], [Math.min(W - 12, b.x1 + 75), b.y0 - 28]), 24); yield* espera(14); } },
    'escala-dibujo': { pre() { ej(2); C.d *= 1.5; }, *ir() { const b = B(); yield* traza(L([b.x1 + 14, b.cy], [W - 14, b.cy]), 18); yield* espera(12); const c = B(); yield* traza(L([c.x0 - 6, c.cy], [6, c.cy]), 14); yield* espera(8); } },
    'tamano': { pre() { bloque(); C.d *= 1.35; }, *ir() { let b = B(); yield* traza(L([b.x1 + 12, b.cy], [W - 12, b.cy - 30]), 18); yield* espera(12); b = B(); yield* traza(L([W - 10, 60], [b.x1 - 10, b.y0 + 5]), 14); yield* espera(8); } },
    'circulo-3d': { pre() { ej(1); rev(caja(dib.piezas).x0); }, *ir() { yield* traza(O(W / 2, H / 2, 115, -90, 180), 26); yield* espera(14); } },
    'cortar': { pre() { bloque(); }, *ir() { const b = B(); yield* traza(L([b.x0 - 24, b.cy + 30], [b.x1 + 24, b.y0 + 20]), 18, 11); yield* espera(14); } },
    'vaciar': { pre() { cil(); C.ph = .62; }, *ir() { yield* toque(en(0, 1, 0), 2); yield* espera(14); } },
    'estirar-fuera': { pre() { cil(); def(); }, *ir() { const b = B(), p = [b.x1 - 6, b.cy - 10]; yield* traza(L(p, [Math.min(W - 14, p[0] + 74), p[1] - 34]), 24); yield* espera(12); } },
    'estirar-dentro': { pre() { cil(); def(); }, *ir() { const b = B(), p = [b.x1 - 5, b.cy]; yield* traza(L(p, [p[0] - 46, p[1] + 4]), 24); yield* espera(12); } },
    'simetria': { pre() { cil(); C.th = 0; simetria = true; def(); }, *ir() { const b = B(), p = [b.x1 - 5, b.y0 + 60]; yield* traza(L(p, [p[0] + 52, p[1] - 30]), 24); yield* espera(12); }, post() { simetria = false; } },
    'alisar': { pre() { bloque(); def(); fija(agrega(mod, { k: 'tira', p: [40, 30, 40], v: [16, 18, 12], R: 26 })); tresYa(); }, *ir() { const p = en(.62, .62, .8), z = []; for (let i = 0; i < 9; i++) z.push([p[0] - 52 + i * 12, p[1] + (i % 2 ? 26 : -22)]); yield* traza(L(...z), 30); yield* espera(14); } },
    'doblar': { pre() { columna(); C.th = .3; C.ph = .2; def(); }, *ir() { const b = B(); yield* traza(t => [b.x1 + 44 + 46 * Math.sin(t * Math.PI), b.y0 + 6 + (b.h - 12) * t], 24); yield* espera(14); } },
    'retorcer': { pre() { columna(); def(); }, *ir() { yield* traza(t => { const r = 78 + 62 * t, a = t * 9.8 - 2; return [W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a)]; }, 34); yield* espera(14); } },
    'biselar': { pre() { bloque(); def(); }, *ir() { const p = en(0, 1, 1); yield* traza(L([p[0] - 34, p[1] - 44], [p[0], p[1] - 3], [p[0] + 34, p[1] - 44]), 22); yield* espera(14); } },
    'redondear': { pre() { bloque(); def(); }, *ir() { const p = en(0, 1, 1); yield* traza(t => [p[0] - 20 * Math.cos(t * Math.PI), p[1] - 46 + 43 * Math.sin(t * Math.PI)], 22); yield* espera(14); } },
    'anadir-figura': { todo: 1, pre() { bloque(); def(); }, *ir() { yield* boton(bt('Añadir figura')); yield* espera(3); yield* toque(en(0, 0, 1)); yield* espera(6); yield* traza(O(W / 2, H / 2, 48), 22); yield* espera(5); yield* boton(bt('Sumar')); yield* espera(14); } },
    'ejes-apoyar': { pre() { bloque(); eje3(); }, *ir() { yield* toque(en(1, 0, 0)); yield* espera(14); } },
    'ejes-volcar': { pre() { ej(0); ext(40); eje3(); }, *ir() { const b = B(); yield* traza(L([b.cx, b.cy - 70], [b.cx, b.cy + 70]), 18); yield* espera(14); } },
    'ejes-girar': { pre() { ej(0); ext(40); eje3(); }, *ir() { const b = B(); yield* traza(L([b.cx - 80, b.cy], [b.cx + 80, b.cy]), 18); yield* espera(14); } },
    'ejes-rodar': { pre() { ej(0); ext(40); eje3(); }, *ir() { yield* traza(O(W / 2, H / 2, 105, -90, 330), 26); yield* espera(14); } },
    'vista-girar': { pre() { bloque(); }, *ir() { const a = L([W / 2 + 30, H / 2 - 20], [W / 2 - 80, H / 2 + 30]); yield* traza([a, t => { const p = a(t); return [p[0] + 46, p[1] - 12]; }], 24); yield* espera(8); } },
    'vista-ampliar': { pre() { bloque(); C.d *= 1.3; }, *ir() { yield* traza([L([W / 2 - 24, H / 2 + 24], [W / 2 - 60, H / 2 + 60]), L([W / 2 + 24, H / 2 - 24], [W / 2 + 60, H / 2 - 60])], 20); yield* espera(5); yield* traza([L([W / 2 - 70, H / 2 + 70], [W / 2 - 34, H / 2 + 34]), L([W / 2 + 70, H / 2 - 70], [W / 2 + 34, H / 2 - 34])], 20); yield* espera(5); } },
    'vista-desplazar': { pre() { bloque(); C.d *= 1.3; }, *ir() { const a = L([W / 2 - 80, H / 2 + 40], [W / 2 + 20, H / 2 - 40]), d = (x, y) => t => { const p = a(t); return [p[0] + x, p[1] + y]; }; yield* traza([a, d(42, -14), d(84, -4)], 24); yield* espera(8); } }
  };
  window.__G = G; let it; window.__ini = n => { simetria = false; G[n].pre(); mudo(); sucio = true; it = G[n].ir(); }; window.__sig = () => { window.__poster = false; const r = it.next(); return { fin: r.done, poster: window.__poster }; };
  return Object.entries(G).map(([n, g]) => ({ n, todo: !!g.todo }));
}

(async () => {
  const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let cola = null;
  const obrero = async () => {
    const p = await nav.newPage({ viewport: { width: 390, height: 600 }, deviceScaleFactor: 1.5, colorScheme: 'light' }); p.on('pageerror', e => console.log('ERROR', e.message));
    await p.clock.install(); await p.goto(raiz); await p.clock.pauseAt(Date.now() + 5000); await p.evaluate(() => motor); await p.clock.runFor(300); const l = await p.evaluate(guion); await p.evaluate(() => { const e = document.createElement('style'); e.id = 'estiloM'; document.head.append(e); }); cola ||= l.filter(x => !solo.length || solo.includes(x.n));
    for (let c; (c = cola.shift());) {
      const h = c.todo ? 400 + 172 : 370; await p.setViewportSize({ width: 390, height: h }); await p.evaluate(t => { document.getElementById('estiloM').textContent = `#vista,header{display:none!important}#aviso:not(.vivo){font-size:11.5px;padding:4px 10px}#lienzo{flex:none!important;height:${t ? 400 : 370}px}footer{min-height:172px;${t ? '' : 'display:none!important'}}`; }, c.todo);
      await new Promise(r => setTimeout(r, 150)); await p.clock.runFor(300); await p.evaluate(n => __ini(n), c.n); await p.clock.runFor(150);
      const dir = path.join(sal, c.n); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const clipc = { x: 0, y: 0, width: 390, height: h }; let i = 0, poster = 0;
      const foto = () => p.screenshot({ path: path.join(dir, String(i++).padStart(3, '0') + '.png'), clip: clipc }); await foto();
      for (;;) { const r = await p.evaluate(() => __sig()); if (r.fin) break; if (r.poster) poster = i; await p.clock.runFor(60); await foto(); }
      fs.writeFileSync(path.join(dir, 'poster.txt'), String(poster)); console.log(c.n, i, await p.evaluate(() => document.getElementById('aviso').textContent));
    }
  };
  await Promise.all([1, 2, 3, 4].map(obrero)); await nav.close();
})();
