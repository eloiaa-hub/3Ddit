// 3Ddit · Dedos y ratón, y demostración de cada gesto.
/* ---- Entrada: 1 dedo traza, 2 giran y amplían, 3 desplazan ---- */
const dedos = new Map(); let un = false, orb = null, demo = 0;
const zona = $('trazo'), pt = e => { const r = zona.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const centro = () => { const v = [...dedos.values()], c = [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length]; return { c, a: v.length > 1 ? dist(v[0], v[1]) : 0, n: v.length }; };
function mueve(dx, dy, pan) {
  meta = null; if (pan) { const k = 1 / pxmm(), r = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), u = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); for (const e of ['x', 'y', 'z']) C[e] += (-dx * r[e] + dy * u[e]) * k; }
  else { C.th -= dx * .008; C.ph = lim(C.ph + dy * .008, -1.55, 1.55); } sucio = true;
}
const amplia = f => { meta = null; C.d = lim(C.d * f, 2, 5e4); sucio = true; };
zona.addEventListener('pointerdown', e => {
  if (demo) return; try { zona.setPointerCapture(e.pointerId); } catch { } dedos.set(e.pointerId, pt(e));
  if (dedos.size === 1 && !un && e.button === 0) { orb = null; empieza(pt(e)); } else { cancela(); orb = { ...centro(), pan: e.shiftKey && e.button === 2 }; }
});
zona.addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId)) return;
  if (tr) { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) sigue(pt(q)); return; }
  dedos.set(e.pointerId, pt(e)); if (!orb) return; const n = centro();
  if (n.n === orb.n) { mueve(n.c[0] - orb.c[0], n.c[1] - orb.c[1], orb.pan || n.n > 2 || !!pluma); if (n.n === 2 && orb.a && n.a) amplia(orb.a / n.a); }
  orb = { ...n, pan: orb.pan };
});
const fuera = (e, ok) => { if (!dedos.delete(e.pointerId)) return; if (tr) ok ? suelta() : cancela(); orb = dedos.size ? { ...centro(), pan: orb?.pan } : null; };
zona.addEventListener('pointerup', e => fuera(e, true)); zona.addEventListener('pointercancel', e => fuera(e, false));
zona.addEventListener('contextmenu', e => e.preventDefault());
zona.addEventListener('wheel', e => { e.preventDefault(); if (!tr) amplia(Math.exp(lim(e.deltaY, -120, 120) * .0016)); }, { passive: false });

