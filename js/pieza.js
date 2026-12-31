// 3Ddit · Estado de la pieza y construcción del sólido.
/* ================= Estado ================= */
// dib: piezas en mm centradas en el origen. mod: receta del sólido. Todo se recalcula a partir de los dos.
let dib = null, mod = null, hist = [], ih = 0;
const nuevo = off => ({ op: null, fondo: 30, eje: null, ang: 360, lado: 'ambos', esc: 1, off, ops: [], f0: 0, tam: 1, zona: 30, ori: null });
let cacheP = {};
function piezas(m) { if (m.esc === 1) return dib.piezas; if (cacheP.k !== m.esc || cacheP.d !== dib) cacheP = { k: m.esc, d: dib, v: dib.piezas.map(pz => pz.map(r => r.map(p => [p[0] * m.esc, p[1] * m.esc]))) }; return cacheP.v; }
const activas = m => piezas(m).filter((_, i) => !m.off.includes(i));
const perfilDe = m => perfil(activas(m), m.eje, m.esc, m.lado, m.off.join());
function guarda() { try { localStorage.setItem('d3dit', JSON.stringify({ dib, mod })); } catch { } }
// Cada paso recuerda su dibujo: deshacer también recupera el trabajo anterior a «Nuevo», «Abrir» o un ejemplo.
const deQuien = new WeakMap();
function apunta(m) { hist.length = hist.length ? ih + 1 : 0; hist.push(m); ih = hist.length - 1; deQuien.set(m, dib); }
function fija(m) { mod = m; puntoEje = null; if (demo) { dibuja(m); return; } apunta(m); if (hist.length > 80) { hist.shift(); ih--; } guarda(); pinta(); }
function carga(nombre, { mat, claras }) {
  let a = normaliza(mat), b = normaliza(claras); const tot = a.concat(b); if (!tot.length) throw Error('No hay ninguna forma cerrada en este dibujo.');
  const c = caja(tot), cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, min = c.w * c.h * 1e-5;
  const mv = l => l.filter(p => Math.abs(area(p[0])) > min).map(pz => pz.map(r => red(r.map(p => [p[0] - cx, p[1] - cy]))));
  a = mv(a); b = mv(b); dib = { nombre, piezas: a.concat(b) };
  mod = nuevo(b.map((_, i) => a.length + i)); apunta(mod); cacheS.clear(); pluma = puntoEje = null; deformar = ejes = false; guarda(); modo(false); pinta(); frente(true);
  di(dib.piezas.length > 1 ? 'Traza un gesto. Mantén pulsada una pieza para quitarla o ponerla.' : 'Traza un gesto con el dedo sobre el dibujo.');
}

