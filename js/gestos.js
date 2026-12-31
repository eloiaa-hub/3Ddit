// 3Ddit · Gestos sobre el dibujo plano y sobre el 3D.
/* ================= Gestos ================= */
// Ajuste de círculo por mínimos cuadrados y ángulo recorrido alrededor de su centro.
function arcoDe(p) {
  const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n; let uu = 0, vv = 0, uv = 0, a = 0, b = 0;
  for (const q of p) { const u = q[0] - mx, v = q[1] - my, w = u * u + v * v; uu += u * u; vv += v * v; uv += u * v; a += u * w / 2; b += v * w / 2; }
  const det = uu * vv - uv * uv; if (Math.abs(det) < 1e-6) return null;
  const cx = mx + (a * vv - b * uv) / det, cy = my + (b * uu - a * uv) / det, r = p.reduce((s, q) => s + dist(q, [cx, cy]), 0) / n; let s = 0;
  for (let i = 1; i < n; i++) { let d = Math.atan2(p[i][1] - cy, p[i][0] - cx) - Math.atan2(p[i - 1][1] - cy, p[i - 1][0] - cx); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; s += d; }
  s = Math.abs(s) / RAD; const cerrado = s >= 335 || s > 270 && dist(p[0], p[n - 1]) < .35 * r;
  return { r, ang: cerrado ? 360 : lim(Math.round(s / 5) * 5, 10, 355), cerrado };
}
// Lee el trazo y devuelve qué quiere decir, siempre respecto al dibujo tal como estaba al empezar.
function lee(p, B, base, fin) {
  const a = p[0], b = p.at(-1), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); let largo = 0, sep = 0;
  for (let i = 1; i < p.length; i++) { largo += dist(p[i], p[i - 1]); sep = Math.max(sep, Math.abs(dx * (a[1] - p[i][1]) - (a[0] - p[i][0]) * dy) / (L || 1)); }
  if (largo < 26 || !fin && largo < 40) return null;
  if (L < 20 || sep / L > .13 || largo / L > 1.4) { if (!base.eje) return { k: 'sinEje' }; const c = arcoDe(p); return c && c.r > 12 ? { k: 'giro', ...c } : null; }
  const inc = Math.atan2(Math.abs(dy), Math.abs(dx)) / RAD;
  if (inc > 17 && inc < 73) return base.eje && !fin ? null : { k: 'ext', L, dx, dy };
  const h = inc <= 17, i = h ? 0 : 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b0 = h ? B.x0 : B.y0, b1 = h ? B.x1 : B.y1, c0 = h ? B.y0 : B.x0, c1 = h ? B.y1 : B.x1;
  const alineada = m[1 - i] > c0 && m[1 - i] < c1, u0 = Math.min(a[i], b[i]), u1 = Math.max(a[i], b[i]), cruza = Math.max(0, Math.min(u1, b1) - Math.max(u0, b0)) / (b1 - b0);
  // Desde el dibujo hacia fuera es extrusión con cualquier inclinación. Atravesarlo ya no quiere decir nada.
  if (a[0] > B.x0 && a[0] < B.x1 && a[1] > B.y0 && a[1] < B.y1) return base.eje && !fin ? null : { k: 'ext', L, dx, dy };
  if (alineada && cruza > .25) return { k: 'casi' };
  const s = m[0] > B.x1 ? 1 : m[0] < B.x0 ? -1 : h ? Math.sign(dx) : -Math.sign(dy);
  return { k: 'esc', s, L };
}
let tr = null;
function aplica(g, t) {
  const m = { ...t.base };
  if (g.k === 'giro') return { ...m, op: 'rev', ang: g.ang };
  if (g.k === 'ext') { const z = t.zPx, s = t.plano ? (g.dy > 0 ? 1 : -1) : Math.sign(z[0] * g.dx + z[1] * g.dy) || 1; return { ...m, op: 'ext', eje: null, ops: [], tam: 1, ori: null, fondo: s * Math.max(1, Math.round(g.L / t.ppm)) }; }
  if (g.k === 'esc') { const f = 1 + g.L / Math.min(t.B.w, t.B.h) * .8, e = g.s > 0 ? m.esc * f : m.esc / f; return { ...m, esc: lim(Math.max(1, Math.round(e * 100)) / 100, .02, 50) }; }
  return null;
}
// Silueta del sólido en pantalla (rejilla de 2 px): qué punto 3D y qué triángulo se ven en cada celda.
function silueta(P, N) {
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), Q = new Float32Array(w * h), I = new Int32Array(w * h), X = new Float32Array(w * h * 3), e = cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements, v = new Float64Array(9);
  for (let i = 0; i < P.length; i += 9) {
    let ok = true; for (let j = 0; j < 3; j++) { const x = P[i + j * 3], y = P[i + j * 3 + 1], z = P[i + j * 3 + 2], q = e[3] * x + e[7] * y + e[11] * z + e[15]; if (q <= 0) { ok = false; break; } v[j * 3] = ((e[0] * x + e[4] * y + e[8] * z + e[12]) / q + 1) / 2 * w; v[j * 3 + 1] = (1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / q) / 2 * h; v[j * 3 + 2] = 1 / q; }
    if (!ok) continue; const [ax, ay, aq, bx, by, bq, cx, cy, cq] = v, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(D) < 1e-9) continue;
    const y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy))), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx)));
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= y1; y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= x1; x++) {
      const px = x + .5, py = y + .5, b = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / D, c = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / D, a = 1 - b - c; if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
      const q = a * aq + b * bq + c * cq, o = y * w + x; if (q <= Q[o]) continue; Q[o] = q; I[o] = i; for (let k = 0; k < 3; k++) X[o * 3 + k] = (a * aq * P[i + k] + b * bq * P[i + 3 + k] + c * cq * P[i + 6 + k]) / q;
    }
  }
  const celda = (x, y) => { const o = y * w + x, i = I[o]; return { s: [x * 2 + 1, y * 2 + 1], p: [X[o * 3], X[o * 3 + 1], X[o * 3 + 2]], q: 1 / Q[o], n: S3.uni([0, 1, 2].map(k => N[i + k] + N[i + 3 + k] + N[i + 6 + k])) }; };
  const en = p => { const x = Math.floor(p[0] / 2), y = Math.floor(p[1] / 2); return x >= 0 && y >= 0 && x < w && y < h && Q[y * w + x] > 0; };
  const bor = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; if (Q[o] && !(Q[o - 1] && Q[o + 1] && Q[o - w] && Q[o + w])) bor.push([x, y]); }
  const borde = p => { let d = 1e9, b = null; for (const c of bor) { const f = Math.hypot(c[0] * 2 + 1 - p[0], c[1] * 2 + 1 - p[1]); if (f < d) { d = f; b = c; } } return { d, c: b && celda(...b) }; };
  return { bor, borde, dentro: en, ve: (s, q) => en(s) ? 1 / Q[Math.floor(s[1] / 2) * w + Math.floor(s[0] / 2)] > q * .985 : true, toca: (p, iman = 0) => { if (en(p)) return celda(Math.floor(p[0] / 2), Math.floor(p[1] / 2)); const b = borde(p); return b.d <= iman ? b.c : null; } };
}

