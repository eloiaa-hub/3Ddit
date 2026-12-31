// 3Ddit · Modo dibujo: reconoce lo que se traza con el dedo.
/* ================= Modo dibujo ================= */
// pluma: { mat, tramos } es el dibujo en curso; ph su historial. Los tramos sueltos se unen por los extremos hasta cerrarse.
let pluma = null, ph = [], ip = 0, exactas = true;
const mide = p => pxmm() && alPlano(p), IMAN = 24;
let volver = false, cara = null, plumaD = 0, camAnt = null;
// en: cara tocada del sólido, o { fuera: true } para el plano central. Sin nada, dibujo desde cero.
function abrePluma(en) {
  cancela(); esperaCara = false; suelo = puntoEje = null; const vacio = en?.nuevo; if (vacio) en = null; const propio = !en && !vacio && dib?.nombre === 'Dibujo', as = Math.min(1, W / H), aD = x => x / 2 / Math.tan(FOV / 2 * RAD); camAnt = { ...C }; cara = null; volver = !!vacio;
  if (en) {
    const [lo, hi] = cota3(mod), tm = Math.max(...hi.map((x, i) => x - lo[i])); let n = en.p ? en.n : [0, 0, 1]; const e = n.findIndex(x => Math.abs(x) > .985); if (e >= 0) n = n.map((x, i) => i === e ? Math.sign(x) : 0);
    const qi = inv(oriDe(mod)); let up = gira(qi, [0, 1, 0]); const pa = S3.dot(up, n); if (Math.abs(pa) > .9) up = gira(qi, [0, 0, -Math.sign(pa)]); const v = S3.uni(S3.sum(up, n, -S3.dot(up, n))), o = en.p || lo.map((x, i) => (x + hi[i]) / 2); if (!en.p && mod.op === 'rev') o[2] = 0;
    cara = { M: { o, u: S3.cruz(v, n), v, n }, sim: !en.p, tm }; plumaD = aD(tm * (en.p ? 1.3 : 1.9) / as) + tm / 2;
  } else { const c = propio && caja(dib.piezas); plumaD = aD(Math.max(120 / as, propio ? Math.max(c.h, c.w / as) * 1.3 : 0)); }
  pluma = { mat: propio ? dib.piezas.map(pz => pz.map(r => r.map(p => p.slice()))) : [], tramos: [] }; ph = [pluma]; ip = 0; modo(false); ve({ x: 0, y: 0, z: 0, th: 0, ph: 0, d: plumaD }, true);
  pinta(); di(vacio ? 'Lienzo en blanco. Dibuja con el dedo, o pulsa «Cancelar» para volver a lo anterior.' : !cara ? 'Dibuja con el dedo: líneas, arcos, círculos, rectángulos o a mano alzada.' : cara.sim ? 'Dibuja la figura en el plano central, por ejemplo un asa.' : 'Dibuja la figura sobre la cara.');
}
function cierraPluma() { let m = pluma.mat, c = 0; try { for (const t of pluma.tramos) if (t.length > 2) { m = sumaForma(m, t).mat; c++; } } catch { } return { m, c }; }
// Suma (s = 1) o resta (s = -1) la figura dibujada.
function unePluma(s) {
  const { m } = cierraPluma(); if (!m.length) { di('Todavía no hay ninguna forma cerrada.'); return; }
  const { o, u, v, n } = cara.M, P = solido(mod).P, Q = []; for (let i = 0; i < P.length; i += 3) { const d = [P[i] - o[0], P[i + 1] - o[1], P[i + 2] - o[2]]; Q.push(S3.dot(d, u), S3.dot(d, v), S3.dot(d, n)); }
  let z0, z1;
  if (cara.sim) { const q = s > 0 ? Math.max(1, Math.round(cara.tm * .15)) : Math.ceil(cara.tm * 2.2); z0 = -q / 2; z1 = q / 2; }
  else if (s < 0) { let mi = 0; for (let i = 2; i < Q.length; i += 3) mi = Math.min(mi, Q[i]); z0 = Math.floor(mi) - 1; z1 = cara.tm * .05 + .5; }
  else { // En caras curvas la figura entra lo justo para tocar la superficie en todo su contorno.
    let hun = 0; for (const pz of m) { const r = pz[0], pa = Math.max(1, Math.floor(r.length / 24)); for (let j = 0; j < r.length; j += pa) { const [x, y] = r[j]; let z = -1e9; for (let i = 0; i < Q.length; i += 9) { const D = (Q[i + 3] - Q[i]) * (Q[i + 7] - Q[i + 1]) - (Q[i + 6] - Q[i]) * (Q[i + 4] - Q[i + 1]); if (Math.abs(D) < 1e-9) continue; const b = ((x - Q[i]) * (Q[i + 7] - Q[i + 1]) - (Q[i + 6] - Q[i]) * (y - Q[i + 1])) / D, c = ((Q[i + 3] - Q[i]) * (y - Q[i + 1]) - (x - Q[i]) * (Q[i + 4] - Q[i + 1])) / D; if (b < 0 || c < 0 || b + c > 1) continue; const f = Q[i + 2] + b * (Q[i + 5] - Q[i + 2]) + c * (Q[i + 8] - Q[i + 2]); if (f < .5) z = Math.max(z, f); } if (z > -1e8) hun = Math.max(hun, -z); } }
    z0 = -Math.min(hun, cara.tm * .4) - .3; z1 = Math.max(1, Math.round(cara.tm * .2)); }
  const op = { k: 'une', s, pol: m, M: cara.M, sim: cara.sim, z0, z1, k3: factor(mod) }; pluma = null; ve(camAnt, true); pinta(); intenta(agrega(mod, op), `Figura ${s > 0 ? 'sumada' : 'restada'}. Ajusta el fondo abajo.`, () => ve(encuadre(false)));
}
function fijaPluma(x) { pluma = x; ph.length = ip + 1; ph.push(x); ip++; pinta(); }
const remuestra = (p, paso) => { const o = [p[0]]; let r = 0; for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; let d = dist(a, b); while (r + d >= paso) { const t = (paso - r) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); d = dist(a, b); r = 0; } r += d; } if (dist(o.at(-1), p.at(-1)) > paso * .3) o.push(p.at(-1)); return o; };
const suaviza = (p, cerr) => { for (let k = 0; k < 4; k++) p = p.map((q, i) => { const n = p.length; if (!cerr && (!i || i === n - 1)) return q; const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return p; };
function esquinas(p, tol) { const o = [], f = (a, b) => { let m = 0, k = -1; const l = dist(p[a], p[b]); for (let i = a + 1; i < b; i++) { const v = l < 1e-6 ? dist(p[i], p[a]) : Math.abs((p[b][0] - p[a][0]) * (p[a][1] - p[i][1]) - (p[a][0] - p[i][0]) * (p[b][1] - p[a][1])) / l; if (v > m) { m = v; k = i; } } if (m > tol) { f(a, k); f(k, b); } else o.push(p[a]); }; f(0, p.length - 1); o.push(p.at(-1)); return o; }
// Desviación media de los puntos respecto a la poligonal.
const desvio = (p, q) => p.reduce((s, x) => { let m = 1e9; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = lim(((x[0] - a[0]) * (b[0] - a[0]) + (x[1] - a[1]) * (b[1] - a[1])) / l, 0, 1); m = Math.min(m, dist(x, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } return s + m; }, 0) / p.length;
// Reconoce qué se ha dibujado. Entra en píxeles y sale en mm, redondeado a 1 mm.
function reconoce(px0) {
  let largo = 0; for (let i = 1; i < px0.length; i++) largo += dist(px0[i], px0[i - 1]); if (largo < 16) return null;
  const p = remuestra(px0, 3), A = p[0], B = p.at(-1), L = dist(A, B), rd = q => q.map(Math.round), k = 1 / pxmm(), mm = q => mide(q);
  const x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1])), dg = Math.hypot(x1 - x0, y1 - y0);
  if (largo > 70 && L < Math.max(IMAN, .16 * largo) && Math.min(x1 - x0, y1 - y0) > .12 * dg) {
    const c = [(x0 + x1) / 2, (y0 + y1) / 2], a = (x1 - x0) / 2, b = (y1 - y0) / 2;
    if (exactas) {
      const rn = p.map(q => Math.hypot((q[0] - c[0]) / a, (q[1] - c[1]) / b)), me = rn.reduce((s, x) => s + x, 0) / rn.length, de = Math.sqrt(rn.reduce((s, x) => s + (x - me) ** 2, 0) / rn.length);
      if (de < .07) { const o = rd(mm(c)); let ra = Math.max(1, Math.round(a * k)), rb = Math.max(1, Math.round(b * k)); const cir = Math.abs(a - b) < .16 * Math.max(a, b); if (cir) ra = rb = Math.max(1, Math.round((a + b) / 2 * k)); return { n: cir ? `Círculo Ø ${2 * ra} mm` : `Elipse ${2 * ra} × ${2 * rb} mm`, cerr: Array.from({ length: 96 }, (_, i) => [o[0] + ra * Math.cos(i / 48 * Math.PI), o[1] + rb * Math.sin(i / 48 * Math.PI)]) }; }
      let i0 = 0; p.forEach((q, i) => { if (dist(q, c) > dist(p[i0], c)) i0 = i; }); const gi = [...p.slice(i0), ...p.slice(0, i0), p[i0]]; let v = esquinas(gi, .075 * dg);
      if (v.length > 3 && v.length < 9 && desvio(gi, v) < .022 * dg) {
        v = v.slice(0, -1); const an = (q, r) => Math.atan2(Math.abs(r[1] - q[1]), Math.abs(r[0] - q[0])) / RAD, recto = v.length === 4 && v.every((q, i) => { const x = an(q, v[(i + 1) % 4]); return x < 14 || x > 76; });
        if (recto) { const m0 = i => { const s = v.map(q => q[i]).sort((f, g) => f - g); return [(s[0] + s[1]) / 2, (s[2] + s[3]) / 2]; }, [xa, xb] = m0(0), [ya, yb] = m0(1), q = rd(mm([xa, yb])), s = rd(mm([xb, ya])); if (s[0] > q[0] && s[1] > q[1]) return { n: `Rectángulo ${s[0] - q[0]} × ${s[1] - q[1]} mm`, cerr: [q, [s[0], q[1]], s, [q[0], s[1]]] }; }
        return { n: v.length === 3 ? 'Triángulo' : `Polígono de ${v.length} lados`, cerr: v.map(q => rd(mm(q))) };
      }
    }
    return { n: 'Forma libre', cerr: suaviza(p, true).map(mm) };
  }
  // Abierto: recta, arco, poligonal o curva. Los extremos se pegan a los que ya hay.
  const ext = pluma.tramos.flatMap(t => [t[0], t.at(-1)]), pega = q => { let m = IMAN, r = null; for (const e of ext) { const d = dist(px([...e, 0]), q); if (d < m) { m = d; r = e; } } return r; }, a0 = pega(A), b0 = pega(B), fin = (o, n) => {
    const a = a0 || rd(o[0]); let b = b0 || rd(o.at(-1)); if (o.length > 2 && b0 && b0 === a0) b = a; const da = [a[0] - o[0][0], a[1] - o[0][1]], db = [b[0] - o.at(-1)[0], b[1] - o.at(-1)[1]], m = o.length - 1;
    return { n, ab: o.map((q, i) => i === 0 ? a : i === m ? b : [q[0] + da[0] * (1 - i / m) + db[0] * i / m, q[1] + da[1] * (1 - i / m) + db[1] * i / m]) };
  };
  let sep = 0; for (const q of p) sep = Math.max(sep, Math.abs((B[0] - A[0]) * (A[1] - q[1]) - (A[0] - q[0]) * (B[1] - A[1])) / (L || 1));
  if (exactas && sep < .07 * L) {
    const a = a0 || rd(mm(A)); let b = b0; if (!b) { b = mm(B); const g = Math.atan2(Math.abs(b[1] - a[1]), Math.abs(b[0] - a[0])) / RAD; if (g < 7) b = [b[0], a[1]]; else if (g > 83) b = [a[0], b[1]]; b = [Math.round(b[0]), b[1] === a[1] ? a[1] : Math.round(b[1])]; if (g > 83) b[0] = a[0]; }
    return dist(a, b) < .5 ? null : { n: `Línea ${fmt(dist(a, b))} mm`, ab: [a, b] };
  }
  if (exactas) {
    const n = p.length, m = p[n >> 1], d = 2 * (A[0] * (m[1] - B[1]) + m[0] * (B[1] - A[1]) + B[0] * (A[1] - m[1]));
    if (Math.abs(d) > 1) {
      const s = q => q[0] ** 2 + q[1] ** 2, c = [(s(A) * (m[1] - B[1]) + s(m) * (B[1] - A[1]) + s(B) * (A[1] - m[1])) / d, (s(A) * (B[0] - m[0]) + s(m) * (A[0] - B[0]) + s(B) * (m[0] - A[0])) / d], R = dist(A, c), er = Math.sqrt(p.reduce((z, q) => z + (dist(q, c) - R) ** 2, 0) / n);
      if (er < .035 * dg) { const t0 = Math.atan2(A[1] - c[1], A[0] - c[0]), g = q => (Math.atan2(q[1] - c[1], q[0] - c[0]) - t0 + 4 * Math.PI) % (2 * Math.PI), tb = g(B), giro = g(m) < tb ? tb : tb - 2 * Math.PI, N = Math.max(8, Math.ceil(Math.abs(giro) / RAD / 4)); return fin(Array.from({ length: N + 1 }, (_, i) => { const t = t0 + giro * i / N; return mm([c[0] + R * Math.cos(t), c[1] + R * Math.sin(t)]); }), `Arco R ${Math.round(R * k)} mm`); }
    }
    const v = esquinas(p, .06 * dg); if (v.length > 2 && v.length < 8 && desvio(p, v) < .018 * dg) return fin(v.map((q, i) => i && i < v.length - 1 ? rd(mm(q)) : mm(q)), `Línea quebrada de ${v.length - 1} tramos`);
  }
  return fin(suaviza(p, false).map(mm), 'Curva libre');
}
// Una forma cerrada dentro del material abre un hueco; en cualquier otro sitio, suma.
function sumaForma(mat, r) {
  const f = clip.union([red(r)]), sup = m => m.reduce((s, p) => s + p.reduce((q, x, i) => q + (i ? -1 : 1) * Math.abs(area(x)), 0), 0), M = mat.map(pz => pz.map(red)); if (!f.length || sup(f) < 1) return { mat, n: '' };
  const hueco = M.length && sup(clip.intersection(M, f)) > .97 * sup(f); return { mat: normaliza(hueco ? clip.difference(M, f) : M.length ? clip.union(M, f) : f), n: hueco ? 'Hueco: ' : '' };
}
function trazoPluma(px0) {
  const g = reconoce(px0); if (!g) { pinta(); return; }
  try {
    if (g.cerr) { const s = sumaForma(pluma.mat, g.cerr); fijaPluma({ ...pluma, mat: s.mat }); di(s.n + g.n); return; }
    let t = g.ab; const ig = (a, b) => dist(a, b) < 1e-6; let resto = pluma.tramos.slice(), otra = true;
    while (otra && !(t.length > 2 && ig(t[0], t.at(-1)))) { otra = false; for (let i = 0; i < resto.length; i++) { const c = resto[i]; let u = null; if (ig(t[0], c.at(-1))) u = [...c, ...t.slice(1)]; else if (ig(t.at(-1), c[0])) u = [...t, ...c.slice(1)]; else if (ig(t[0], c[0])) u = [...c.slice().reverse(), ...t.slice(1)]; else if (ig(t.at(-1), c.at(-1))) u = [...t, ...c.slice(0, -1).reverse()]; if (u) { t = u; resto.splice(i, 1); otra = true; break; } } }
    if (t.length > 3 && ig(t[0], t.at(-1))) { const s = sumaForma(pluma.mat, t.slice(0, -1)); fijaPluma({ mat: s.mat, tramos: resto }); di('Contorno cerrado.'); } else { fijaPluma({ ...pluma, tramos: [...resto, t] }); di(g.n); }
  } catch { pinta(); di('No he podido añadir esa forma. Prueba otra vez.'); }
}
function acabaPluma() {
  const { m, c } = cierraPluma(); if (!m.length) { di('Todavía no hay ninguna forma cerrada.'); return; }
  carga('Dibujo', { mat: m, claras: [] }); di(c ? 'He cerrado el contorno con una recta. Ahora traza un gesto para el 3D.' : 'Dibujo listo. Ahora traza un gesto para el 3D.');
}
const dejaPluma = () => { pluma = null; ve(camAnt, true); pinta(); di(''); };
function pintaPluma() {
  for (const o of [...grupo.children]) { o.geometry.dispose(); grupo.remove(o); } ultimo = null;
  if (cara) { const s = solido(mod), { o, u, v, n } = cara.M; for (const q of [new T.Mesh(geo(s.P, s.N), M.fan), new T.LineSegments(geo(s.L), M.arista)]) { q.matrixAutoUpdate = false; q.matrix.set(...u, -S3.dot(u, o), ...v, -S3.dot(v, o), ...n, -S3.dot(n, o), 0, 0, 0, 1); grupo.add(q); } }
  const p = []; for (const pz of pluma.mat) tapa(pz, (a, b, c) => p.push(...a, 0, ...b, 0, ...c, 0)); if (p.length) { const q = new T.Mesh(geo(p), cara ? M.sobre : M.plano); q.renderOrder = 4; grupo.add(q); }
  rejilla.visible = true; rejillaDe({ w: 150, h: 150 }); rejilla.renderOrder = cara ? 3 : -1; const c = pluma.mat.length && caja(pluma.mat); $('medidas').textContent = c ? `${fmt(c.w)} × ${fmt(c.h)} mm` : tx('Cuadrícula de 10 mm');
  const o = $('ajustes'); o.textContent = ''; const bt = (t, f, cl) => { const b = document.createElement('button'); b.textContent = tx(t); b.className = cl || ''; b.onclick = f; o.append(b); return b; };
  bt('Formas exactas', () => { exactas = !exactas; pintaPluma(); di(exactas ? 'Corrige rectas, círculos y rectángulos.' : 'Deja el trazo tal como lo haces.'); }).setAttribute('aria-pressed', exactas);
  bt('Borrar todo', () => fijaPluma({ mat: [], tramos: [] })).disabled = !pluma.mat.length && !pluma.tramos.length;
  bt('Cancelar', dejaPluma); const hay = pluma.mat.length || pluma.tramos.some(t => t.length > 2);
  if (cara) { bt('Restar', () => unePluma(-1), 'prim').disabled = !hay; bt('Sumar', () => unePluma(1), 'prim').disabled = !hay; } else bt('Pasar a 3D', acabaPluma, 'prim').disabled = !hay;
  $('deshacer').disabled = ip < 1 && !volver; $('rehacer').disabled = ip >= ph.length - 1; $('exportar').disabled = true; sucio = true; coloca(); lapiz();
}
