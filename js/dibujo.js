// 3Ddit · Polígonos, importación (SVG, DXF, imagen) y ejemplos.
const T = V3, clip = T.clip, $ = i => document.getElementById(i), RAD = Math.PI / 180;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const fmt = n => (Math.round(n * 10) / 10).toLocaleString('es-ES');

/* ================= Polígonos ================= */
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const red = r => r.map(p => [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4]);
// Quita puntos repetidos y alineados: así las tapas y las paredes comparten todos los vértices.
function limpia(r) {
  let a = r.filter((p, i) => dist(p, r[(i + r.length - 1) % r.length]) > 2e-4), n;
  do { n = a.length; a = a.filter((p, i) => { const q = a[(i + n - 1) % n], s = a[(i + 1) % n]; return Math.abs((p[0] - q[0]) * (s[1] - p[1]) - (p[1] - q[1]) * (s[0] - p[0])) > 1e-6; }); } while (a.length < n && a.length > 2);
  return a;
}
// Exterior en sentido antihorario, huecos en horario.
function normaliza(multi) {
  const sal = [];
  for (const pol of multi) {
    const rs = pol.map(limpia).filter(r => r.length > 2 && Math.abs(area(r)) > 1e-3);
    if (!rs.length) continue;
    rs.forEach((r, i) => { if ((area(r) > 0) !== (i === 0)) r.reverse(); });
    sal.push(rs);
  }
  return sal;
}
const dentro = (p, r) => { let d = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
const enPieza = (p, pz) => pz.reduce((d, r) => dentro(p, r) ? !d : d, false);
function caja(polis) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const pz of polis) for (const p of pz[0]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
function xor(rings) { return rings.length ? clip.xor(...rings.map(r => [red(r)])) : []; }

/* ================= Importar ================= */
// Une tramos abiertos por sus extremos hasta cerrar contornos.
function encadena(tramos, tol) {
  const cerr = [], ab = [];
  for (const t of tramos) if (t.length > 1) (t.length > 3 && dist(t[0], t.at(-1)) <= tol ? cerr : ab).push(t.slice());
  while (ab.length) {
    let c = ab.pop(), sigue = true;
    while (sigue && dist(c[0], c.at(-1)) > tol) {
      sigue = false;
      for (let i = 0; i < ab.length; i++) {
        const t = ab[i], f = c.at(-1);
        if (dist(f, t[0]) <= tol) c = c.concat(t.slice(1)); else if (dist(f, t.at(-1)) <= tol) c = c.concat(t.slice(0, -1).reverse()); else continue;
        ab.splice(i, 1); sigue = true; break;
      }
    }
    if (c.length > 3 && dist(c[0], c.at(-1)) <= tol) cerr.push(c);
  }
  return cerr.map(r => r.slice(0, -1));
}
function deSVG(txt) {
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml'), raiz = doc.documentElement;
  if (raiz.nodeName.toLowerCase() !== 'svg') throw Error('El archivo SVG no se puede leer.');
  const ld = new T.SVGLoader(); ld.defaultDPI = 96;
  const paths = ld.parse(txt).paths;
  // Paso a milímetros con el tamaño declarado del documento.
  const vb = (raiz.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), wa = raiz.getAttribute('width') || '';
  const u = { mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72, pc: 25.4 / 6, px: 25.4 / 96, '': 25.4 / 96 }[(wa.match(/[a-z%]*$/i) || [''])[0].toLowerCase()];
  const k = vb.length === 4 && vb[2] > 0 && parseFloat(wa) > 0 && u ? parseFloat(wa) * u / vb[2] : 25.4 / 96;
  const puntos = sp => {
    const o = [];
    for (const c of sp.curves) {
      const n = c.isLineCurve ? 1 : lim(Math.ceil(Math.sqrt(c.getLength() * k) * 5), 8, 90);
      for (const p of c.getPoints(n)) { const q = [p.x * k, -p.y * k]; if (!o.length || dist(o.at(-1), q) > 1e-5) o.push(q); }
    }
    return o;
  };
  let mat = [], claras = [], lineas = [];
  for (const p of paths) {
    const st = p.userData.style || {}, f = st.fill === undefined ? '#000' : st.fill, tr = p.subPaths.map(puntos).filter(r => r.length > 1);
    if (st.visibility === 'hidden' || st.display === 'none' || !tr.length) continue;
    if (f === 'none' || f === 'transparent' || st.fillOpacity === 0) { if (st.stroke && st.stroke !== 'none') lineas.push(...tr); continue; }
    const rs = tr.filter(r => r.length > 2 && Math.abs(area(r)) > 1e-4).map(red);
    if (!rs.length) continue;
    let zona;
    if (st.fillRule === 'evenodd') zona = xor(rs);
    else {
      const s = Math.sign(area(rs.reduce((a, b) => Math.abs(area(b)) > Math.abs(area(a)) ? b : a)));
      const mas = rs.filter(r => area(r) * s > 0), men = rs.filter(r => area(r) * s < 0);
      zona = clip.union(...mas.map(r => [r])); if (men.length) zona = clip.difference(zona, ...men.map(r => [r]));
    }
    const c = p.color, lum = f.startsWith('url') ? 0 : (() => { const h = c.getHex(); return ((h >> 16) * .3 + (h >> 8 & 255) * .59 + (h & 255) * .11) / 255; })();
    // Se pinta en orden, como el propio SVG: lo oscuro añade, lo blanco vacía.
    if (mat.length) mat = clip.difference(mat, zona);
    if (claras.length) claras = clip.difference(claras, zona);
    if (lum < .7) mat = mat.length ? clip.union(mat, zona) : zona;
    else if (lum < .95) claras = claras.length ? clip.union(claras, zona) : zona;
  }
  if (!mat.length && lineas.length) mat = xor(encadena(lineas, .05));
  if (!mat.length) { mat = claras; claras = []; }
  if (!mat.length) throw Error(doc.querySelector('text') ? 'El SVG solo tiene texto. Conviértelo en curvas y vuelve a guardarlo.' : 'No hay ninguna forma cerrada en este SVG.');
  return { mat, claras };
}
function deDXF(txt) {
  const l = txt.split(/\r?\n/), g = [];
  for (let i = 0; i + 1 < l.length; i += 2) g.push([parseInt(l[i]), l[i + 1].trim()]);
  const iu = g.findIndex(x => x[1] === '$INSUNITS'), k = { 1: 25.4, 2: 304.8, 5: 10, 6: 1000 }[iu >= 0 ? +g[iu + 1][1] : 4] || 1;
  let i = g.findIndex((x, j) => x[1] === 'ENTITIES' && g[j - 1]?.[1] === 'SECTION') + 1;
  if (!i) throw Error('El DXF no tiene entidades. Guárdalo como DXF de texto (ASCII).');
  const ent = [];
  for (; i < g.length && g[i][1] !== 'ENDSEC'; i++) if (g[i][0] === 0) ent.push({ t: g[i][1], d: [] }); else ent.at(-1)?.d.push(g[i]);
  const tr = [], arco = (cx, cy, r, a, b) => { const n = Math.max(4, Math.ceil(Math.abs(b - a) / RAD / 4)); return Array.from({ length: n + 1 }, (_, j) => { const t = a + (b - a) * j / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }); };
  const poli = (vs, cerrada) => {
    const o = [];
    for (let j = 0; j < vs.length; j++) {
      const a = vs[j], b = vs[(j + 1) % vs.length]; o.push([a[0], a[1]]);
      if (j === vs.length - 1 && !cerrada) break;
      if (a[2]) {
        const th = 4 * Math.atan(a[2]), d = dist(a, b); if (!d) continue;
        const r = d / 2 / Math.sin(th / 2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, h = r * Math.cos(th / 2);
        const cx = mx - (b[1] - a[1]) / d * h, cy = my + (b[0] - a[0]) / d * h, a0 = Math.atan2(a[1] - cy, a[0] - cx);
        o.push(...arco(cx, cy, Math.abs(r), a0, a0 + th).slice(1, -1));
      }
    }
    if (cerrada) o.push(o[0].slice()); tr.push(o);
  };
  let pl = null;
  for (const e of ent) {
    const v = (c, def = 0) => { const x = e.d.find(q => q[0] === c); return x ? +x[1] : def; };
    if (e.t === 'LINE') tr.push([[v(10), v(20)], [v(11), v(21)]]);
    else if (e.t === 'CIRCLE') tr.push(arco(v(10), v(20), v(40), 0, 2 * Math.PI));
    else if (e.t === 'ARC') { let a = v(50) * RAD, b = v(51) * RAD; if (b <= a) b += 2 * Math.PI; tr.push(arco(v(10), v(20), v(40), a, b)); }
    else if (e.t === 'ELLIPSE') { const mx = v(11), my = v(21), q = v(40), a = v(41), b = v(42, 2 * Math.PI); tr.push(arco(0, 0, 1, a, b <= a ? b + 2 * Math.PI : b).map(p => [v(10) + p[0] * mx - p[1] * my * q, v(20) + p[0] * my + p[1] * mx * q])); }
    else if (e.t === 'LWPOLYLINE') { const vs = []; for (const [c, x] of e.d) if (c === 10) vs.push([+x, 0, 0]); else if (vs.length && c === 20) vs.at(-1)[1] = +x; else if (vs.length && c === 42) vs.at(-1)[2] = +x; if (vs.length) poli(vs, v(70) & 1); }
    else if (e.t === 'POLYLINE') pl = { vs: [], c: v(70) & 1 };
    else if (e.t === 'VERTEX' && pl) pl.vs.push([v(10), v(20), v(42)]);
    else if (e.t === 'SEQEND' && pl) { if (pl.vs.length) poli(pl.vs, pl.c); pl = null; }
    else if (e.t === 'SPLINE') {
      const p = v(71, 3), kn = [], cp = [], ws = []; for (const [c, x] of e.d) if (c === 40) kn.push(+x); else if (c === 41) ws.push(+x); else if (c === 10) cp.push([+x, 0]); else if (c === 20) cp.at(-1)[1] = +x;
      if (cp.length <= p || kn.length < cp.length + p + 1) continue;
      const o = [], N = cp.length * 10, a = kn[p], b = kn[cp.length];
      for (let j = 0; j <= N; j++) {
        const t = a + (b - a) * j / N; let s = p; while (s < cp.length - 1 && t >= kn[s + 1]) s++;
        const d = Array.from({ length: p + 1 }, (_, q) => { const c = cp[s - p + q], w = ws[s - p + q] ?? 1; return [c[0] * w, c[1] * w, w]; });
        for (let r = 1; r <= p; r++) for (let q = p; q >= r; q--) { const lo = kn[q + s - p], den = kn[q + 1 + s - r] - lo, f = den ? (t - lo) / den : 0; d[q] = d[q].map((z, m) => (1 - f) * d[q - 1][m] + f * z); }
        o.push([d[p][0] / d[p][2], d[p][1] / d[p][2]]);
      }
      tr.push(o);
    }
  }
  const rs = encadena(tr.map(t => t.map(p => [p[0] * k, p[1] * k])), .05);
  if (!rs.length) throw Error('No hay ningún contorno cerrado en este DXF.');
  return { mat: xor(rs), claras: [] };
}
async function deImagen(blob) {
  const url = URL.createObjectURL(blob), im = new Image();
  await new Promise((s, n) => { im.onload = s; im.onerror = () => n(Error('Ese archivo no es un SVG, un DXF ni una imagen que se pueda leer.')); im.src = url; });
  const e = Math.min(1, 900 / Math.max(im.width, im.height)), w = Math.round(im.width * e) + 4, h = Math.round(im.height * e) + 4, c = document.createElement('canvas');
  c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 2, 2, w - 4, h - 4); URL.revokeObjectURL(url);
  const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), hist = new Array(256).fill(0);
  for (let i = 0; i < w * h; i++) { L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; hist[Math.min(255, L[i] | 0)]++; }
  let sT = 0, sB = 0, nB = 0, mejor = -1, um = 128; hist.forEach((n, i) => sT += i * n);
  for (let i = 0; i < 256; i++) { nB += hist[i]; sB += i * hist[i]; const nF = w * h - nB; if (!nB || !nF) continue; const v = nB * nF * (sB / nB - (sT - sB) / nF) ** 2; if (v > mejor) { mejor = v; um = i + 1; } }
  um = lim(um, 70, 185);
  let osc = 0; for (const [a, b] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]) if (L[b * w + a] < um) osc++;
  if (osc > 2) { for (let i = 0; i < w * h; i++) L[i] = 255 - L[i]; um = 255 - um; }
  const S = new Float32Array(w * h).fill(255);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { if (i < 2 || j < 2 || i > w - 3 || j > h - 3) continue; let s = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) s += L[(j + q) * w + i + p] * (p && q ? 1 : p || q ? 2 : 4); S[j * w + i] = s / 16; }
  // Marching squares: segmentos con lo oscuro siempre al mismo lado.
  const sig = new Map(), pos = new Map(), ho = (i, j) => { const k = (j * w + i) * 2; if (!pos.has(k)) { const a = S[j * w + i], b = S[j * w + i + 1]; pos.set(k, [i + (um - a) / (b - a), j]); } return k; }, ve = (i, j) => { const k = (j * w + i) * 2 + 1; if (!pos.has(k)) { const a = S[j * w + i], b = S[(j + 1) * w + i]; pos.set(k, [i, j + (um - a) / (b - a)]); } return k; };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const o = (S[j * w + i] < um) | (S[j * w + i + 1] < um) << 1 | (S[(j + 1) * w + i + 1] < um) << 2 | (S[(j + 1) * w + i] < um) << 3; if (!o || o === 15) continue;
    const t = () => ho(i, j), r = () => ve(i + 1, j), b = () => ho(i, j + 1), l = () => ve(i, j), s = (p, q) => sig.set(p, q);
    ({ 1: () => s(l(), t()), 2: () => s(t(), r()), 3: () => s(l(), r()), 4: () => s(r(), b()), 5: () => { s(l(), t()); s(r(), b()); }, 6: () => s(t(), b()), 7: () => s(l(), b()), 8: () => s(b(), l()), 9: () => s(b(), t()), 10: () => { s(t(), r()); s(b(), l()); }, 11: () => s(b(), r()), 12: () => s(r(), l()), 13: () => s(r(), t()), 14: () => s(t(), l()) })[o]();
  }
  const rs = [], dp = (p, tol) => { const o = [], f = (a, b) => { let m = 0, k = -1; const L2 = dist(p[a], p[b]) || 1e-9; for (let i = a + 1; i < b; i++) { const v = L2 < 1e-6 ? dist(p[i], p[a]) : Math.abs((p[b][0] - p[a][0]) * (p[a][1] - p[i][1]) - (p[a][0] - p[i][0]) * (p[b][1] - p[a][1])) / L2; if (v > m) { m = v; k = i; } } if (m > tol) { f(a, k); f(k, b); } else o.push(p[a]); }; const q = p.length >> 1; f(0, q); f(q, p.length - 1); return o; };
  while (sig.size) { const [ini] = sig.keys(); let k = ini; const r = []; while (sig.has(k)) { r.push(pos.get(k)); const n = sig.get(k); sig.delete(k); k = n; } if (r.length > 8 && Math.abs(area(r)) > w * h * 2e-4) { r.push(r[0]); rs.push(dp(r, .35)); } }
  if (!rs.length) throw Error('No encuentro ninguna forma en la imagen. Prueba con un dibujo de más contraste.');
  const k = 100 / Math.max(w, h); return { mat: xor(rs.map(r => r.map(p => [p[0] * k, -p[1] * k]))), claras: [] };
}

