// 3Ddit · Escena, cámara y encuadre.
/* ================= Escena ================= */
const ren = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true }), esc = new T.Scene(), FOV = 28, cam = new T.PerspectiveCamera(FOV, 1, 1, 1e5);
esc.add(new T.HemisphereLight(0xffffff, 0x8f8a84, 1.9)); const luz = new T.DirectionalLight(0xffffff, 2.2); esc.add(luz, luz.target);
const M = { sol: new T.MeshStandardMaterial({ color: 0xc9894a, roughness: .62, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), plano: new T.MeshBasicMaterial({ side: T.DoubleSide }), arista: new T.LineBasicMaterial({ color: 0x4a2c10 }), off: new T.LineBasicMaterial(), rej: new T.LineBasicMaterial({ depthWrite: false, depthTest: false }), eje: new T.LineBasicMaterial({ depthTest: false }), sobre: new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false, transparent: true, opacity: .72 }) }; M.fan = M.sol.clone(); M.fan.transparent = true; M.fan.opacity = .5;
const grupo = new T.Group(), rejilla = new T.LineSegments(new T.BufferGeometry(), M.rej); rejilla.renderOrder = -1; esc.add(rejilla, grupo);
let W = 1, H = 1, sucio = true, ultimo = null;
const geo = (p, n) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; };
const color = v => { const e = document.createElement('i'); e.style.color = `var(${v})`; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); const m = c.match(/[\d.]+/g).map(Number); return c.startsWith('color') ? new T.Color(m[0], m[1], m[2]) : new T.Color().setRGB(m[0] / 255, m[1] / 255, m[2] / 255, 'srgb'); };
let cGesto = '#c2127a', colTexto = '#1d2733';
function tema() { M.plano.color = color('--texto'); M.off.color = color('--suave'); M.rej.color = color('--borde'); M.eje.color = color('--gesto'); M.sobre.color = M.eje.color; cGesto = '#' + M.eje.color.getHexString(); colTexto = '#' + M.plano.color.getHexString(); sucio = true; }
function rejillaDe(c) {
  const t = Math.max(c.w, c.h, 1), p = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(x => t / x < 16) || 2000, n = 20, v = [];
  for (let i = -n; i <= n; i++) v.push(i * p, -n * p, 0, i * p, n * p, 0, -n * p, i * p, 0, n * p, i * p, 0);
  if (rejilla.userData.p !== p) { rejilla.geometry.dispose(); rejilla.geometry = geo(v); rejilla.userData.p = p; }
}
function dibuja(m, pasos) {
  for (const o of [...grupo.children]) { o.geometry.dispose(); grupo.remove(o); }
  const pol = activas(m), s = solido(m, pasos); ultimo = s;
  if (s) grupo.add(new T.Mesh(geo(s.P, s.N), M.sol), new T.LineSegments(geo(s.L), M.arista));
  else { const p = []; for (const pz of pol) tapa(pz, (a, b, c) => p.push(...a, 0, ...b, 0, ...c, 0)); if (p.length) grupo.add(new T.Mesh(geo(p), M.plano)); }
  if (!s) { const l = []; for (const i of m.off) for (const r of piezas(m)[i]) r.forEach((p, j) => l.push(...p, 0, ...r[(j + 1) % r.length], 0)); if (l.length) grupo.add(new T.LineSegments(geo(l), M.off)); }
  if (m.eje && m.op !== 'ext' && !m.ops.length && m.tam === 1) { const c = caja(pol.length ? pol : dib.piezas), r = rectaEje(m.eje, m.esc), l = [[c.x0, c.y0], [c.x1, c.y0], [c.x1, c.y1], [c.x0, c.y1]].map(p => (p[0] - r.o[0]) * r.d[0] + (p[1] - r.o[1]) * r.d[1]), e = .14 * Math.max(c.w, c.h), en = t => [r.o[0] + r.d[0] * t, r.o[1] + r.d[1] * t, 0]; const o = new T.LineSegments(geo([...en(Math.min(...l) - e), ...en(Math.max(...l) + e)]), M.eje); o.renderOrder = 5; grupo.add(o); }
  rejilla.renderOrder = -1; rejilla.visible = !s; rejillaDe(caja(pol.length ? pol : dib.piezas));
  $('medidas').textContent = pol.length ? texto(m, pol) : tx('Todas las piezas están quitadas');
  suelo = null; if (ejes && s) { ponSuelo(); rejilla.visible = true; } sucio = true;
}
function cota3(m) {
  if (ultimo) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], p = ultimo.P; for (let i = 0; i < p.length; i++) { const k = i % 3; if (p[i] < a[k]) a[k] = p[i]; if (p[i] > b[k]) b[k] = p[i]; } return [a, b]; }
  const pol = activas(m), c = caja(pol.length ? pol : dib.piezas); return [[c.x0, c.y0, 0], [c.x1, c.y1, 0]];
}
function texto(m) { const [a, b] = cotaV(m), l = i => fmt(b[i] - a[i]); return ultimo ? `X ${l(0)} · Y ${l(2)} · Z ${l(1)} mm` : `${l(0)} × ${l(1)} mm`; }

