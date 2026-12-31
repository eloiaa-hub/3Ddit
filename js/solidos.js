/* 3Ddit: operaciones sobre el sólido. Una malla es { P, N, L }: triángulos sueltos, sus normales y las aristas vivas.
   Las operaciones se guardan como una lista y se vuelven a aplicar en orden. No depende de la pantalla. */
const S3 = (() => {
  let MA = null; // Manifold: booleanas exactas
  const inicia = m => { MA = m; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sum = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lon = a => Math.hypot(a[0], a[1], a[2]), uni = a => { const l = lon(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const caja = P => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < a[k]) a[k] = P[i]; if (P[i] > b[k]) b[k] = P[i]; } return [a, b]; };
  const tam = P => { const [a, b] = caja(P); return Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]); };
  const volumen = p => { let v = 0; for (let i = 0; i < p.length; i += 9) v += (p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6])) / 6; return v; };

  /* ---- Vértices compartidos ---- */
  function indexa(P) {
    const n = P.length / 3, cap = 1 << Math.ceil(Math.log2(n * 2 + 2)), tab = new Int32Array(cap).fill(-1), id = new Int32Array(n), V = [], Q = [];
    for (let i = 0; i < n; i++) {
      const x = Math.round(P[i * 3] * 1e4), y = Math.round(P[i * 3 + 1] * 1e4), z = Math.round(P[i * 3 + 2] * 1e4); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (cap - 1);
      for (;;) { const j = tab[h]; if (j < 0) { tab[h] = id[i] = V.length / 3; V.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); Q.push(x, y, z); break; } if (Q[j * 3] === x && Q[j * 3 + 1] === y && Q[j * 3 + 2] === z) { id[i] = j; break; } h = (h + 1) & (cap - 1); }
    }
    return { id, V, n: V.length / 3 };
  }
  const normalT = (P, i) => { const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
  // Aristas con sus dos caras: [a, b, triángulo 1, triángulo 2] con a -> b en el sentido del triángulo 1.
  function pares(ix, nt) {
    const m = new Map(), o = []; for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) { const a = ix.id[t * 3 + k], b = ix.id[t * 3 + (k + 1) % 3]; if (a === b) continue; const c = b * ix.n + a, q = m.get(c); if (q !== undefined) { m.delete(c); o.push([b, a, q, t]); } else m.set(a * ix.n + b, t); } return o;
  }
  // Recalcula normales (suaves salvo en cantos de más de 35°) y las aristas vivas.
  function rehaz(P) {
    const ix = indexa(P), nt = P.length / 9, A = new Float64Array(nt * 3), U = new Float64Array(nt * 3), COS = Math.cos(35 * Math.PI / 180), CL = Math.cos(50 * Math.PI / 180), N = new Array(P.length), L = [];
    for (let t = 0; t < nt; t++) { const n = normalT(P, t * 9), l = lon(n) || 1; for (let k = 0; k < 3; k++) { A[t * 3 + k] = n[k]; U[t * 3 + k] = n[k] / l; } }
    const ini = new Int32Array(ix.n + 1); for (const i of ix.id) ini[i + 1]++; for (let i = 0; i < ix.n; i++) ini[i + 1] += ini[i]; const pos = ini.slice(), de = new Int32Array(ix.id.length); ix.id.forEach((v, i) => { de[pos[v]++] = i / 3 | 0; });
    for (let i = 0; i < ix.id.length; i++) {
      const t = (i / 3 | 0) * 3, a = U[t], b = U[t + 1], c = U[t + 2]; let x = 0, y = 0, z = 0; const v = ix.id[i];
      for (let j = ini[v]; j < ini[v + 1]; j++) { const q = de[j] * 3; if (a * U[q] + b * U[q + 1] + c * U[q + 2] > COS) { x += A[q]; y += A[q + 1]; z += A[q + 2]; } }
      const l = Math.hypot(x, y, z); if (l > 1e-12) { N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; } else { N[i * 3] = a; N[i * 3 + 1] = b; N[i * 3 + 2] = c; }
    }
    for (const [a, b, s, t] of pares(ix, nt)) if (U[s * 3] * U[t * 3] + U[s * 3 + 1] * U[t * 3 + 1] + U[s * 3 + 2] * U[t * 3 + 2] < CL && A[s * 3] ** 2 + A[s * 3 + 1] ** 2 + A[s * 3 + 2] ** 2 > 1e-12 && A[t * 3] ** 2 + A[t * 3 + 1] ** 2 + A[t * 3 + 2] ** 2 > 1e-12) L.push(ix.V[a * 3], ix.V[a * 3 + 1], ix.V[a * 3 + 2], ix.V[b * 3], ix.V[b * 3 + 1], ix.V[b * 3 + 2]);
    return { P, N, L };
  }

  /* ---- Afinar y deformar ---- */
  // Parte triángulos donde haga falta. «parte» decide solo con los dos extremos de la arista, sin importar el orden: los vecinos parten igual y no quedan grietas.
  function refina(s, parte) {
    const P = [], N = [], L = [], S = s.P, M = s.N, pila = [];
    const med = (t, i, j) => { const o = []; for (let k = 0; k < 3; k++) o.push((t[i * 6 + k] + t[j * 6 + k]) / 2); let l = 0; for (let k = 3; k < 6; k++) { const x = t[i * 6 + k] + t[j * 6 + k]; o.push(x); l += x * x; } l = Math.sqrt(l) || 1; for (let k = 3; k < 6; k++) o[k] /= l; return o; };
    for (let i = 0; i < S.length; i += 9) {
      const t = []; for (let j = 0; j < 9; j += 3) t.push(S[i + j], S[i + j + 1], S[i + j + 2], M[i + j], M[i + j + 1], M[i + j + 2]); pila.push(t);
      while (pila.length) {
        const t = pila.pop(), e = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => parte(t[a * 6], t[a * 6 + 1], t[a * 6 + 2], t[b * 6], t[b * 6 + 1], t[b * 6 + 2])), n = e[0] + e[1] + e[2];
        if (!n) { for (let j = 0; j < 18; j += 6) { P.push(t[j], t[j + 1], t[j + 2]); N.push(t[j + 3], t[j + 4], t[j + 5]); } continue; }
        const V = [t.slice(0, 6), t.slice(6, 12), t.slice(12)], h = e.map((x, a) => x && med(t, a, (a + 1) % 3)), T3 = (a, b, c) => pila.push([...a, ...b, ...c]);
        if (n === 3) { T3(V[0], h[0], h[2]); T3(h[0], V[1], h[1]); T3(h[2], h[1], V[2]); T3(h[0], h[1], h[2]); }
        else if (n === 1) { const a = e.indexOf(true), A = V[a], B = V[(a + 1) % 3], D = V[(a + 2) % 3]; T3(A, h[a], D); T3(h[a], B, D); }
        else { const a = e.indexOf(false), A = V[a], B = V[(a + 1) % 3], D = V[(a + 2) % 3], x = h[(a + 1) % 3], y = h[(a + 2) % 3]; T3(D, y, x); T3(A, B, x); T3(A, x, y); }
      }
    }
    for (let i = 0; i < s.L.length; i += 6) { const c = [s.L.slice(i, i + 6)]; while (c.length) { const t = c.pop(); if (parte(...t)) { const m = [0, 1, 2].map(k => (t[k] + t[k + 3]) / 2); c.push([t[0], t[1], t[2], ...m], [...m, t[3], t[4], t[5]]); } else L.push(...t); } }
    return { P, N, L };
  }
  const cercaDe = (cs, R) => { const tope = (R / 9) ** 2; return (ax, ay, az, bx, by, bz) => { const l = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2; if (l <= tope) return false; const d = (R + Math.sqrt(l) / 2) ** 2, x = (ax + bx) / 2, y = (ay + by) / 2, z = (az + bz) / 2; for (const c of cs) if ((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < d) return true; return false; }; };
  // Aplica F(punto) a la malla. La normal se transforma con el cofactor de la derivada de F.
  function deforma(s, F, toca) {
    const P = s.P.slice(), N = s.N.slice(), L = s.L.slice(), e = 1e-3;
    for (let i = 0; i < P.length; i += 3) {
      const p = [P[i], P[i + 1], P[i + 2]]; if (toca && !toca(p)) continue;
      const q = F(p), a = esc(sub(F([p[0] + e, p[1], p[2]]), q), 1 / e), b = esc(sub(F([p[0], p[1] + e, p[2]]), q), 1 / e), c = esc(sub(F([p[0], p[1], p[2] + e]), q), 1 / e), x = cruz(b, c), y = cruz(c, a), z = cruz(a, b), n = uni([0, 1, 2].map(k => x[k] * N[i] + y[k] * N[i + 1] + z[k] * N[i + 2]));
      for (let k = 0; k < 3; k++) { P[i + k] = q[k]; N[i + k] = n[k]; }
    }
    for (let i = 0; i < L.length; i += 3) { const p = [L[i], L[i + 1], L[i + 2]]; if (toca && !toca(p)) continue; const q = F(p); L[i] = q[0]; L[i + 1] = q[1]; L[i + 2] = q[2]; }
    return { P, N, L };
  }
  // Plano de simetría: normal sn (por defecto, X) a distancia sx del origen.
  const espV = (v, sn = [1, 0, 0]) => sum(v, sn, -2 * dot(v, sn)), espejo = (p, sx, sn = [1, 0, 0]) => sum(espV(p, sn), sn, 2 * sx);

  /* ---- Manifold ---- */
  function aMan(P) {
    if (!MA) throw Error('El motor 3D todavía se está cargando. Prueba en un momento.');
    const ix = indexa(P), T = []; for (let i = 0; i < ix.id.length; i += 3) { const a = ix.id[i], b = ix.id[i + 1], c = ix.id[i + 2]; if (a !== b && b !== c && c !== a) T.push(a, b, c); }
    const me = new MA.Mesh({ numProp: 3, vertProperties: Float32Array.from(ix.V), triVerts: Uint32Array.from(T) }); return new MA.Manifold(me);
  }
  function deMan(m) {
    if (m.isEmpty()) throw Error('No queda pieza con esa operación.');
    const g = m.getMesh(), P = new Array(g.triVerts.length * 3); g.triVerts.forEach((v, i) => { for (let k = 0; k < 3; k++) P[i * 3 + k] = g.vertProperties[v * g.numProp + k]; }); return rehaz(P);
  }
  const libera = (...a) => a.forEach(x => x?.delete());

  /* ---- Operaciones ---- */
  const OP = {
    // Barro: arrastra la superficie alrededor de p en la dirección v, hasta la distancia R.
    tira(s, { p, v, R, sx, sn }) {
      const cs = [p], vs = [v], R2 = R * R; if (sx !== undefined) { cs.push(espejo(p, sx, sn)); vs.push(espV(v, sn)); }
      const F = q => { let t = 0, x = 0, y = 0, z = 0; for (let i = 0; i < cs.length; i++) { const c = cs[i], d = ((q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2) / R2; if (d >= 1) continue; const w = (1 - d) ** 2; t += w; x += w * vs[i][0]; y += w * vs[i][1]; z += w * vs[i][2]; } if (t > 1) { x /= t; y /= t; z /= t; } return [q[0] + x, q[1] + y, q[2] + z]; };
      return deforma(refina(s, cercaDe(cs, R)), F, q => cs.some(c => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2 < R2));
    },
    // n: normal de la superficie en cada punto. Solo se alisa esa cara, no la de detrás en paredes finas.
    alisa(s, { c, n: nc, R, sx, sn }) {
      const cs = sx === undefined ? c : [...c, ...c.map(p => espejo(p, sx, sn))], ns = nc && (sx === undefined ? nc : [...nc, ...nc.map(v => espV(v, sn))]), f = refina(s, cercaDe(cs, R)), ix = indexa(f.P), n = ix.n, V = Float64Array.from(ix.V), W = new Float64Array(n), ve = Array.from({ length: n }, () => null), VN = new Float64Array(n * 3);
      ix.id.forEach((v, i) => { for (let e = 0; e < 3; e++) VN[v * 3 + e] += f.N[i * 3 + e]; });
      for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < cs.length; j++) { const p = cs[j], d = ((V[i * 3] - p[0]) ** 2 + (V[i * 3 + 1] - p[1]) ** 2 + (V[i * 3 + 2] - p[2]) ** 2) / (R * R); if (d < 1) { const l = Math.hypot(VN[i * 3], VN[i * 3 + 1], VN[i * 3 + 2]) || 1, o = ns ? Math.max(0, Math.min(1, ((VN[i * 3] * ns[j][0] + VN[i * 3 + 1] * ns[j][1] + VN[i * 3 + 2] * ns[j][2]) / l + .4) / .5)) : 1; w = Math.max(w, (1 - d) ** 2 * o); } } W[i] = Math.min(1, w * 1.6); if (w) ve[i] = new Set(); }
      for (let i = 0; i < ix.id.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix.id[i + k], b = ix.id[i + (k + 1) % 3]; if (a === b) continue; ve[a]?.add(b); ve[b]?.add(a); }
      const act = []; ve.forEach((x, i) => { if (x) act.push([i, [...x]]); });
      // En paredes finas cada punto se mueve como mucho un tercio del grueso: así las dos caras no se cruzan.
      const O = V.slice(), dir = []; for (let i = 0; i < n; i++) { if (!ve[i]) continue; const l = Math.hypot(VN[i * 3], VN[i * 3 + 1], VN[i * 3 + 2]) || 1; dir.push([i, V[i * 3], V[i * 3 + 1], V[i * 3 + 2], VN[i * 3] / l, VN[i * 3 + 1] / l, VN[i * 3 + 2] / l]); }
      const tope = new Float64Array(n).fill(R); for (const a of dir) { if (!W[a[0]]) continue; let m = R * R; for (const b of dir) { if (a[4] * b[4] + a[5] * b[5] + a[6] * b[6] > -.6) continue; const d = (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2; if (d < m) m = d; } tope[a[0]] = Math.sqrt(m) / 3; }
      for (let k = 0; k < 18; k++) { const nu = act.map(([i, l]) => { let x = 0, y = 0, z = 0, t = 0; for (const j of l) { const d = 1 / (Math.hypot(V[j * 3] - V[i * 3], V[j * 3 + 1] - V[i * 3 + 1], V[j * 3 + 2] - V[i * 3 + 2]) + 1e-6); x += V[j * 3] * d; y += V[j * 3 + 1] * d; z += V[j * 3 + 2] * d; t += d; } return [x / t, y / t, z / t]; }); act.forEach(([i], a) => { for (let e = 0; e < 3; e++) V[i * 3 + e] += .6 * W[i] * (nu[a][e] - V[i * 3 + e]); const x = V[i * 3] - O[i * 3], y = V[i * 3 + 1] - O[i * 3 + 1], z = V[i * 3 + 2] - O[i * 3 + 2], l = Math.hypot(x, y, z); if (l > tope[i]) { const q = tope[i] / l; V[i * 3] = O[i * 3] + x * q; V[i * 3 + 1] = O[i * 3 + 1] + y * q; V[i * 3 + 2] = O[i * 3 + 2] + z * q; } }); }
      const P = new Array(f.P.length); ix.id.forEach((v, i) => { for (let e = 0; e < 3; e++) P[i * 3 + e] = V[v * 3 + e]; }); return rehaz(P);
    },
    // Corte plano: queda el lado al que apunta n.
    corta(s, { n, d }) { const a = aMan(s.P), b = a.trimByPlane(n, d); try { return deMan(b); } finally { libera(a, b); } },
    // Vaciado con pared g, abierto por la cara tocada (p, n). La cavidad sale de un campo de distancias.
    vacia(s, { p, n, g }) {
      const P = s.P, nt = P.length / 9, ix = indexa(P), [lo, hi] = caja(P), T = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), h = Math.max(T / 100, Math.min(T / 64, g * .6)), mg = 4 * h, G = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k] + 2 * mg) / h) + 1), O = [lo[0] - mg + h * .0137, lo[1] - mg + h * .0071, lo[2] - mg + h * .0093], NT = G[0] * G[1] * G[2];
      const U = []; for (let t = 0; t < nt; t++) U.push(uni(normalT(P, t * 9)));
      // Cara abierta: desde el triángulo tocado, los vecinos con orientación parecida.
      let t0 = -1, md = 1e9; for (let t = 0; t < nt; t++) { if (dot(U[t], n) < .7) continue; const d = distT(p, P, t * 9); if (d < md) { md = d; t0 = t; } } if (t0 < 0) throw Error('No encuentro la cara para vaciar.');
      const ve = Array.from({ length: nt }, () => []); for (const [, , a, b] of pares(ix, nt)) { ve[a].push(b); ve[b].push(a); }
      const ab = new Uint8Array(nt), pila = [t0], COS = Math.cos(25 * Math.PI / 180); ab[t0] = 1; while (pila.length) for (const q of ve[pila.pop()]) if (!ab[q] && dot(U[q], U[t0]) > COS) { ab[q] = 1; pila.push(q); }
      const D = new Float32Array(NT).fill(1e6), A = new Float32Array(NT).fill(1e6), tope = Math.max(g + 2 * h, 3.5 * h), id = (i, j, k) => (k * G[1] + j) * G[0] + i, q = [0, 0, 0];
      for (let t = 0; t < nt; t++) {
        const o = t * 9, c = ab[t] ? 3.5 * h : tope, B = ab[t] ? A : D, u = U[t], dp = u[0] * P[o] + u[1] * P[o + 1] + u[2] * P[o + 2], a = [], b = [];
        for (let k = 0; k < 3; k++) { a.push(Math.max(0, Math.ceil((Math.min(P[o + k], P[o + 3 + k], P[o + 6 + k]) - c - O[k]) / h))); b.push(Math.min(G[k] - 1, Math.floor((Math.max(P[o + k], P[o + 3 + k], P[o + 6 + k]) + c - O[k]) / h))); }
        for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { q[0] = O[0] + i * h; q[1] = O[1] + j * h; q[2] = O[2] + k * h; const e = Math.abs(u[0] * q[0] + u[1] * q[1] + u[2] * q[2] - dp), w = id(i, j, k); if (e >= B[w] || e > c) continue; const f = distT(q, P, o); if (f < B[w]) B[w] = f; }
      }
      // Dentro o fuera: paridad de cruces en cada columna z.
      const cru = Array.from({ length: G[0] * G[1] }, () => []);
      for (let t = 0; t < nt; t++) { const o = t * 9, x = [P[o], P[o + 3], P[o + 6]], y = [P[o + 1], P[o + 4], P[o + 7]], z = [P[o + 2], P[o + 5], P[o + 8]], De = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (Math.abs(De) < 1e-12) continue; const i1 = Math.floor((Math.max(...x) - O[0]) / h), j1 = Math.floor((Math.max(...y) - O[1]) / h); for (let j = Math.ceil((Math.min(...y) - O[1]) / h); j <= j1; j++) for (let i = Math.ceil((Math.min(...x) - O[0]) / h); i <= i1; i++) { const X = O[0] + i * h, Y = O[1] + j * h, b = ((X - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (Y - y[0])) / De, c = ((x[1] - x[0]) * (Y - y[0]) - (X - x[0]) * (y[1] - y[0])) / De; if (b >= 0 && c >= 0 && b + c <= 1) cru[j * G[0] + i].push(z[0] + b * (z[1] - z[0]) + c * (z[2] - z[0])); } }
      const F = new Float32Array(NT); for (let j = 0; j < G[1]; j++) for (let i = 0; i < G[0]; i++) { const c = cru[j * G[0] + i].sort((a, b) => a - b); let m = 0; for (let k = 0; k < G[2]; k++) { const z = O[2] + k * h; while (m < c.length && c[m] < z) m++; const w = id(i, j, k), den = m % 2 === 1, d = Math.min(D[w], tope); F[w] = den || A[w] < 3 * h && A[w] <= D[w] ? d : -d; } }
      const sdf = v => { const x = (v[0] - O[0]) / h, y = (v[1] - O[1]) / h, z = (v[2] - O[2]) / h, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); if (i < 0 || j < 0 || k < 0 || i >= G[0] - 1 || j >= G[1] - 1 || k >= G[2] - 1) return -tope; const a = x - i, b = y - j, c = z - k, o = id(i, j, k), X = 1, Y = G[0], Z = G[0] * G[1], l = (p, q, r) => p + (q - p) * r; return l(l(l(F[o], F[o + X], a), l(F[o + Y], F[o + X + Y], a), b), l(l(F[o + Z], F[o + X + Z], a), l(F[o + Y + Z], F[o + X + Y + Z], a), b), c); };
      const m = aMan(P); let c, r; try { c = MA.Manifold.levelSet(sdf, { min: O.map(x => x + h), max: O.map((x, k) => x + (G[k] - 2) * h) }, h, g); const c0 = c; c = c0.simplify(h * .04); c0.delete(); if (c.isEmpty()) throw Error('La pared es demasiado gruesa para esta pieza.'); r = m.subtract(c); return deMan(r); } finally { libera(m, c, r); }
    },
    // Doblar: la dirección u de la pieza se enrolla «ang» grados hacia el lado contrario a b.
    dobla(s, { u, b, c, l, ang }) {
      const th = ang * Math.PI / 180, r = l / th, paso = l / 40, U = (x, y, z) => x * u[0] + y * u[1] + z * u[2];
      return deforma(refina(s, (ax, ay, az, bx, by, bz) => Math.abs(U(ax, ay, az) - U(bx, by, bz)) > paso), p => { const d = sub(p, c), a = dot(d, u), w = dot(d, b), t = a / r; return sum(sum(sum(p, u, -a), b, -w), sum(esc(u, (r + w) * Math.sin(t)), b, (r + w) * Math.cos(t) - r)); });
    },
    tuerce(s, { u, c, l, ang }) {
      const k = ang * Math.PI / 180 / l, paso = l / 48, v = Math.abs(u[2]) < .5 ? [0, 0, 1] : [1, 0, 0], w = cruz(u, v), U = (x, y, z) => x * u[0] + y * u[1] + z * u[2], tl = tam(s.P) / 14;
      return deforma(refina(s, (ax, ay, az, bx, by, bz) => Math.abs(U(ax, ay, az) - U(bx, by, bz)) > paso || (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2 > tl * tl), p => { const d = sub(p, c), a = dot(d, u), x = dot(d, v), y = dot(d, w), t = k * a, C = Math.cos(t), S = Math.sin(t); return sum(sum(sum(c, u, a), v, x * C - y * S), w, x * S + y * C); });
    },
    // Suma o resta otra figura ya extruida (P en coordenadas del sólido).
    une(s, o) { const a = aMan(s.P), b = aMan(o.malla(o)), r = o.s > 0 ? a.add(b) : a.subtract(b); try { return deMan(r); } finally { libera(a, b, r); } },
    // Bisel o redondeo: resta una tira a lo largo de la arista viva más cercana a p.
    canto(s, { p, r, red }) {
      const cad = arista(s.P, p); if (!cad) throw Error('No hay ningún canto vivo ahí.'); const { pts, f1, f2, n1, n2, cerr } = cad, e = Math.max(.02, r * .06), anillos = pts.map((v, i) => {
        const a = sum(v, f1[i], r), b = sum(v, f2[i], r), o = [a, sum(a, n1[i], e), sum(sum(v, n1[i], e), n2[i], e), sum(b, n2[i], e), b];
        if (red) { const w = Math.sin(Math.acos(Math.max(-1, Math.min(1, dot(f1[i], f2[i])))) / 2); for (let k = 1; k < 10; k++) { const t = k / 10, A = (1 - t) ** 2, B = 2 * t * (1 - t) * w, D = t * t, q = A + B + D; o.push([0, 1, 2].map(x => (b[x] * A + v[x] * B + a[x] * D) / q)); } }
        return o;
      });
      if (!cerr) { const ex = (i, j) => { const d = esc(uni(sub(pts[i], pts[j])), e * 2); anillos[i] = anillos[i].map(q => sum(q, d)); }; ex(0, 1); ex(pts.length - 1, pts.length - 2); }
      const P = [], K = anillos[0].length, n = anillos.length, tri = (a, b, c) => P.push(...a, ...b, ...c);
      for (let i = 0; i < (cerr ? n : n - 1); i++) { const A = anillos[i], B = anillos[(i + 1) % n]; for (let k = 0; k < K; k++) { const q = (k + 1) % K; tri(A[k], B[k], B[q]); tri(A[k], B[q], A[q]); } }
      if (!cerr) { // Tapas: abanico desde el vértice exterior, que ve todo el contorno.
        const A = anillos[0], B = anillos[n - 1]; for (let k = 3; k < K + 2; k++) { const a = k % K, b = (k + 1) % K; if (a === 2 || b === 2) continue; tri(A[2], A[a], A[b]); tri(B[2], B[b], B[a]); } }
      if (volumen(P) < 0) for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) { const x = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = x; }
      const a = aMan(s.P), b = aMan(P), q = a.subtract(b); try { return deMan(q); } finally { libera(a, b, q); }
    }
  };
  function distT(p, P, o) { // distancia de un punto a un triángulo
    const a = [P[o], P[o + 1], P[o + 2]], b = [P[o + 3], P[o + 4], P[o + 5]], c = [P[o + 6], P[o + 7], P[o + 8]], ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return lon(ap);
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return lon(bp); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return lon(sum(ap, ab, -d1 / (d1 - d3 || 1)));
    const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return lon(cp); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return lon(sum(ap, ac, -d2 / (d2 - d6 || 1)));
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return lon(sum(bp, sub(c, b), -(d4 - d3) / (d4 - d3 + d5 - d6 || 1))); const n = cruz(ab, ac), l = lon(n); return l ? Math.abs(dot(n, ap)) / l : lon(ap);
  }
  // Cadena de aristas vivas convexas que pasa cerca de p, con las direcciones de sus dos caras.
  function arista(P, p) {
    const ix = indexa(P), nt = P.length / 9, V = i => [ix.V[i * 3], ix.V[i * 3 + 1], ix.V[i * 3 + 2]], U = t => uni(normalT(P, t * 9)), ter = (t, a, b) => { for (let k = 0; k < 3; k++) { const v = ix.id[t * 3 + k]; if (v !== a && v !== b) return V(v); } return V(a); }, E = [];
    for (const [a, b, s, t] of pares(ix, nt)) { const n1 = U(s), n2 = U(t); if (dot(n1, n2) > Math.cos(28 * Math.PI / 180)) continue; const A = V(a), B = V(b), e = uni(sub(B, A)), f = (q, n) => { let d = sub(q, A); d = sum(d, e, -dot(d, e)); return uni(d); }, f1 = f(ter(s, a, b)), f2 = f(ter(t, a, b)); if (dot(n1, f2) > -.05) continue; E.push({ a, b, A, B, e, n1, n2, f1, f2 }); }
    let m = null, md = 1e9; for (const x of E) { const d = sub(x.B, x.A), t = Math.max(0, Math.min(1, dot(sub(p, x.A), d) / (dot(d, d) || 1))), q = lon(sub(p, sum(x.A, d, t))); if (q < md) { md = q; m = x; } } if (!m) return null;
    const por = new Map(); for (const x of E) for (const v of [x.a, x.b]) { if (!por.has(v)) por.set(v, []); por.get(v).push(x); }
    const gira = x => ({ a: x.b, b: x.a, A: x.B, B: x.A, e: esc(x.e, -1), n1: x.n2, n2: x.n1, f1: x.f2, f2: x.f1 }), us = new Set([m]), orienta = (x, y) => dot(x.n1, y.n1) + dot(x.n2, y.n2) >= dot(x.n1, y.n2) + dot(x.n2, y.n1) ? y : { ...y, n1: y.n2, n2: y.n1, f1: y.f2, f2: y.f1 };
    const sigue = (x, v) => { let b = null, bd = Math.cos(50 * Math.PI / 180); for (const y of por.get(v) || []) { if (us.has(y)) continue; const z = y.a === v ? y : gira(y), d = dot(x.e, z.e); if (d > bd) { bd = d; b = [y, z]; } } if (!b) return null; us.add(b[0]); return orienta(x, b[1]); };
    const C = [m]; let cerr = false; for (;;) { const x = C.at(-1); if (C.length > 2 && x.b === C[0].a) { cerr = true; break; } const y = sigue(x, x.b); if (!y) break; C.push(y); }
    if (!cerr) for (;;) { const x = gira(C[0]), xx = { ...x, n1: x.n2, n2: x.n1, f1: x.f2, f2: x.f1 }, y = sigue(xx, xx.b); if (!y) break; const z = gira(y); C.unshift({ ...z, n1: y.n1, n2: y.n2, f1: y.f1, f2: y.f2 }); }
    const n = C.length, pts = C.map(x => x.A); if (!cerr) pts.push(C[n - 1].B); const med = k => pts.map((_, i) => { const a = C[cerr ? (i + n - 1) % n : Math.max(0, i - 1)], b = C[cerr ? i : Math.min(n - 1, i)]; return uni(sum(a[k], b[k])); });
    let largo = 0; for (const x of C) largo += lon(sub(x.B, x.A)); return { pts, f1: med('f1'), f2: med('f2'), n1: med('n1'), n2: med('n2'), cerr, largo };
  }
  // El radio del tirón crece lo justo para que la superficie no se pliegue sobre sí misma.
  function radio(P, p, v, R) {
    const l = lon(v); R = Math.max(R, .7 * l);
    while (R < 1.6 * l) { let mi = 1; const R2 = R * R; for (let i = 0; i < P.length; i += 3) { const dx = P[i] - p[0], dy = P[i + 1] - p[1], dz = P[i + 2] - p[2], q = (dx * dx + dy * dy + dz * dz) / R2; if (q < 1) mi = Math.min(mi, 1 - 4 * (1 - q) / R2 * (dx * v[0] + dy * v[1] + dz * v[2])); } if (mi > .2) break; R *= 1.2; }
    return R;
  }
  const estira = (s, k) => k[0] === 1 && k[1] === 1 && k[2] === 1 ? s : { P: s.P.map((x, i) => x * k[i % 3]), L: s.L.map((x, i) => x * k[i % 3]), N: (() => { const N = new Array(s.N.length); for (let i = 0; i < N.length; i += 3) { const n = uni([s.N[i] / k[0], s.N[i + 1] / k[1], s.N[i + 2] / k[2]]); N[i] = n[0]; N[i + 1] = n[1]; N[i + 2] = n[2]; } return N; })() };
  return { inicia, opera: (s, o) => OP[o.k](s, o), rehaz, indexa, caja, tam, volumen, radio, arista, estira, aMan, deMan, libera, sub, sum, esc, dot, cruz, uni, lon, get listo() { return !!MA; } };
})();
