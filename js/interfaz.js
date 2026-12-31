// 3Ddit · Botones, medidas, proyectos, exportación y arranque.
/* ================= Interfaz ================= */
let tAv; function di(t, v) { const a = $('aviso'); clearTimeout(tAv); a.textContent = tx(t); a.className = v ? 'vivo' : ''; a.hidden = !t; if (!v) tAv = setTimeout(() => { a.hidden = true; }, 6000); }
function modo(v) { un = v; $('modo').setAttribute('aria-pressed', v); $('lienzo').classList.toggle('girar', v); }
function campo(id, et, val, un1, paso, min, max, f) {
  const d = document.createElement('div'); d.className = 'num'; d.innerHTML = `<label for="${id}">${tx(et)}</label><span><button type="button" aria-label="${tx('Menos')}">−</button><input id="${id}" inputmode="decimal" autocomplete="off"><button type="button" aria-label="${tx('Más')}">+</button></span>${un1}`;
  const i = d.querySelector('input'), [a, b] = d.querySelectorAll('button'), pon = x => { if (!Number.isFinite(x)) { i.value = val; return; } x = lim(x, min, max); if (x !== val) f(x); else i.value = val; };
  i.value = String(val).replace('.', ','); i.onchange = () => pon(parseFloat(i.value.replace(',', '.'))); i.onfocus = () => i.select(); a.onclick = () => pon(val - paso); b.onclick = () => pon(val + paso); return d;
}
// Medida editable de la última operación: nombre, unidad, paso, mínimo, máximo, lectura y cambio.
const ULT = {
  tira: ['Zona', '%', 5, 5, 150, () => mod.zona, (v, o) => { const s = solido({ ...mod, ops: mod.ops.slice(0, -1) }), k = factor(mod), f = p => p.map((x, i) => x * k[i]); return { ...cambiaUlt(mod, { R: S3.radio(s.P, f(o.p), f(o.v), S3.tam(s.P) * v / 100) / mod.tam }), zona: v }; }],
  vacia: ['Pared', 'mm', .5, .4, 200, o => o.g * mod.tam, v => cambiaUlt(mod, { g: v / mod.tam })], canto: ['Canto', 'mm', .5, .1, 200, o => o.r * mod.tam, v => cambiaUlt(mod, { r: v / mod.tam })],
  dobla: ['Doblado', '°', 5, -330, 330, o => o.ang, v => cambiaUlt(mod, { ang: v || 1 })], tuerce: ['Torsión', '°', 15, -1080, 1080, o => o.ang, v => cambiaUlt(mod, { ang: v || 1 })],
  une: ['Fondo', 'mm', 1, .5, 5000, o => o.sim ? o.z1 - o.z0 : o.s > 0 ? o.z1 : -o.z0, (v, o) => cambiaUlt(mod, o.sim ? { z0: -v / 2, z1: v / 2 } : o.s > 0 ? { z1: v } : { z0: -v })]
};
function pinta() {
  document.body.classList.toggle('pluma', !!pluma); if (pluma) return pintaPluma(); if (!mod.op) deformar = ejes = false;
  dibuja(mod); $('deshacer').disabled = ih < 1; $('rehacer').disabled = ih >= hist.length - 1; $('exportar').disabled = false;
  $('gestos').innerHTML = juego().map(k => `<button data-g="${k}"><svg viewBox="0 0 40 40"><path class="f" d="${TAR[k][1]}"/><path class="g" d="${TAR[k][2]}"/></svg><span>${tx(TAR[k][0])}</span></button>`).join('');
  const o = $('ajustes'), foco = document.activeElement?.id, r1 = v => Math.round(v * 100) / 100, bt = (id, t, f, on) => { const b = document.createElement('button'); b.id = id; b.textContent = tx(t); b.onclick = f; if (on !== undefined) b.setAttribute('aria-pressed', on); return b; }; o.textContent = '';
  if (mod.op) { const s = document.createElement('div'); s.className = 'seg'; s.append(bt('cForma', 'Forma', () => { deformar = esperaCara = ejes = false; pinta(); di('Un trazo recto fuera de la pieza cambia su tamaño.' + (mod.op === 'rev' ? ' Un círculo cambia el giro.' : '')); }, !deformar && !ejes), bt('cDef', 'Deformar', () => { deformar = true; ejes = false; pinta(); di('Toca la pieza y estira ese punto hacia fuera o hacia dentro.'); }, deformar), bt('cEjes', 'Ejes', abreEjes, ejes)); o.append(s); const x = bt('cBorra', '', () => { if (tr || demo) return; abrePluma({ nuevo: true }); di('Todo borrado. Con deshacer lo recuperas.'); }); x.title = tx('Borrar todo'); x.setAttribute('aria-label', x.title); x.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg><b>' + x.title + '</b>'; o.append(x); }
  if (ejes) {
    for (const [n, e] of [['X', [1, 0, 0]], ['Y', [0, 0, -1]], ['Z', [0, 1, 0]]]) o.append(bt('cGira' + n, `${n} 90°`, () => vuelca(e, 90, `Girada 90° sobre ${n}`)));
    const b = bt('cOri', 'Como al principio', () => ponOri(null, 'Pieza en su posición inicial.')); b.disabled = !mod.ori; o.append(b);
  } else if (deformar) {
    o.append(bt('cSim', 'Simetría', () => { simetria = !simetria; pinta(); di(simetria ? 'Cada tirón y cada alisado se repite en el lado opuesto.' : 'Simetría quitada.'); }, simetria));
    const u = mod.ops.at(-1), c = u && ULT[u.k]; if (c) o.append(campo('cUlt', c[0], r1(c[5](u)), c[1], c[2], c[3], c[4], v => intenta(c[6](v, u), `${c[0]}: ${fmt(v)} ${c[1]}`)));
    if (u?.k === 'corta') o.append(bt('cLadoC', 'El otro lado', () => intenta(cambiaUlt(mod, { n: S3.esc(u.n, -1), d: -u.d }), 'Ahora queda el otro lado.', () => ve(encuadre(esFrente())))));
    o.append(bt('cFig', 'Añadir figura', () => { esperaCara = !esperaCara; pinta(); di(esperaCara ? 'Toca la cara donde va. O toca fuera de la pieza para dibujar en su plano central.' : ''); }, esperaCara));
  } else {
    if (mod.op === 'ext') o.append(campo('cFondo', 'Fondo', r1(Math.abs(mod.fondo * mod.tam)), 'mm', 1, .1, 5000, v => { fija({ ...mod, fondo: v / mod.tam * Math.sign(mod.fondo) }); ve(encuadre(false)); }));
    if (mod.eje) o.append(campo('cAng', 'Giro', mod.ang, '°', 15, 5, 360, v => { const era = mod.op; fija({ ...mod, op: 'rev', ang: r1(v) }); if (!era) tresD(); }));
    if (mod.op) o.append(campo('cEsc', 'Tamaño', Math.round(mod.tam * 1000) / 10, '%', 5, 2, 5000, v => { fija({ ...mod, tam: v / 100 }); ve(encuadre(esFrente())); }));
    else if (mod.esc !== 1) o.append(campo('cEsc', 'Escala', Math.round(mod.esc * 1000) / 10, '%', 5, 2, 5000, v => { fija({ ...mod, esc: v / 100 }); ve(encuadre(true)); }));
    if (mod.eje) { const s = document.createElement('select'), v = mod.eje.t !== 'h'; s.id = 'cLado'; s.setAttribute('aria-label', tx('Qué lado del dibujo gira')); s.innerHTML = `<option value="ambos">${tx('Giran los dos lados')}</option><option value="men">${tx(v ? 'Solo el izquierdo' : 'Solo el de abajo')}</option><option value="mas">${tx(v ? 'Solo el derecho' : 'Solo el de arriba')}</option>`; s.value = mod.lado; s.onchange = () => { fija({ ...mod, lado: s.value }); if (mod.op && !ultimo?.P.length) di('En ese lado del eje no hay dibujo.'); }; o.append(s); }
    if (mod.op) o.append(bt('cDib', 'Volver al dibujo', () => { fija({ ...mod, op: null, eje: null, ops: [], esc: mod.esc * mod.tam, tam: 1, ori: null }); frente(); di('Dibujo listo para otro gesto.'); }));
  }
  if (foco && foco.startsWith('c')) $(foco)?.focus({ preventScroll: true });
}
const abreEjes = () => { ejes = true; deformar = esperaCara = false; pinta(); if (esFrente()) tresD(); di('Elige qué lado queda arriba: toca una cara para apoyarla en el suelo o arrastra para girar la pieza.'); };
const salto = d => { if (pluma) { if (d < 0 && ip < 1 && volver && !tr) return dejaPluma(); if (!tr && ph[ip + d]) { ip += d; pluma = ph[ip]; pinta(); di(''); } return; } if (tr || !hist[ih + d]) return; puntoEje = null; const era = mod.op, antes = dib, giro = mod.op && String(mod.ori) !== String(hist[ih + d].ori); if (giro) { coloca(); animaOri = true; } ih += d; mod = hist[ih]; dib = deQuien.get(mod) || dib; const otro = dib !== antes; if (otro) cacheS.clear(); guarda(); pinta(); if (!mod.op) frente(otro); else if (!era || otro) tresD(); else if (giro) ve(encuadre(false)); di(''); };
/* ---- Proyectos: la receta completa, para seguir otro día ---- */
const LISTA = 'd3dit.proyectos', lista = () => { try { return JSON.parse(localStorage.getItem(LISTA)) || []; } catch { return []; } };
// Los tirones de versiones anteriores pasan a ser operaciones.
function migra(m) { const n = { ...nuevo([]), ...m }; if (m.tir) { n.ops = m.tir.filter(t => t.p).map(t => ({ k: 'tira', p: [t.p[0] * n.esc, t.p[1] * n.esc, t.p[2] * (n.op === 'ext' ? n.fondo : n.esc)], v: t.v.map(x => x * n.esc), R: t.R * n.esc })); n.f0 = n.fondo; delete n.tir; } return n; }
async function abreProyecto(p) {
  if (!p?.dib?.piezas?.length || !p.mod?.off) throw Error('Ese proyecto no se puede leer.'); const m = migra(p.mod); if (m.ops.length) await motor;
  dib = p.dib; mod = m; apunta(mod); pluma = null; deformar = ejes = false; cacheS.clear(); guarda(); pinta(); frente(true); if (mod.op) tresD(); di(`Abierto: ${dib.nombre}`);
}
function pintaLista() {
  const c = $('proyectos'), l = lista(); c.textContent = l.length ? '' : tx('Todavía no has guardado ninguno.');
  l.forEach((p, i) => {
    const f = document.createElement('div'), a = document.createElement('button'), b = document.createElement('button'); a.textContent = `${tx.nombre(p.dib.nombre)} · ${new Date(p.fecha).toLocaleDateString('es-ES')}`; b.textContent = tx('Borrar'); a.onclick = () => { $('dEj').close(); abreProyecto(p).catch(e => di(e.message)); };
    b.onclick = () => { if (!b.dataset.si) { b.dataset.si = 1; b.textContent = tx('¿Seguro?'); return; } const n = lista(); n.splice(i, 1); try { localStorage.setItem(LISTA, JSON.stringify(n)); } catch { } pintaLista(); }; f.append(a, b); c.append(f);
  });
}
const ponNombre = () => { const n = $('nombre').value.trim(); if (n && n !== dib.nombre && n !== tx.nombre(dib.nombre)) { dib = { ...dib, nombre: n }; deQuien.set(mod, dib); cacheP = {}; guarda(); } };
async function abre(f) {
  if (!f) return; try {
    if (/\.3ddit(\.json)?$/i.test(f.name || '')) { let p; try { p = JSON.parse(await f.text()); } catch { } await abreProyecto(p); return; }
    const n = f.name || 'dibujo', cab = await f.slice(0, 2000).text(); let r;
    if (/\.dxf$/i.test(n)) r = deDXF(await f.text()); else if (/\.svg$/i.test(n) || /<svg[\s>]/i.test(cab)) r = deSVG(await f.text()); else r = await deImagen(f);
    carga(n.replace(/\.[^.]+$/, ''), r);
  } catch (e) { di(/ring|segment|sweep|undefined|null/i.test(e.message) ? 'No he podido leer las formas de este dibujo.' : e.message); }
}
function baja(nombre, datos, tipo) {
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([datos], { type: tipo })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
    $('dEx').close(); di(`Guardado: ${nombre}`);
  } catch { $('dEx').close(); di('No se ha guardado el archivo.'); }
}
// Para exportar, lo que se ve arriba pasa a ser Z, como en la CNC y las impresoras, y la base queda en Z = 0.
const aZ = P => { const o = new Float32Array(P.length), e = new T.Vector3(), q = oriDe(mod); let z = 1e9; for (let i = 0; i < P.length; i += 3) { e.set(P[i], P[i + 1], P[i + 2]).applyQuaternion(q); o[i] = e.x; o[i + 1] = -e.z; o[i + 2] = e.y; z = Math.min(z, o[i + 2]); } for (let i = 2; i < o.length; i += 3) o[i] -= z; return o; };
const aSTL = P => { const p = aZ(P), n = p.length / 9, b = new ArrayBuffer(84 + n * 50), v = new DataView(b); v.setUint32(80, n, true); for (let t = 0, o = 84; t < n; t++, o += 50) { const q = p.subarray(t * 9, t * 9 + 9), ux = q[3] - q[0], uy = q[4] - q[1], uz = q[5] - q[2], vx = q[6] - q[0], vy = q[7] - q[1], vz = q[8] - q[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;[x / l, y / l, z / l, ...q].forEach((e, i) => v.setFloat32(o + i * 4, e, true)); } return b; };
const aOBJ = P => { const p = aZ(P), m = new Map(), v = [], f = []; let c = []; for (let i = 0; i < p.length; i += 3) { const k = `${p[i].toFixed(4)} ${p[i + 1].toFixed(4)} ${p[i + 2].toFixed(4)}`; if (!m.has(k)) { m.set(k, m.size + 1); v.push('v ' + k); } c.push(m.get(k)); if (c.length === 3) { f.push('f ' + c.join(' ')); c = []; } } return '# 3Ddit, milímetros\n' + v.join('\n') + '\n' + f.join('\n') + '\n'; };
const archivo = x => (tx.nombre(dib.nombre).replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'pieza') + (mod.op === 'ext' ? tx('Extrusión') : tx('Revolución')).normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase().replace(/^/, '_') + '.' + x;

$('abrir').onclick = () => $('archivo').click(); $('archivo').onchange = e => { abre(e.target.files[0]); e.target.value = ''; };
$('ejemplos').onclick = () => { pintaLista(); $('dEj').showModal(); }; $('ayuda').onclick = () => $('dAy').showModal();
$('exportar').onclick = () => { $('nombre').value = tx.nombre(dib.nombre); $('infoEx').textContent = ultimo ? texto(mod) + '. ' + tx( `Volumen: ${fmt(S3.volumen(ultimo.P) / 1000)} cm³. Sale con Z hacia arriba y la base en Z = 0.`) : tx('Para exportar a STL u OBJ, crea antes el 3D.'); $('stl').disabled = $('obj').disabled = $('gEjes').disabled = !ultimo; $('dEx').showModal(); };
$('gAqui').onclick = () => { ponNombre(); const l = lista().filter(p => p.dib.nombre !== dib.nombre); l.unshift({ fecha: Date.now(), dib, mod }); let ok = true; try { localStorage.setItem(LISTA, JSON.stringify(l)); } catch { ok = false; } $('dEx').close(); di(ok ? `Guardado en este aparato: ${tx.nombre(dib.nombre)}. Está en «Ejemplos y proyectos».` : 'No hay sitio en este navegador. Usa «Descargar proyecto».'); };
$('gArch').onclick = () => { ponNombre(); baja((tx.nombre(dib.nombre).replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'pieza') + '.3ddit', JSON.stringify({ programa: '3Ddit', version: 1, dib, mod }), 'application/octet-stream'); };
$('gEjes').onclick = () => { $('dEx').close(); abreEjes(); };
$('stl').onclick = () => { ponNombre(); baja(archivo('stl'), aSTL(ultimo.P), 'model/stl'); }; $('obj').onclick = () => { ponNombre(); baja(archivo('obj'), aOBJ(ultimo.P), 'text/plain'); };
for (const b of document.querySelectorAll('[data-cerrar]')) b.onclick = () => b.closest('dialog').close();
const pintaEj = () => { $('listaEj').innerHTML = EJ.map((e, i) => `<button data-i="${i}">${e.s.replace(/ width="[^"]*"/, '').replaceAll('<path d', '<path fill="currentColor" d').replaceAll('<path fill-rule', '<path fill="currentColor" fill-rule').replaceAll('"#fff"', '"var(--panel)"')}${tx(e.n)}</button>`).join(''); };
$('listaEj').onclick = e => { const b = e.target.closest('button'); if (b) { $('dEj').close(); const x = EJ[b.dataset.i]; carga(x.n, deSVG(x.s)); } };
$('deshacer').onclick = () => salto(-1); $('rehacer').onclick = () => salto(1);
$('modo').onclick = () => { modo(!un); di(un ? 'Un dedo gira la pieza. Pulsa otra vez para volver a trazar.' : 'Un dedo traza gestos.'); };
$('nuevo').onclick = () => { if (tr || demo) return; if (pluma && !cara) { if (pluma.mat.length || pluma.tramos.length) fijaPluma({ mat: [], tramos: [] }); di('Lienzo en blanco. Con deshacer lo recuperas.'); return; } if (pluma) { pluma = null; ve(camAnt, true); } abrePluma({ nuevo: true }); };
$('dibujar').onclick = () => { if (!pluma && !tr) abrePluma(); }; $('frente').onclick = () => pluma ? ve({ x: 0, y: 0, d: plumaD }) : frente(); $('tres').onclick = () => tresD();
$('gestos').onclick = e => { const b = e.target.closest('button'); if (b) muestra(b.dataset.g); };
addEventListener('keydown', e => { if (e.target.matches('input,select') || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); salto(k === 'y' || e.shiftKey ? 1 : -1); } else if (k === 'escape') cancela(); });
let nA = 0; addEventListener('dragenter', () => { nA++; $('lienzo').classList.add('arrastra'); }); addEventListener('dragleave', () => { if (--nA <= 0) { nA = 0; $('lienzo').classList.remove('arrastra'); } }); addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); nA = 0; $('lienzo').classList.remove('arrastra'); abre(e.dataTransfer.files[0]); });
const ro = new ResizeObserver(() => { const z = $('lienzo'), r = Math.min(2, devicePixelRatio || 1), w0 = W, h0 = H; W = z.clientWidth || 1; H = z.clientHeight || 1; ren.setPixelRatio(r); ren.setSize(W, H, false); cam.aspect = W / H; zona.width = W * r; zona.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); if (dib && !tr && !pluma && (w0 !== W || Math.abs(h0 - H) > 1)) ve({ ...encuadre(esFrente()) }); sucio = true; lapiz(); });
new MutationObserver(tema).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', tema);

$('idioma').onclick = () => { if (tr) return; idioma = idioma === 'es' ? 'va' : 'es'; try { localStorage.setItem('d3dit.idioma', idioma); } catch { } traducePagina(); pintaEj(); pinta(); di(''); };
traducePagina(); pintaEj(); tema(); { const z = $('lienzo'); W = z.clientWidth || 1; H = z.clientHeight || 1; cam.aspect = W / H; }
const motor = MF.listo.then(m => S3.inicia(m)).catch(() => di('No se ha podido cargar el motor de cortes y uniones.'));
let previo = null; try { previo = JSON.parse(localStorage.getItem('d3dit')); } catch { }
if (previo?.dib?.piezas?.length && previo.mod?.off) abreProyecto(previo).then(() => di('Sigues con lo último que hiciste.')).catch(() => carga(EJ[0].n, deSVG(EJ[0].s))); else carga(EJ[0].n, deSVG(EJ[0].s));
ro.observe($('lienzo')); requestAnimationFrame(bucle);
window.d3dit = { get mod() { return mod; }, get malla() { return ultimo; }, get dib() { return dib; }, get pluma() { return pluma; }, get camara() { return { ...C, meta }; }, cajaPx: () => { coloca(); return cajaPx(mod); }, aSTL };