/* ---- Ejes de la pieza ---- */
// m.ori es el giro que decide qué lado queda arriba. La malla no se toca: gira la cámara, y el giro se aplica al exportar.
const Quat = cam.quaternion.constructor, oriV = new Quat(), oriDe = m => m?.op && m.ori && !pluma ? new Quat(...m.ori) : new Quat(), gira = (q, v) => new T.Vector3(...v).applyQuaternion(q).toArray(), inv = q => q.clone().conjugate();
let animaOri = false;
// Medidas tal como se ve la pieza: x a la derecha, y hacia arriba, z hacia delante.
function cotaV(m) {
  if (!ultimo || !m.ori) return cota3(m); const e = new T.Vector3(), q = oriDe(m), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], p = ultimo.P;
  for (let i = 0; i < p.length; i += 3) { e.set(p[i], p[i + 1], p[i + 2]).applyQuaternion(q); a[0] = Math.min(a[0], e.x); b[0] = Math.max(b[0], e.x); a[1] = Math.min(a[1], e.y); b[1] = Math.max(b[1], e.y); a[2] = Math.min(a[2], e.z); b[2] = Math.max(b[2], e.z); }
  return [a, b];
}
// Triedro de la esquina, con los mismos ejes que el archivo exportado: Z hacia arriba.
function triedro() {
  const s = $('triedro'), ver = !!mod?.op && !pluma; s.style.display = ver ? '' : 'none'; if (!ver) return;
  const ct = Math.cos(C.th), st = Math.sin(C.th), cp = Math.cos(C.ph), sp = Math.sin(C.ph), L = 21;
  s.innerHTML = [['X', [1, 0, 0], '--ejeX'], ['Y', [0, 0, -1], '--ejeY'], ['Z', [0, 1, 0], '--ejeZ']].map(([n, v, c]) => ({ n, c, x: L * (v[0] * ct - v[2] * st), y: -L * (-v[0] * st * sp + v[1] * cp - v[2] * ct * sp), z: v[0] * st * cp + v[1] * sp + v[2] * ct * cp })).sort((a, b) => a.z - b.z)
    .map(e => { const l = Math.hypot(e.x, e.y) || 1, k = l < 7 ? 0 : 1; return `<g style="color:var(${e.c})"><path d="M0 0L${e.x.toFixed(1)} ${e.y.toFixed(1)}"/><text x="${(e.x * (1 + 9 / l * k)).toFixed(1)}" y="${(e.y * (1 + 9 / l * k) + 4.5).toFixed(1)}">${e.n}</text></g>`; }).join('');
}
// Suelo bajo la pieza mientras se eligen los ejes.
let suelo = null;
function ponSuelo() { const [a, b] = cotaV(mod), [lo, hi] = cota3(mod); suelo = { c: lo.map((x, i) => (x + hi[i]) / 2) }; suelo.h = gira(oriDe(mod), suelo.c)[1] - a[1]; rejillaDe({ w: Math.max(b[0] - a[0], b[2] - a[2]) * 1.3, h: 0 }); }