/* ================= Ejemplos ================= */
const EJ = [
  { n: 'Ejercicio 1011', s: `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" viewBox="-50 -50 100 134"><path d="M-47.500 0A47.500 47.500 0 0 1 47.500 0V50.320A46 46 0 0 1 36 80.750A54 54 0 0 0 -36 80.750A46 46 0 0 1 -47.500 50.320Z"/><path fill="#fff" d="M-33.500 9H33.500V26A33.500 33.500 0 0 1 -33.500 26Z"/><path fill="#fff" d="M-22.500 9.500V9A23.400 23.400 0 0 1 -15 -11A43 43 0 0 0 -16 9V9.500Z"/><circle fill="#fff" cx="32" cy="25.500" r="12"/><path fill="#c8c4c0" d="M33.500 17.640A8 8 0 0 1 33.500 33.360Z"/></svg>` },
  { n: 'Copa (medio perfil)', s: `<svg xmlns="http://www.w3.org/2000/svg" width="80mm" viewBox="-5 -5 80 130"><path d="M0 120H34C34 114 8 114 5 108C3 96 3 84 5 72C30 68 42 40 34 0H31C38 38 26 60 0 65Z"/></svg>` },
  { n: 'Placa con taladros', s: `<svg xmlns="http://www.w3.org/2000/svg" width="140mm" viewBox="-70 -45 140 90"><path fill-rule="evenodd" d="M-52 -34H52A12 12 0 0 1 64 -22V22A12 12 0 0 1 52 34H-52A12 12 0 0 1 -64 22V-22A12 12 0 0 1 -52 -34ZM-24 0A24 24 0 0 0 24 0A24 24 0 0 0 -24 0ZM-54 -18A5 5 0 0 0 -44 -18A5 5 0 0 0 -54 -18ZM44 -18A5 5 0 0 0 54 -18A5 5 0 0 0 44 -18ZM-54 18A5 5 0 0 0 -44 18A5 5 0 0 0 -54 18ZM44 18A5 5 0 0 0 54 18A5 5 0 0 0 44 18Z"/></svg>` }
];