/* ---- Gestos sobre el 3D ---- */
let ejes = false, deformar = false, simetria = false, esperaCara = false;
const mmPx = q => q * Math.tan(FOV / 2 * RAD) * 2 / H; // mm por píxel a la distancia q
const lejos = p => -new T.Vector3(...p).applyMatrix4(cam.matrixWorldInverse).z;
const planoSim = m => { if (m.eje?.t !== 'l' || m.op !== 'rev') return { sx: simX(m) }; const { o, n } = rectaEje(m.eje, m.esc); return { sx: o[0] * n[0] + o[1] * n[1], sn: [...n, 0] }; };
const simX = m => { if (m.eje?.t === 'v') return m.eje.c * m.esc; const c = caja(activas(m)); return (c.x0 + c.x1) / 2; };
// Forma de V o de U: un trazo corto que va y vuelve.
function pico(p, L, sep, dg) {
  if (dg > 230 || dg < 22 || L < 8) return null; const v = esquinas(p, .1 * dg);
  if (v.length === 3) { const a = [v[0][0] - v[1][0], v[0][1] - v[1][1]], b = [v[2][0] - v[1][0], v[2][1] - v[1][1]], la = Math.hypot(...a), lb = Math.hypot(...b), g = Math.acos(lim((a[0] * b[0] + a[1] * b[1]) / la / lb, -1, 1)) / RAD; if (g > 22 && g < 115 && Math.min(la, lb) > .4 * Math.max(la, lb) && desvio(p, v) < .035 * dg) return { red: 0, s: v[1] }; }
  if (sep > .6 * L) { const a = p[0], b = p.at(-1), f = q => Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])); return { red: 1, s: p.reduce((x, y) => f(y) > f(x) ? y : x) }; }
  return null;
}
// Alejarse de la pieza la agranda; acercarse la reduce.
function tamano(a, b, L, t) { const c = [(t.B.x0 + t.B.x1) / 2, (t.B.y0 + t.B.y1) / 2], d = dist(b, c) - dist(a, c); return { k: 'tam', L, s: Math.abs(d) > .3 * L ? Math.sign(d) : Math.sign(b[0] - a[0] + a[1] - b[1]) || 1 }; }
function lee3(px0, t, fin) {
  let largo = 0; for (let i = 1; i < px0.length; i++) largo += dist(px0[i], px0[i - 1]); if (largo < 14) return null;
  const p = remuestra(px0, 5), a = p[0], b = p.at(-1), L = dist(a, b); if (t.corte) return L > 30 ? { k: 'corta', a, b } : null;
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), rx = Math.max(...xs) - Math.min(...xs), ry = Math.max(...ys) - Math.min(...ys), dg = Math.hypot(rx, ry); let sep = 0, vira = 0, vueltas = 0;
  for (const q of p) sep = Math.max(sep, Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / (L || 1));
  const g3 = remuestra(px0, 14); for (let i = 1; i < g3.length - 1; i++) { let d = Math.atan2(g3[i + 1][1] - g3[i][1], g3[i + 1][0] - g3[i][0]) - Math.atan2(g3[i][1] - g3[i - 1][1], g3[i][0] - g3[i - 1][0]); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; vira += d; }
  // Idas y vueltas del zigzag, en horizontal o en vertical.
  for (const e of [0, 1]) { let c = 0, u = p[0][e], dir = 0; for (const q of p) { const d = q[e] - u; if (d * dir > 0) u = q[e]; else if (Math.abs(d) > 12) { if (dir) c++; dir = Math.sign(d); u = q[e]; } } vueltas = Math.max(vueltas, c); }
  const recta = L > 18 && sep / L < .15 && largo / L < 1.4, giro = Math.abs(vira) / RAD;
  if (!t.def) {
    if (recta) return p.filter(q => t.sil.dentro(q)).length > .3 * p.length ? { k: 'cruza' } : tamano(a, b, L, t);
    if (t.base.op !== 'rev') return fin ? { k: 'nada' } : null; const c = arcoDe(p); return c && c.r > 12 && largo > 60 ? { k: 'giro', ...c } : null;
  }
  if (t.en && vueltas > 2 && giro < 400) return { k: 'alisa', p };
  if (giro > 400) return { k: 'tuerce', ang: Math.sign(vira) * Math.round(giro / 20) * 5 };
  const pc = !recta && giro < 300 && pico(p, L, sep, dg); if (pc) { const e = cantoEn(t, pc.s); if (e) return { k: 'canto', ...pc, p3: e }; }
  if (t.en) return { k: 'tira', a, b, L };
  if (recta) return fin ? { k: 'lejos' } : null;
  const c = arcoDe(p); return c && L > 30 && sep / L < .75 ? { k: 'dobla', a, b, ang: c.ang, p } : fin ? { k: 'nada' } : null;
}
// Canto vivo visible más cercano a un punto de la pantalla.
function cantoEn(t, s) {
  let m = 46, r = null; const l = t.L;
  for (let i = 0; i < l.length; i += 6) { const a = l.slice(i, i + 3), b = l.slice(i + 3, i + 6), A = px(a), B = px(b), dx = B[0] - A[0], dy = B[1] - A[1], f = lim(((s[0] - A[0]) * dx + (s[1] - A[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), q = [A[0] + dx * f, A[1] + dy * f], d = dist(q, s); if (d >= m) continue; const p = a.map((x, k) => x + (b[k] - x) * f); if (t.sil.ve(q, lejos(p))) { m = d; r = p; } }
  return r;
}
function aplica3(g, t) {
  const m = t.base, k = factor(m), [lo, hi] = t.caja, tm = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), cen = lo.map((x, i) => (x + hi[i]) / 2), sim = simetria ? planoSim(m) : {};
  if (g.k === 'giro') return { ...m, ang: g.ang };
  if (g.k === 'tam') { const f = 1 + g.L / Math.min(t.B.w, t.B.h) * .8, e = g.s > 0 ? m.tam * f : m.tam / f; return { ...m, tam: lim(Math.round(e * 100) / 100, .02, 50) }; }
  if (g.k === 'tira') {
    // En el borde se mueve con el dedo. En el centro de una cara sale o se hunde siguiendo su normal.
    const c = t.en, mm = mmPx(c.q), sx = g.b[0] - g.a[0], sy = g.b[1] - g.a[1], ojo = S3.uni(S3.sub(cam.position.toArray(), c.p)); let v;
    if (Math.abs(S3.dot(c.n, ojo)) < .45 || t.dBor < 22) v = [0, 1, 2].map(i => (t.ejeX[i] * sx - t.ejeY[i] * sy) * mm);
    else { const a = px(c.p), b = px(S3.sum(c.p, c.n, tm * .05)), n = [(b[0] - a[0]) / tm * 20, (b[1] - a[1]) / tm * 20], l = Math.hypot(...n), cc = [(t.B.x0 + t.B.x1) / 2, (t.B.y0 + t.B.y1) / 2]; v = S3.esc(c.n, l > .3 / mm ? (sx * n[0] + sy * n[1]) / l / l : (dist(g.b, cc) - dist(g.a, cc)) * mm); }
    const l = S3.lon(v); if (l < 1e-3) return null; if (l > tm * .6) v = S3.esc(v, tm * .6 / l); const R = S3.radio(t.P, c.p, v, tm * m.zona / 100); g.mm = S3.lon(v); g.fuera = S3.dot(v, c.n) >= 0; t.punto = [px(c.p), px(S3.sum(c.p, v))];
    return agrega(m, { k: 'tira', p: entre(c.p, k), v: entre(v, k), R: R / m.tam, ...sim });
  }
  if (g.k === 'alisa') { const c = [], nn = []; let ult = null, mm = 1; for (const q of g.p) { const h = t.sil.toca(q); if (h && (!ult || dist(q, ult) > 14)) { c.push(entre(h.p, k)); nn.push(S3.uni(h.n.map((x, i) => x * k[i]))); ult = q; mm = mmPx(h.q); } } const n = Math.ceil(c.length / 24); return c.length ? agrega(m, { k: 'alisa', c: c.filter((_, i) => i % n === 0), n: nn.filter((_, i) => i % n === 0), R: Math.max(tm * .07, 30 * mm) / m.tam, ...sim }) : null; }
  if (g.k === 'corta') {
    // El plano pasa por el ojo y por la línea trazada. Queda el trozo mayor.
    const O = entre(cam.position.toArray(), k), rayo = q => S3.sub(entre(new T.Vector3(q[0] / W * 2 - 1, 1 - q[1] / H * 2, .5).unproject(cam).toArray(), k), O), n = S3.uni(S3.cruz(rayo(g.a), rayo(g.b))), d = S3.dot(n, O), s = solido({ ...m, tam: 1, fondo: m.ops.length ? m.f0 : m.fondo }), vol = q => { try { return S3.volumen(S3.opera(s, { k: 'corta', ...q }).P); } catch { return 0; } };
    const A = { n, d }, B = { n: S3.esc(n, -1), d: -d }, va = vol(A), vb = vol(B); if (va < 1e-3 || vb < 1e-3) { g.mal = 'La línea no corta la pieza.'; return null; } return agrega(m, { k: 'corta', ...(va >= vb ? A : B) });
  }
  if (g.k === 'canto') return agrega(m, { k: 'canto', p: entre(g.p3, k), r: Math.max(1, Math.round(tm * .07) / 2) / m.tam, red: g.red });
  // Cómo se ve en pantalla cada eje de la pieza, en píxeles por mm.
  const ejes = [0, 1, 2].map(i => { const e = cen.slice(); e[i] += tm * .1; const a = px(cen), b = px(e); return [(b[0] - a[0]) / tm * 10, (b[1] - a[1]) / tm * 10]; }), eje = (i, s = 1) => { const e = [0, 0, 0]; e[i] = s; return e; };
  if (g.k === 'dobla') {
    const ch = [g.b[0] - g.a[0], g.b[1] - g.a[1]], me = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2], f = z => Math.abs(ch[0] * (z[1] - me[1]) - ch[1] * (z[0] - me[0])), q = g.p.reduce((x, y) => f(y) > f(x) ? y : x), bu = [q[0] - me[0], q[1] - me[1]], pe = (e, v) => ejes[e][0] * v[0] + ejes[e][1] * v[1], mas = (l, v) => l.reduce((x, y) => Math.abs(pe(y, v)) > Math.abs(pe(x, v)) ? y : x);
    const u = mas([0, 1, 2], ch), w = mas([0, 1, 2].filter(i => i !== u), bu), l = (hi[u] - lo[u]) / k[u], an = (hi[w] - lo[w]) / k[w]; g.ang = Math.max(5, Math.min(g.ang, 330, Math.floor(l / (.55 * an) / RAD))); return agrega(m, { k: 'dobla', u: eje(u), b: eje(w, Math.sign(pe(w, bu)) || 1), c: entre(cen, k), l, ang: g.ang });
  }
  if (g.k === 'tuerce') {
    if (m.op !== 'rev') { const e = [0, 1, 2].reduce((x, y) => hi[y] - lo[y] > hi[x] - lo[x] ? y : x); return agrega(m, { k: 'tuerce', u: eje(e), c: entre(cen, k), l: (hi[e] - lo[e]) / k[e], ang: g.ang }); }
    const { o, d } = rectaEje(m.eje, m.esc); let a = 1e9, b = -1e9; for (let i = 0; i < t.P.length; i += 3) { const v = (t.P[i] / k[0] - o[0]) * d[0] + (t.P[i + 1] / k[1] - o[1]) * d[1]; a = Math.min(a, v); b = Math.max(b, v); }
    return agrega(m, { k: 'tuerce', u: [...d, 0], c: [o[0] + d[0] * (a + b) / 2, o[1] + d[1] * (a + b) / 2, 0], l: b - a, ang: g.ang });
  }
  return null;
}
const dice3 = (g, m) => ({ giro: g.cerrado ? 'Revolución completa' : `Revolución ${g.ang}°`, tam: m && `${g.s > 0 ? 'Agranda' : 'Reduce'} a ${Math.round(m.tam * 100)} %`, tira: `Punto hacia ${g.fuera ? 'fuera' : 'dentro'} ${fmt(g.mm || 0)} mm`, alisa: 'Alisar', corta: 'Cortar', canto: g.red ? 'Redondear canto' : 'Biselar canto', dobla: `Doblar ${g.ang}°`, tuerce: `Retorcer ${Math.abs(g.ang)}°`, cruza: 'Para cortar, mantén pulsado antes de trazar' })[g.k];
const DIRECTOS = ['tira', 'tam', 'giro'];
/* ---- Ejes: qué lado de la pieza queda arriba ---- */
// Cada gesto gira la pieza 90° hacia donde va el dedo. Un toque apoya esa cara en el suelo.
function leeEjes(p) {
  let largo = 0; for (let i = 1; i < p.length; i++) largo += dist(p[i], p[i - 1]); const a = p[0], b = p.at(-1), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (largo < 26) return null;
  if (largo / Math.max(L, 1) < 1.35) return Math.abs(dx) > Math.abs(dy) ? { n: `Gira a la ${dx > 0 ? 'derecha' : 'izquierda'}`, e: 'v', s: Math.sign(dx) } : { n: `Vuelca hacia ${dy > 0 ? 'delante' : 'atrás'}`, e: 'd', s: Math.sign(dy) };
  const c = arcoDe(p); if (!c || c.r < 12 || c.ang < 90) return null; const g = area(p) < 0; return { n: `Rueda a la ${g ? 'izquierda' : 'derecha'}`, e: 'f', s: g ? 1 : -1 };
}
const redondo90 = v => { const i = Math.abs(v[0]) >= Math.abs(v[2]) ? 0 : 2; return [0, 1, 2].map(k => k === i ? Math.sign(v[i]) || 1 : 0); };
function ponOri(q, msj) { const o = q ? [q.x, q.y, q.z, q.w].map(x => Math.abs(x) < 1e-9 ? 0 : x) : null, l = o && Math.hypot(...o); coloca(); animaOri = true; fija({ ...mod, ori: o && Math.abs(o[3] / l) < 1 - 1e-9 ? o.map(x => x / l) : null }); ve(encuadre(false)); di(msj); }
// e: eje de giro en la vista (x derecha, y arriba, z hacia delante).
const vuelca = (e, g, msj) => { const s = Math.sin(g / 2 * RAD); ponOri(new Quat(e[0] * s, e[1] * s, e[2] * s, Math.cos(g / 2 * RAD)).multiply(oriDe(mod)), msj); };
function apoya(c) { const q = oriDe(mod), n = new T.Vector3(...c.n).applyQuaternion(q).normalize(); ponOri(new Quat().setFromUnitVectors(n, new T.Vector3(0, -1, 0)).multiply(q), 'Esa cara queda abajo, apoyada en el suelo.'); }
function sueltaEjes(t) {
  dibuja(mod); if (Math.max(...t.p.map(q => dist(q, t.p[0]))) < 9) { if (t.sil.dentro(t.p[0])) apoya(t.en); else di('Toca una cara de la pieza para apoyarla en el suelo.'); return; }
  const g = leeEjes(t.p); if (!g) { di('No he entendido el gesto. Prueba con una recta o un círculo.'); return; }
  const c = Math.cos(C.th), s = Math.sin(C.th); vuelca(g.e === 'v' ? [0, 1, 0] : redondo90(g.e === 'd' ? [c, 0, -s] : [s, 0, c]), 90 * g.s, g.n + ' 90°');
}
function vivo3() {
  if (tr.ejes) { di(leeEjes(tr.p)?.n || '…', true); lapiz(); return; }
  const t = tr; t.punto = null; const g = lee3(t.p, t, false), m = g && DIRECTOS.includes(g.k) ? aplica3(g, t) : null; di((g && dice3(g, m)) || (t.corte ? 'Corte: traza la línea' : '…'), true);
  const ver = m || t.base; if (ver !== t.ver) { dibuja(ver, g?.k === 'giro' ? 40 : 120); t.ver = ver; } lapiz();
}
let tocado = null;
function suelta3(t) {
  if (t.ejes) return sueltaEjes(t);
  if (Math.max(...t.p.map(q => dist(q, t.p[0]))) < 9) { dibuja(mod); if (t.corte) di('Mantén pulsado y, sin soltar, traza la línea de corte.'); else toque3(t); return; }
  const g = lee3(t.p, t, true); if (!g || g.k === 'nada') { dibuja(mod); di(t.corte ? 'La línea de corte es muy corta.' : t.def || t.base.op !== 'rev' ? 'No he entendido el gesto. Prueba otra vez.' : 'No he entendido el gesto. Para cambiar la forma, pulsa «Deformar».'); return; }
  if (g.k === 'lejos') { dibuja(mod); di('Empieza el trazo tocando la pieza. Para cambiar el tamaño, pulsa «Forma».'); return; }
  if (g.k === 'cruza') { dibuja(mod); di('Para cortar, mantén pulsado antes de trazar. Para otro eje, vuelve al dibujo y toca dos puntos.'); return; }
  const m = aplica3(g, t); if (!m) { dibuja(mod); di(g.mal || 'Ese gesto no llega a la pieza.'); return; }
  const cabe = () => { const b = cajaEn(mod); if (b.x0 < 0 || b.y0 < 0 || b.x1 > W || b.y1 > H || Math.max(b.w / W, b.h / H) < .3) ve(encuadre(esFrente())); };
  if (DIRECTOS.includes(g.k)) { fija(m); di(dice3(g, m)); cabe(); }
  else intenta(m, { alisa: 'Zona alisada.', corta: 'Cortado. Puedes quedarte con el otro lado.', canto: dice3(g) + '. Ajusta la medida abajo.', dobla: dice3(g), tuerce: dice3(g) }[g.k], cabe);
}
// Un toque elige cara para añadir una figura. Dos toques vacían la pieza por esa cara.
function toque3(t) {
  if (esperaCara) { abrePluma(t.en || { fuera: true }); return; }
  const n = performance.now(), d = tocado && n - tocado.n < 420 && dist(tocado.p, t.p[0]) < 30; tocado = d ? null : { n, p: t.p[0] }; if (!d) return;
  if (!t.en) { ve(encuadre(esFrente())); return; }
  const k = factor(mod), [lo, hi] = t.caja, g = Math.max(1, Math.round(Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) * .06) / 2); intenta(agrega(mod, { k: 'vacia', p: entre(t.en.p, k), n: S3.uni(t.en.n.map((x, i) => x * k[i])), g: g / mod.tam }), `Vaciado con pared de ${fmt(g)} mm.`);
}
const alPlano2 = (t, p) => { const c = { ...C }; Object.assign(C, t.cam); coloca(); const r = alPlano(p); Object.assign(C, c); coloca(); return r; };
const dice = (g, m) => ({ giro: g.cerrado ? 'Revolución completa' : `Revolución ${g.ang}°`, ext: m && `Extrusión ${fmt(Math.abs(m.fondo))} mm`, esc: m && `${g.s > 0 ? 'Agranda' : 'Reduce'} a ${Math.round(m.esc * 100)} %`, casi: 'Para el eje, toca dos puntos', sinEje: 'Primero toca dos puntos para el eje' })[g.k];
function empieza(p) {
  if (pluma) { if (meta) { Object.assign(C, meta); meta = null; } coloca(); tr = { p: [p], pluma: true }; return; }
  if (mod.op && !activas(mod).length) { di('Todas las piezas están quitadas.'); return; }
  if (meta) { Object.assign(C, meta); meta = null; } coloca(); const o = px([C.x, C.y, C.z]), z = px([C.x, C.y, C.z + C.d * .02]);
  tr = { p: [p], base: mod, B: cajaPx(mod), cam: { ...C }, ppm: pxmm(), plano: esFrente(), zPx: [z[0] - o[0], z[1] - o[1]], k: null };
  if (!mod.op && !demo) { const t = tr; t.reloj = setTimeout(() => { if (tr === t && t.p.every(q => dist(t.p[0], q) < 9) && toca(t.p[0])) { t.hecho = true; navigator.vibrate?.(30); } }, 500); }
  if (mod.op && ultimo) {
    const e = cam.matrixWorld.elements, t = tr; Object.assign(t, { tres: true, def: deformar, ejes, P: ultimo.P, L: ultimo.L, sil: silueta(ultimo.P, ultimo.N), caja: cota3(mod), ejeX: [e[0], e[1], e[2]], ejeY: [e[4], e[5], e[6]] }); t.en = t.sil.toca(p, 30); t.dBor = t.sil.borde(p).d;
    // Mantener pulsado sin moverse: corte. Tocando la pieza en «Deformar» se espera más, para no confundirlo con un tirón lento.
    if (!demo && !ejes) t.reloj = setTimeout(() => { if (tr === t && dist(t.p[0], t.p.at(-1)) < 5) { t.corte = true; t.p = [t.p.at(-1)]; navigator.vibrate?.(30); di('Corte: traza la línea', true); lapiz(); } }, deformar && t.en ? 750 : 480);
  }
}
function sigue(p) {
  if (!tr || tr.hecho || dist(p, tr.p.at(-1)) < 2.5) return; tr.p.push(p); lapiz();
  if (!tr.pend) { tr.pend = true; const t = tr; requestAnimationFrame(() => { t.pend = false; if (tr === t) vivo(); }); }
}
function vivo() {
  if (tr.pluma) { const g = reconoce(tr.p); di(g ? g.n : '…', true); return; }
  if (tr.tres) return vivo3(); if (!activas(mod).length) return; const g = lee(tr.p, tr.B, tr.base, false), m = g && aplica(g, tr), k = g?.k || null; lapiz();
  if (g) di(dice(g, m), true); else di('…', true);
  const ver = m || tr.base; if (ver !== tr.ver) { dibuja(ver, 40); tr.ver = ver; }
  if (k !== tr.k) {
    tr.k = k;
    if (k === 'ext' && tr.plano) { const s = g.dx * g.dy < 0 ? 1 : -1, c = caja(activas(tr.base)); ve({ x: 0, y: 0, z: 0, d: tr.cam.d * 1.25, th: .5 * s, ph: .36, ...(c && { x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2 }) }); tr.s = s; }
    else if (k === 'giro' && tr.plano) ve({ ...tr.cam, d: tr.cam.d * 1.5, th: .5, ph: .36 });
    else if (tr.plano) ve({ ...tr.cam });
  }
}
function suelta() {
  if (!tr) return; const t = tr; if (t.pluma) { tr = null; lapiz(); di(''); trazoPluma(t.p); return; } clearTimeout(t.reloj); if (t.tres) { tr = null; lapiz(); suelta3(t); return; } tr = null; lapiz(); if (t.hecho) return; if (!activas(mod).length) { di('Todas las piezas están quitadas. Mantén pulsada una para ponerla.'); return; }
  if (Math.max(...t.p.map(q => dist(q, t.p[0]))) < 9) { dibuja(mod); tocaEje(t.p[0]); return; } puntoEje = null; lapiz();
  const g = lee(t.p, t.B, t.base, true), m = g && aplica(g, t);
  if (!m) { dibuja(mod); if (t.plano) ve({ ...t.cam }); di(g?.k === 'casi' ? 'Para el eje de giro, toca dos puntos. Para la extrusión, empieza el trazo dentro del dibujo.' : g?.k === 'sinEje' ? 'Antes del círculo, pon el eje: toca dos puntos.' : 'No he entendido el gesto. Prueba otra vez.'); return; }
  fija(m);
  di(dice(g, m) + (g.k === 'ext' || g.k === 'giro' ? '. Pulsa «Deformar» para trabajar la forma.' : '')); if (g.k === 'esc') { const b = cajaEn(m); if (b.w > W * .8 || b.h > H * .8 || Math.max(b.w / W, b.h / H) < .3) { ve(encuadre(!m.op || esFrente())); } else if (t.plano) ve({ ...t.cam }); } else if (t.plano) tresD(t.s || 1); else ve(encuadre(false));
}
const cajaEn = m => { coloca(); return cajaPx(m); };
// Mantener pulsada una pieza del dibujo la quita o la pone.
function toca(p) {
  if (mod.op || !p) return false; coloca(); const q = alPlano(p); if (!q) return false; const i = piezas(mod).findIndex(pz => enPieza(q, pz)); if (i < 0) return false;
  const off = mod.off.includes(i) ? mod.off.filter(x => x !== i) : [...mod.off, i]; fija({ ...mod, off }); di(off.includes(i) ? 'Pieza quitada. Mantén pulsado otra vez para ponerla.' : 'Pieza puesta.'); return true;
}
/* ---- Eje de giro: la recta que pasa por dos toques ---- */
let puntoEje = null;
// Un toque cerca de una esquina del dibujo va a la esquina exacta.
function imanEje(p) { let m = 16, r = null; for (const pz of activas(mod)) for (const c of pz) for (const e of aristas(c)) if (e.viva) { const d = dist(px([...e.a, 0]), p); if (d < m) { m = d; r = e.a; } } return r ? { p: r, fijo: true } : { p: alPlano(p) }; }
function tocaEje(s) {
  if (mod.op) return; coloca(); const b = imanEje(s); if (!b.p) return;
  if (!puntoEje) { puntoEje = b; lapiz(); di('Primer punto del eje. Toca el segundo.'); return; }
  const a = puntoEje; puntoEje = null; if (dist(px([...a.p, 0]), px([...b.p, 0])) < 18) { lapiz(); di('Punto quitado.'); return; }
  let d = [b.p[0] - a.p[0], b.p[1] - a.p[1]]; const l = Math.hypot(...d), g = Math.atan2(Math.abs(d[1]), Math.abs(d[0])) / RAD, dos = a.fijo && b.fijo; let eje, n;
  if (g > (dos ? 89.9 : 85) || g < (dos ? .1 : 5)) { // Casi recto: vertical u horizontal exacto, con imán al centro y a los bordes.
    const t = g > 45 ? 'v' : 'h', i = t === 'v' ? 0 : 1, c = caja(activas(mod)), lo = i ? c.y0 : c.x0, tam = i ? c.h : c.w; let v = a.fijo ? a.p[i] : b.fijo ? b.p[i] : (a.p[i] + b.p[i]) / 2;
    if (!a.fijo && !b.fijo) for (const x of [lo + tam / 2, lo, lo + tam]) if (Math.abs(v - x) < tam * .035) v = x; eje = { t, c: v / mod.esc }; n = t === 'v' ? 'vertical' : 'horizontal';
  } else { d = d.map(x => x / l * Math.sign(d[1])); eje = { t: 'l', p: a.p.map(x => x / mod.esc), d }; n = `inclinado ${Math.round(Math.atan2(d[1], d[0]) / RAD)}°`; }
  fija({ ...mod, op: null, eje, ang: 360, lado: 'ambos', ops: [], tam: 1, ori: null }); lapiz(); frente(); di(`Eje ${n}. Ahora haz un círculo: cerrado, vuelta completa.`);
}
const ctx = $('trazo').getContext('2d');
function lapiz() {
  ctx.clearRect(0, 0, W, H);
  if (pluma) { ctx.strokeStyle = colTexto; ctx.lineWidth = 4; ctx.lineCap = ctx.lineJoin = 'round'; for (const t of pluma.tramos) { const q = t.map(p => px([...p, 0])); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.fillStyle = cGesto; for (const p of [q[0], q.at(-1)]) { ctx.beginPath(); ctx.arc(...p, 7, 0, 7); ctx.fill(); } } }
  if (puntoEje && !mod.op && !pluma) { const q = px([...puntoEje.p, 0]); ctx.fillStyle = cGesto; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(...q, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  if (!tr) return; ctx.strokeStyle = cGesto; ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); tr.p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke();
  for (const q of [tr.p[0], tr.p.at(-1)]) { ctx.beginPath(); ctx.arc(...q, 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); }
  if (tr.corte && tr.p.length > 1) { const a = tr.p[0], b = tr.p.at(-1), l = dist(a, b) || 1, u = [(b[0] - a[0]) / l * 2e3, (b[1] - a[1]) / l * 2e3]; ctx.setLineDash([10, 7]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0] - u[0], a[1] - u[1]); ctx.lineTo(b[0] + u[0], b[1] + u[1]); ctx.stroke(); ctx.setLineDash([]); }
  if (tr.punto) { const [a, b] = tr.punto; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = cGesto; ctx.beginPath(); ctx.arc(...b, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); }
}
function cancela() { if (!tr) return; const t = tr; tr = null; clearTimeout(t.reloj); lapiz(); if (t.pluma) { di(''); return; } dibuja(mod); if (t.plano) ve({ ...t.cam }, true); di(''); }