/* ================= Cámara ================= */
const C = { th: 0, ph: 0, d: 300, x: 0, y: 0, z: 0 }; let meta = null;
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
function ve(o, ya) { if (ya || quieto.matches) { Object.assign(C, o); meta = null; } else meta = { ...C, ...meta, ...o }; sucio = true; }
function encuadre(plano, m = mod) {
  const [a, b] = cotaV(m), cv = gira(inv(ultimo ? oriDe(m) : new Quat()), a.map((x, i) => (x + b[i]) / 2)), o = { x: cv[0], y: cv[1], z: cv[2] }, t = Math.tan(FOV / 2 * RAD), as = W / H;
  o.d = plano ? Math.max((b[1] - a[1]) / .62, (b[0] - a[0]) / .6 / as) / 2 / t + (m.ori ? (b[2] - a[2]) / 2 : Math.max(0, b[2])) : Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 * 1.12 / Math.sin(FOV / 2 * RAD) / Math.min(1, as);
  o.d = Math.max(o.d, 2); return o;
}
const frente = ya => ve({ ...encuadre(true), th: 0, ph: 0 }, ya), tresD = (s = 1) => ve({ ...encuadre(false), th: .62 * s, ph: .42 });
const esFrente = () => { const c = meta || C; return Math.abs(c.th) < .02 && Math.abs(c.ph) < .02; };
function coloca() {
  if (!animaOri) oriV.copy(oriDe(mod)); const i = inv(oriV), cp = Math.cos(C.ph), v = gira(i, [C.d * Math.sin(C.th) * cp, C.d * Math.sin(C.ph), C.d * Math.cos(C.th) * cp]); cam.up.set(0, 1, 0).applyQuaternion(i); cam.position.set(C.x + v[0], C.y + v[1], C.z + v[2]);
  if (suelo && !pluma) { const p = gira(i, [0, -suelo.h, 0]); rejilla.position.set(suelo.c[0] + p[0], suelo.c[1] + p[1], suelo.c[2] + p[2]); rejilla.quaternion.copy(i).multiply(new Quat(-Math.SQRT1_2, 0, 0, Math.SQRT1_2)); } else { rejilla.position.set(0, 0, 0); rejilla.quaternion.identity(); }
  cam.near = C.d / 50; cam.far = C.d * 20; cam.lookAt(C.x, C.y, C.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); luz.target.position.set(C.x, C.y, C.z); luz.position.copy(cam.position).add(new T.Vector3(-C.d * .45, C.d * .6, 0).applyQuaternion(i));
}
const px = p => { const v = new T.Vector3(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const alPlano = p => { const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(p[0] / W * 2 - 1, 1 - p[1] / H * 2), cam); const v = r.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), 0), new T.Vector3()); return v && [v.x, v.y]; };
const pxmm = () => H / 2 / Math.tan(FOV / 2 * RAD) / C.d;
function cajaPx(m) { const [a, b] = cota3(m); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { const q = px([i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
let tAnt = 0;
function bucle(t) {
  const dt = Math.min(50, t - tAnt); tAnt = t;
  if (meta) { const f = 1 - Math.exp(-dt / 90); let q = 0; for (const k in meta) { const d = meta[k] - C[k]; C[k] += d * f; q += Math.abs(d) / (k === 'th' || k === 'ph' ? .3 : C.d); } if (q < .002) { Object.assign(C, meta); meta = null; } sucio = true; }
  if (animaOri) { const q = oriDe(mod); if (quieto.matches || oriV.angleTo(q) < .004) animaOri = false; else oriV.slerp(q, 1 - Math.exp(-dt / 110)); sucio = true; }
  if (sucio && mod) { sucio = false; coloca(); ren.render(esc, cam); triedro(); if (pluma || puntoEje) lapiz(); }
  requestAnimationFrame(bucle);
}