/* ================= Sólidos ================= */
const CREST = Math.cos(35 * RAD);
// Normales por arista: suaves en las curvas, marcadas en las esquinas.
function aristas(r) {
  const n = r.length, N = r.map((p, i) => { const q = r[(i + 1) % n], l = dist(p, q); return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
  const viva = N.map((b, i) => { const a = N[(i + n - 1) % n]; return a[0] * b[0] + a[1] * b[1] < CREST; });
  const med = N.map((b, i) => { const a = N[(i + n - 1) % n], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  return r.map((p, i) => { const j = (i + 1) % n; return { a: p, b: r[j], na: viva[i] ? N[i] : med[i], nb: viva[j] ? N[i] : med[j], viva: viva[i] }; });
}
function malla() {
  const P = [], N = [], L = [];
  const tri = (a, b, c, na, nb, nc) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (x * x + y * y + z * z < 1e-16) return;
    if (x * (na[0] + nb[0] + nc[0]) + y * (na[1] + nb[1] + nc[1]) + z * (na[2] + nb[2] + nc[2]) < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    P.push(...a, ...b, ...c); N.push(...na, ...nb, ...nc);
  };
  return { P, N, L, tri };
}
const v2 = r => r.map(p => new T.Vector2(p[0], p[1]));
function tapa(pz, f) { const pts = pz.flat(); for (const [a, b, c] of T.ShapeUtils.triangulateShape(v2(pz[0]), pz.slice(1).map(v2))) f(pts[a], pts[b], pts[c]); }
function extrusion(polis, z) {
  const m = malla(), s = Math.sign(z);
  for (const pz of polis) {
    tapa(pz, (a, b, c) => { for (const [h, n] of [[0, -s], [z, s]]) { const v = [0, 0, n]; m.tri([...a, h], [...b, h], [...c, h], v, v, v); } });
    for (const r of pz) for (const e of aristas(r)) {
      const na = [...e.na, 0], nb = [...e.nb, 0], a0 = [...e.a, 0], b0 = [...e.b, 0], a1 = [...e.a, z], b1 = [...e.b, z];
      m.tri(a0, b0, b1, na, nb, nb); m.tri(a0, b1, a1, na, nb, na); m.L.push(...a0, ...b0, ...a1, ...b1); if (e.viva) m.L.push(...a0, ...a1);
    }
  }
  return m;
}
// Eje de giro: 'v' y 'h' guardan su posición en c; 'l' es una recta cualquiera, por el punto p y con dirección d.
// Aquí sale siempre como punto o, dirección d y lado n hacia el que crece el radio.
const rectaEje = (e, esc) => e.t === 'v' ? { o: [e.c * esc, 0], d: [0, 1], n: [1, 0] } : e.t === 'h' ? { o: [0, e.c * esc], d: [1, 0], n: [0, 1] } : { o: e.p.map(x => x * esc), d: e.d, n: [e.d[1], -e.d[0]] };
// Perfil de giro: coordenadas (radio, altura). Lo que cruza el eje se parte y se suma por los dos lados.
let cachePerfil = {};
function perfil(polis, eje, esc, lado, id) {
  const k = JSON.stringify([eje, esc, lado, id]); if (cachePerfil.k === k && cachePerfil.d === dib) return cachePerfil.v;
  const { o, d, n } = rectaEje(eje, esc), G = 1e5, lados = s => clip.intersection(polis.map(pz => pz.map(r => red(r.map(p => { const x = p[0] - o[0], y = p[1] - o[1]; return [s * (x * n[0] + y * n[1]), x * d[0] + y * d[1]]; })))), [[[0, -G], [G, -G], [G, G], [0, G]]]);
  let A = lado !== 'men' ? lados(1) : [], B = lado !== 'mas' ? lados(-1) : [], v;
  try { v = A.length && B.length ? clip.union(A, B) : A.length ? A : B; } catch { const t = m => m.reduce((s, p) => s + Math.abs(area(p[0])), 0); v = t(A) > t(B) ? A : B; }
  v = normaliza(v); cachePerfil = { k, d: dib, v }; return v;
}
function revolucion(per, eje, esc, grados, pasos) {
  const m = malla(), todo = grados >= 360, n = Math.max(3, Math.ceil(pasos * grados / 360)), { o, d, n: u } = rectaEje(eje, esc);
  const cs = Array.from({ length: n + 1 }, (_, i) => { const t = (todo ? i % n : i) * grados / n * RAD; return [Math.cos(t), Math.sin(t)]; });
  const V = (p, q) => { const r = p[0] < 1e-3 ? 0 : p[0], x = r * q[0]; return [o[0] + d[0] * p[1] + u[0] * x, o[1] + d[1] * p[1] + u[1] * x, -r * q[1] || 0]; };
  const D = (p, q) => [d[0] * p[1] + u[0] * p[0] * q[0], d[1] * p[1] + u[1] * p[0] * q[0], -p[0] * q[1]];
  for (const pz of per) {
    if (!todo) tapa(pz, (a, b, g) => { for (const [q, s] of [[cs[0], 1], [cs[n], -1]]) { const w = [u[0] * s * q[1], u[1] * s * q[1], s * q[0]]; m.tri(V(a, q), V(b, q), V(g, q), w, w, w); } });
    for (const r of pz) for (const e of aristas(r)) {
      if (!todo) for (const q of [cs[0], cs[n]]) m.L.push(...V(e.a, q), ...V(e.b, q));
      if (e.a[0] < 1e-3 && e.b[0] < 1e-3) continue;
      for (let i = 0; i < n; i++) {
        const q = cs[i], w = cs[i + 1], a0 = V(e.a, q), b0 = V(e.b, q), a1 = V(e.a, w), b1 = V(e.b, w), A = D(e.na, q), B = D(e.nb, q), C = D(e.na, w), E = D(e.nb, w);
        m.tri(a0, b0, b1, A, B, E); m.tri(a0, b1, a1, A, E, C); if (e.viva && e.a[0] > 1e-3) m.L.push(...a0, ...a1);
      }
    }
  }
  return m;
}
function base3(m, pasos) {
  const pol = activas(m); if (!pol.length) return null;
  if (m.op === 'ext') return extrusion(pol, m.ops.length ? m.f0 : m.fondo);
  if (m.op === 'rev') return revolucion(perfilDe(m), m.eje, m.esc, m.ang, pasos);
  return null;
}
/* Las operaciones (m.ops) se guardan en el espacio de la pieza sin tamaño. Después se aplica el tamaño y, en una extrusión, el cambio de fondo. */
const factor = m => { const t = m.tam; return [t, t, m.op === 'ext' && m.ops.length ? t * m.fondo / m.f0 : t]; };
const entre = (p, k) => p.map((x, i) => x / k[i]);
const agrega = (m, o) => ({ ...m, f0: m.ops.length ? m.f0 : m.fondo, ops: [...m.ops, o] });
const cambiaUlt = (m, o) => ({ ...m, ops: [...m.ops.slice(0, -1), { ...m.ops.at(-1), ...o }] });
// Figura añadida sobre una cara: extrusión del dibujo entre z0 y z1, llevada a su plano.
function mallaUne(o) { const e = extrusion(o.pol, o.z1 - o.z0).P, P = new Array(e.length), { o: O, u, v, n } = o.M; for (let i = 0; i < e.length; i += 3) for (let k = 0; k < 3; k++) P[i + k] = (O[k] + u[k] * e[i] + v[k] * e[i + 1] + n[k] * (e[i + 2] + o.z0)) / o.k3[k]; return P; }
const cacheS = new Map(); let finS = {};
// estricto: si una operación falla, avisa. Si no, la salta y sigue con las demás.
function solido(m, pasos = 120, estricto) {
  if (!m.op) return null; const k = JSON.stringify([m.op, m.ops.length ? m.f0 : m.fondo, m.eje, m.ang, m.lado, m.esc, m.off, pasos]), cl = i => k + JSON.stringify(m.ops.slice(0, i));
  let i = m.ops.length; while (i > 0 && !cacheS.has(cl(i))) i--; let s = cacheS.get(cl(i));
  const mete = (c, v) => { cacheS.delete(c); cacheS.set(c, v); if (cacheS.size > 6) cacheS.delete(cacheS.keys().next().value); };
  if (!s) { s = base3(m, pasos); if (!s) return null; } mete(cl(i), s);
  let salto = false; for (; i < m.ops.length; i++) { const o = m.ops[i]; try { s = S3.opera(s, o.k === 'une' ? { ...o, malla: mallaUne } : o); } catch (e) { if (estricto) throw e; salto = true; continue; } if (!salto) mete(cl(i + 1), s); }
  const f = factor(m); if (finS.s !== s || finS.f !== f.join()) finS = { s, f: f.join(), v: S3.estira(s, f) }; return finS.v;
}
// Prueba el cambio antes de guardarlo. Avisa primero, porque puede tardar.
function intenta(m, msj, tras) {
  const era = demo; di('Calculando…', true); setTimeout(() => {
    if (demo !== era) return; // La demostración ya se ha cerrado.
    try { const s = solido(m, 120, true); if (!s?.P.length) throw Error('No queda pieza con esa operación.'); } catch (e) { if (demo) dibuja(mod); else pinta(); di(/^(No |La |El )/.test(e?.message) ? e.message : 'Esa operación no se puede hacer en esta pieza.'); return; }
    fija(m); di(msj); tras?.();
  }, 30);
}