/* ---- Demostración de cada gesto con el mismo motor ---- */
const TAR = {
  eje: ['Eje de giro', 'M10 9h20v22H10Z', 'M12 33 28 7M12 30a3 3 0 1 0 .1 0M28 4a3 3 0 1 0 .1 0'], circulo: ['Revolución', 'M10 9h20v22H10Z', 'M31 13A14 14 0 1 0 33 24'], inclinada: ['Extrusión', 'M6 14h20v22H6Z', 'M24 16 37 4'], escala: ['Agrandar', 'M4 9h18v22H4Z', 'M26 20h11'],
  tam: ['Tamaño', 'M4 9h18v22H4Z', 'M26 20h11M33 16l4 4-4 4'], corta: ['Cortar', 'M10 9h20v22H10Z', 'M4 24 37 14M4 21a3 3 0 1 0 .1 0'], vacia: ['Vaciar', 'M9 12h22v22H9Z', 'M20 9a3 3 0 1 0 .1 0M20 4a8 8 0 1 0 .1 0'],
  tira: ['Estirar', 'M6 12h20v22H6Z', 'M24 20 37 12M24 17a3 3 0 1 0 .1 0'], alisa: ['Alisar', 'M7 8h26v24H7Z', 'M9 26 14 13l5 13 5-13 5 13 4-13'], dobla: ['Doblar', 'M7 20h26v11H7Z', 'M6 15Q20 0 34 15'], tuerce: ['Retorcer', 'M14 8h12v24H14Z', 'M20 20c3-4 8 0 5 5s-15 3-14-6 14-14 22-3'], bisel: ['Biselar', 'M5 18h19v18H5Z', 'M20 6l6 11 9-8'], redondo: ['Redondear', 'M5 18h19v18H5Z', 'M17 6c0 15 14 15 14 0'],
  apoya: ['Apoyar cara', 'M10 8h20v20H10Z', 'M4 34h32M20 15a3 3 0 1 0 .1 0'], volcar: ['Volcar', 'M10 9h20v22H10Z', 'M20 5v29M15 29l5 5 5-5'], girar: ['Girar', 'M10 9h20v22H10Z', 'M5 20h30M30 15l5 5-5 5'], rodar: ['Rodar', 'M10 9h20v22H10Z', 'M31 11A14 14 0 1 0 34 22M31 4v7h-7']
};
const juego = () => !mod.op ? ['eje', 'circulo', 'inclinada', 'escala'] : ejes ? ['apoya', 'volcar', 'girar', 'rodar'] : deformar ? ['tira', 'alisa', 'vacia', 'corta', 'dobla', 'tuerce', 'bisel', 'redondo'] : [...(mod.op === 'rev' ? ['circulo'] : []), 'tam', 'corta', 'vacia'];
// La demostración trabaja sobre una copia: al acabar, la pieza, la vista y el historial quedan como estaban.
let nDemo = 0, antesDemo = null;
const pausa = ms => new Promise(r => setTimeout(r, ms));
function acabaDemo(msj = '') {
  if (!demo) return; if (tr) { clearTimeout(tr.reloj); tr = null; } const a = antesDemo; demo = 0; antesDemo = tocado = puntoEje = null; if (String(mod.ori) !== String(a.mod.ori)) { coloca(); animaOri = true; }
  mod = a.mod; dibuja(mod); lapiz(); ve(a.cam); di(msj);
}
// Tocar cualquier cosa corta la demostración, y ese toque ya cuenta.
addEventListener('pointerdown', () => acabaDemo(), true); addEventListener('keydown', () => acabaDemo(), true);
async function muestra(g) {
  if (demo || tr || !activas(mod).length) return; if (!mod.op && !esFrente()) frente(true); if (meta) { Object.assign(C, meta); meta = null; }
  antesDemo = { mod, cam: { ...C } }; const id = demo = ++nDemo; tocado = puntoEje = null; coloca();
  if (g === 'circulo' && !mod.eje) { const c = caja(activas(mod)); fija({ ...mod, eje: { t: 'v', c: (c.x0 + c.x1) / 2 / mod.esc } }); coloca(); }
  const falta = await demuestra(g, id); if (demo !== id) return; if (falta) { acabaDemo(falta); return; }
  await pausa(80); if (demo !== id) return; await pausa(1500); if (demo === id) acabaDemo(`Así se hace «${TAR[g][0]}». Tu ${antesDemo.mod.op ? 'pieza' : 'dibujo'} sigue igual: ahora prueba tú.`);
}
// Hace el gesto con el mismo motor que el dedo. Devuelve un aviso si en esta pieza no se puede.
async function demuestra(g, id) {
  const B = cajaPx(mod), cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2, R = Math.min(W, H) * .3, por = v => t => { const n = v.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return [v[i][0] + (v[i + 1][0] - v[i][0]) * f, v[i][1] + (v[i + 1][1] - v[i][1]) * f]; };
  let s = null, der = [cx, cy], alto = der, can = null;
  if (mod.op) {
    s = silueta(ultimo.P, ultimo.N); const L = ultimo.L, mej = f => s.bor.reduce((a, b) => f(b) > f(a) ? b : a).map(x => x * 2 + 1); der = mej(c => c[0] - c[1] * .5); alto = mej(c => -c[1]); let m = -1e9;
    for (let i = 0; i < L.length; i += 6) { const q = [0, 1, 2].map(k => (L[i + k] + L[i + 3 + k]) / 2), c = px(q), v = c[0] - c[1] - 1.5 * lejos(q) * pxmm(); if (v > m && s.ve(c, lejos(q))) { m = v; can = c; } }
  }
  if (g === 'vacia') { for (let i = 0; i < 2; i++) { empieza([alto[0], alto[1] + 8]); suelta(); await pausa(160); if (demo !== id) return; } return; }
  if (g === 'eje') { for (const y of [Math.max(12, B.y0 - 22), Math.min(H - 12, B.y1 + 22)]) { empieza([cx, y]); lapiz(); await pausa(350); if (demo !== id) return; suelta(); await pausa(450); if (demo !== id) return; } return; }
  if (g === 'apoya') { empieza([der[0] - 8, der[1] + 12]); suelta(); return; }
  if ((g === 'bisel' || g === 'redondo') && !can) return 'Esta pieza no tiene ningún canto vivo a la vista.';
  const [ax, ay] = can || [0, 0], w = Math.min(W * .42, B.w * .6), xd = Math.min(B.x1 + 10, W - 60), f = {
    circulo: t => [W / 2 + R * Math.sin(t * 6.283), H / 2 - R * Math.cos(t * 6.283)], inclinada: por([[B.x1 - B.w * .2, B.y0 + B.h * .16], [Math.min(W - 10, B.x1 + B.w * .22), Math.max(10, B.y0 - B.h * .16)]]), escala: por([[B.x1 + 10, cy], [Math.max(B.x1 + 44, Math.min(W - 8, B.x1 + B.w * .4)), cy]]),
    tam: por([[xd, cy], [xd + 50, cy]]), corta: por([[Math.max(4, B.x0 - 30), B.y0 + B.h * .3], [Math.min(W - 4, B.x1 + 30), B.y0 + B.h * .2]]), tira: por([[der[0] - 4, der[1] + 4], [der[0] + 48, der[1] - 26]]), alisa: por([[-30, 8], [-24, -26], [-17, 18], [-10, -26], [-3, 18], [4, -26], [10, 18]].map(q => [der[0] - 14 + q[0], der[1] + 26 + q[1]])),
    dobla: t => { const a = Math.PI * (.8 - .6 * t), y = Math.max(16, B.y0 - 30); return [cx + w * Math.cos(a) * 1.2, y + w * (1 - Math.sin(a)) * 1.2]; }, tuerce: t => { const r = Math.min(W * .47, Math.hypot(B.w, B.h) * .55) * (.75 + .25 * t), a = t * 9.6 - 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; },
    bisel: por([[ax + 4, ay - 40], [ax + 6, ay - 7], [ax + 38, ay - 14]]), redondo: t => { const a = Math.PI * (1 + t); return [ax + 6 + 15 * Math.cos(a), ay - 40 - 34 * Math.sin(a)]; }
  }[g] || { volcar: por([[cx, cy - 60], [cx, cy + 60]]), girar: por([[cx - 60, cy], [cx + 60, cy]]), rodar: t => [cx + R * Math.sin(t * 5.6), cy - R * Math.cos(t * 5.6)] }[g];
  empieza(f(0)); if (!tr) return; if (g === 'corta') tr.corte = true; const t0 = performance.now(), T0 = { circulo: 1300, tuerce: 1700, alisa: 1300 }[g] || 800;
  await new Promise(ok => { const paso = t => { if (demo !== id || !tr) return ok(); const u = lim((t - t0) / T0, 0, 1); sigue(f(u)); u < 1 ? requestAnimationFrame(paso) : setTimeout(ok, 120); }; requestAnimationFrame(paso); });
  if (demo === id) suelta();
}
