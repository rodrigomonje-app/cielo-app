'use strict';
const $ = id => document.getElementById(id);
const ICONO = {
  apuntar: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  noche: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  capas: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
  camara: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  rojo: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  atras: '<path d="m15 5-7 7 7 7"/>', adelante: '<path d="m9 5 7 7-7 7"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const icono = n => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONO[n]}</svg>`;

// ---------- Qué hay en el cielo ----------
const ES = { Andromeda: 'Andrómeda', Antila: 'Máquina Neumática', Apus: 'Ave del Paraíso', Aquarius: 'Acuario', Aquila: 'Águila', Ara: 'Altar', Carina: 'Quilla', Puppis: 'Popa', Pyxis: 'Brújula', Vela: 'Velas', Auriga: 'Cochero', 'Boötes': 'Boyero', Caelum: 'Cincel', Camelopardalis: 'Jirafa', Cancer: 'Cáncer', 'Canes Venatici': 'Perros de Caza', 'Canis Major': 'Can Mayor', 'Canis Minor': 'Can Menor', Capricornus: 'Capricornio', Cassiopeia: 'Casiopea', Centaurus: 'Centauro', Lupus: 'Lobo', Cepheus: 'Cefeo', Cetus: 'Ballena', Chamaeleon: 'Camaleón', Circinus: 'Compás', Columba: 'Paloma', 'Coma Berenices': 'Cabellera de Berenice', 'Corona Australis': 'Corona Austral', 'Corona Borealis': 'Corona Boreal', Crater: 'Copa', Crux: 'Cruz del Sur', Cygnus: 'Cisne', Delphinus: 'Delfín', Draco: 'Dragón', Equuleus: 'Caballito', Fornax: 'Horno', Gemini: 'Géminis', Grus: 'Grulla', Hercules: 'Hércules', Horologium: 'Reloj', Corvus: 'Cuervo', Hydra: 'Hidra', Hydrus: 'Hidra Macho', Indus: 'Indio', Lacerta: 'Lagarto', 'Leo Minor': 'León Menor', Lepus: 'Liebre', Lynx: 'Lince', Lyra: 'Lira', Monoceros: 'Unicornio', Musca: 'Mosca', Norma: 'Escuadra', Octans: 'Octante', Ophiuchus: 'Ofiuco', Serpens: 'Serpiente', Orion: 'Orión', Pavo: 'Pavo', Pegasus: 'Pegaso', Perseus: 'Perseo', Phoenix: 'Fénix', Pictor: 'Pintor', Pisces: 'Piscis', 'Piscis Austrinus': 'Pez Austral', Reticulum: 'Retículo', Sagitta: 'Flecha', Sagittarius: 'Sagitario', Scorpius: 'Escorpión', Sculptor: 'Escultor', Scutum: 'Escudo', Sextans: 'Sextante', Taurus: 'Tauro', Telescopium: 'Telescopio', Triangulum: 'Triángulo', 'Triangulum Australe': 'Triángulo Austral', Tucana: 'Tucán', 'Ursa Major': 'Osa Mayor', 'Ursa Minor': 'Osa Menor', Volans: 'Pez Volador', Vulpecula: 'Zorra', Eridanus: 'Erídano' };
const ESTRELLA_ES = { Sirius: 'Sirio', Rigel: 'Rigel', Antares: 'Antares', Spica: 'Espiga', Regulus: 'Régulo', Castor: 'Cástor', Pollux: 'Pólux', Arcturus: 'Arturo', Procyon: 'Proción', Aldebaran: 'Aldebarán', Polaris: 'Polaris (Estrella Polar)', 'Garnet Star': 'Estrella Granate', 'Rigil Kentaurus': 'Alfa Centauri' };
const GRIEGA = /^(Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Omicron|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega|\w|\d+) /;

const constelaciones = CONSTELACIONES.map(([latin, trazos]) => ({ tipo: 'constelacion', nombre: ES[latin] || latin, latin: latin === 'Antila' ? 'Antlia' : latin, trazos }));
const deHip = new Map();
const estrellas = ESTRELLAS.map(([hip, n, ra, dec, mag, bv]) => {
  const o = { tipo: 'estrella', hip, nombre: ESTRELLA_ES[n] || n.replace(/^Alpha/, 'Alfa'), otro: n, propio: !GRIEGA.test(n), ra, dec, mag, bv, j: esfera(ra, dec) };
  deHip.set(hip, o); return o;
}).sort((a, b) => a.mag - b.mag);
for (const c of constelaciones) {
  c.ids = [...new Set(c.trazos.flat())];
  const v = unidad(c.ids.map(h => deHip.get(h).j).reduce((a, b) => a.map((x, i) => x + b[i])));
  c.j = v; c.dec = Math.asin(v[2]) / G; c.ra = vuelta(Math.atan2(v[1], v[0]) / G);
  for (const h of c.ids) deHip.get(h).constelacion ??= c;
}
const planetas = [['mercurio', 'Mercurio', '#d8c9b6'], ['venus', 'Venus', '#fff6dc'], ['marte', 'Marte', '#ff9466'], ['jupiter', 'Júpiter', '#ffe3bd'], ['saturno', 'Saturno', '#f5d99a'], ['urano', 'Urano', '#a8ecee'], ['neptuno', 'Neptuno', '#8fb2ff']]
  .map(([id, nombre, color]) => ({ tipo: 'planeta', id, nombre, color }));
const sol = { tipo: 'sol', id: 'sol', nombre: 'Sol' }, luna = { tipo: 'luna', id: 'luna', nombre: 'Luna' };
const profundos = [
  ['Gran Nube de Magallanes', 80.9, -69.8, .9, 'Galaxia vecina, a unos 160.000 años luz. A simple vista parece un trozo suelto de Vía Láctea.', 5],
  ['Pequeña Nube de Magallanes', 13.2, -72.8, 2.7, 'Galaxia vecina, a unos 200.000 años luz. Se ve a simple vista lejos de la ciudad.', 3],
  ['Nebulosa de Orión', 83.82, -5.39, 4, 'Nube de gas donde nacen estrellas. Está en la espada de Orión y se nota borrosa a simple vista.'],
  ['Nebulosa de Carina', 161.27, -59.87, 3, 'Nube de gas enorme, más brillante que la de Orión. Muy buena con binoculares.'],
  ['Omega Centauri', 201.7, -47.48, 3.9, 'Cúmulo con millones de estrellas. A simple vista es una estrella borrosa.'],
  ['47 Tucanae', 6.02, -72.08, 4.1, 'Cúmulo de estrellas muy apretado, al lado de la Pequeña Nube de Magallanes.'],
  ['Pléyades', 56.75, 24.12, 1.6, 'Cúmulo joven, también llamado las Siete Hermanas o las Siete Cabritas.'],
  ['El Joyero', 193.4, -60.33, 4.2, 'Cúmulo pequeño y colorido junto a Mimosa, en la Cruz del Sur. Pide binoculares.'],
  ['Cúmulo de Ptolomeo', 268.46, -34.79, 3.3, 'Cúmulo cerca del aguijón del Escorpión. Se ve a simple vista.'],
  ['Nebulosa de la Laguna', 270.9, -24.38, 5, 'Nube de gas en Sagitario. Se encuentra con binoculares.'],
  ['Galaxia de Andrómeda', 10.68, 41.27, 3.4, 'El objeto más lejano que se ve sin instrumentos: 2,5 millones de años luz.', 2],
].map(([nombre, ra, dec, mag, texto, radio]) => ({ tipo: 'profundo', nombre, ra, dec, mag, texto, radio, j: esfera(ra, dec) }));
const poloSur = { tipo: 'polo', nombre: 'Polo sur celeste', ra: 0, dec: -90, texto: 'El punto alrededor del que gira todo el cielo del sur. Baja en línea recta desde aquí hasta el horizonte y tendrás el sur.' };
const todos = [sol, luna, ...planetas, ...constelaciones, ...estrellas, ...profundos, ...LLUVIAS, poloSur];

// Vía Láctea: manchas al azar (siempre las mismas) sobre el plano de la galaxia. Es una ilustración, no una foto.
const lactea = (() => {
  let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647, r = [];
  const GAL = [[-.0548756, .4941094, -.8676661], [-.8734371, -.4448296, -.1980764], [-.4838350, .7469822, .4559838]];
  for (let k = 0; k < 450; k++) {
    const l = az() ** 1.25 * 180 * (k % 2 ? 1 : -1), centro = Math.exp(-((l / 50) ** 2)), b = (az() + az() + az() - 1.5) * (11 + 13 * centro);
    if (Math.abs(b) < 1.6 && centro > .15 && az() < .75) continue; // franja de polvo
    r.push({ j: mat(GAL, esfera(l, b)), r: 4.2 + 5 * az(), a: (.055 + .1 * centro) * (.5 + az()) });
  }
  return r;
})();

// ---------- Estado ----------
const guardado = (() => { try { return JSON.parse(localStorage.cielo) || {}; } catch { return {}; } })();
const LUGARES = [['San José de Maipo', -33.64, -70.35], ['Santiago', -33.45, -70.66], ['San Pedro de Atacama', -22.91, -68.2], ['Valle del Elqui', -30.03, -70.52], ['La Serena', -29.9, -71.25], ['Concepción', -36.83, -73.05], ['Pucón', -39.28, -71.95], ['Coyhaique', -45.57, -72.07], ['Torres del Paine', -51, -73.1], ['Punta Arenas', -53.16, -70.91], ['Rapa Nui', -27.15, -109.43]].map(([nombre, lat, lon]) => ({ nombre, lat, lon }));
let lugar = guardado.lugar || LUGARES[1];
const capas = { lineas: true, nombres: true, lactea: true, atmosfera: true, caminos: true, ...guardado.capas };
let visto = !!guardado.visto, usaCamara = !!guardado.usaCamara; // ya se explicó cómo calzar el cielo; la cámara quedó encendida
let lente = guardado.lente || 1;                           // ajuste del aumento de la camara, a mano
const guardar = () => { try { localStorage.cielo = JSON.stringify({ lugar, capas, lente, visto, usaCamara }); } catch { /* modo privado */ } };
let vivo = true, base = Date.now(), t = base;              // vivo: el cielo sigue al reloj
const vista = { az: 0, alt: 27, fov: 85 };
let sensor = null, giroBrujula = 0;                        // base de vectores del teléfono y corrección a mano
let conCamara = false;
let elegido = null, hoja = null, marcas = [], sucio = true;

const hora = x => x === undefined ? 'no hay' : new Date(x).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
const dia = x => new Date(x).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
const diaAno = x => new Date(x).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });
const num = (x, d = 1) => x.toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: d });
const RUMBO = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
const rumbo = az => RUMBO[Math.round(az / 45) % 8];

// ---------- Cálculo del momento ----------
let M, cielo = {};
function calcular() {
  t = vivo ? Date.now() : t;
  const P = precesion(t), H = horizonte(t, lugar);
  M = [0, 1, 2].map(i => [0, 1, 2].map(j => H[i][0] * P[0][j] + H[i][1] * P[1][j] + H[i][2] * P[2][j]));
  cielo = { sol: direccion(sol, t, lugar), luna: direccion(luna, t, lugar), fase: fase(t) };
  cielo.altSol = alturaDe(cielo.sol);
  for (const p of planetas) { const d = planeta(p.id, t); p.mag = d.mag; p.d = d.d; p.ilum = d.ilum; p.h = direccion(p, t, lugar); }
  for (const e of estrellas) e.h = mat(M, e.j);
  for (const c of constelaciones) c.h = mat(M, c.j);
  for (const c of profundos) c.h = mat(M, c.j);
  for (const c of lactea) c.h = mat(M, c.j);
  for (const l of LLUVIAS) { const p = pico(l, t); l.activa = Math.abs(p - t) < l.dias / 3 * DIA || Math.abs(p - 365.25 * DIA - t) < l.dias / 3 * DIA; l.h = direccion(l, t, lugar); }
  trazarCaminos();
  poloSur.h = direccion(poloSur, t, lugar); sol.h = cielo.sol; luna.h = cielo.luna;
  sucio = true;
}

/** Por dónde pasan el Sol y la Luna mientras están sobre el horizonte: el tramo en curso o el próximo. */
let caminos = [], claveCaminos;
function trazarCaminos() {
  const clave = [lugar.lat, lugar.lon, Math.floor(t / 6e5), capas.caminos].join(); if (clave === claveCaminos) return;
  claveCaminos = clave; caminos = !capas.caminos ? [] : [sol, luna].map(o => {
    const f = s => altura(o, s, lugar) - umbral(o), c = cruces(f, t - DIA, t + 2 * DIA, HORA / 2), arriba = f(t) >= 0;
    const a = arriba ? c.findLast(k => k.sube && k.t <= t)?.t ?? t - DIA / 2 : c.find(k => k.sube && k.t > t)?.t; if (!a) return { o, puntos: [] };
    const b = c.find(k => !k.sube && k.t > Math.max(a, t))?.t ?? a + DIA, puntos = [], paso = 6e5;
    for (let s = Math.ceil(a / paso) * paso; s <= b; s += paso) { const d = new Date(s), enPunto = d.getMinutes() === 0; puntos.push({ t: s, h: direccion(o, s, lugar), enPunto, nombre: enPunto && d.getHours() % 2 === 0 ? hora(s) : '' }); }
    return { o, puntos };
  });
}

// ---------- Dibujo ----------
// Lo difuso (resplandor y Vía Láctea) se pinta en un lienzo 5 veces más chico y se estira: se ve igual y cuesta 25 veces menos.
const lienzo = $('cielo'), nitido = lienzo.getContext('2d'), difuso = document.createElement('canvas').getContext('2d', { alpha: false });
let x = nitido, W, H, esc, B, cx, cy, fov, dpr, panel;
function medir() {
  dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  lienzo.width = W * dpr; lienzo.height = H * dpr; nitido.setTransform(dpr, 0, 0, dpr, 0, 0);
  const c = difuso.canvas; c.width = Math.ceil(W / 5); c.height = Math.ceil(H / 5); difuso.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  etiquetas.clear(); medirPanel();
}
const medirPanel = () => { panel = $('panel').getBoundingClientRect(); sucio = true; };
function encuadre() {
  const p = panel, ancho = W >= 800;
  cx = ancho ? (p.right + W) / 2 : W / 2; cy = ancho ? H / 2 : Math.max(H * .28, (p.top + 60) / 2); // centro del cielo libre
  const v = $('video');
  if (conCamara && v.videoWidth) {
    // Supone 66° en el lado largo de la imagen, lo normal en la cámara principal de un teléfono; «lente» lo corrige.
    cx = W / 2; if (!hoja) cy = H / 2; const k = Math.max(W / v.videoWidth, H / v.videoHeight);
    esc = Math.max(v.videoWidth, v.videoHeight) * k / 2 / Math.tan(33 * G) * lente; fov = 2 * Math.atan(Math.min(W, H) / 2 / esc) / G;
    v.style.transform = `translateY(${cy - H / 2}px)`;
  } else { fov = vista.fov; esc = Math.min(W, H) / 2 / (2 * Math.tan(fov * G / 4)); }
  if (sensor) { B = sensor; return; }
  const { az, alt } = vista;
  B = { r: [cos(az), -sen(az), 0], u: [-sen(az) * sen(alt), -cos(az) * sen(alt), cos(alt)], f: [sen(az) * cos(alt), cos(az) * cos(alt), sen(alt)] };
}
/** [x, y] en pantalla o null si queda detrás. Mapa: proyección estereográfica. Cámara: la de un lente. */
function pos(v) {
  const z = punto(v, B.f); if (z < (conCamara ? .1 : -.6)) return null;
  const k = conCamara ? esc / z : 2 * esc / (1 + z); return [cx + punto(v, B.r) * k, cy - punto(v, B.u) * k];
}
const enPantalla = (p, m = 30) => p && p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m;
/** Zona del cielo bajo cierta altura. Un círculo del cielo también es un círculo en esta proyección. */
function bajo(a) {
  const n = [B.r[2], B.u[2], B.f[2]], s = sen(a); let k = n[2] + s; if (Math.abs(k) < .004) k = k < 0 ? -.004 : .004;
  const r = 2 * cos(a) / Math.abs(k) * esc;
  x.beginPath(); x.arc(cx + 2 * n[0] / k * esc, cy - 2 * n[1] / k * esc, r, 0, 7); if (k > 0) x.rect(0, 0, W, H);
}
const TONOS = [[10, [70, 136, 205]], [0, [74, 98, 150]], [-6, [34, 46, 92]], [-12, [13, 19, 44]], [-18, [5, 8, 20]]];
function tono(h) {
  if (!capas.atmosfera || h <= -18) return TONOS[4][1]; if (h >= 10) return TONOS[0][1];
  const i = TONOS.findIndex(c => h >= c[0]), [a, ca] = TONOS[i - 1], [b, cb] = TONOS[i], f = (h - b) / (a - b);
  return cb.map((c, j) => c + (ca[j] - c) * f);
}
/** Brillo más débil que se alcanza a ver según la altura del Sol. */
function limite() {
  const h = cielo.altSol; if (!capas.atmosfera || h <= -18) return 7;
  if (h >= 0) return -3.5; return h > -6 ? -3.5 - h * .95 : h > -12 ? 2.2 + (-6 - h) * .4 : 4.6 + (-12 - h) * .4;
}
const COLOR = [[-.2, '#a9c4ff'], [.1, '#cfdcff'], [.4, '#f6f5ff'], [.75, '#fff1d8'], [1.2, '#ffd9a8'], [9, '#ffb47c']];
const colorDe = bv => COLOR.find(c => bv <= c[0])[1];
const halos = {};
function halo(c) {
  if (halos[c]) return halos[c];
  const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, c); d.addColorStop(.25, c + '66'); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return halos[c] = k;
}
const mancha = (p, r, c, a) => { x.globalAlpha = a; x.drawImage(halo(c), p[0] - r, p[1] - r, 2 * r, 2 * r); x.globalAlpha = 1; };
const discos = {};
/** Punto redondo ya dibujado: copiarlo es mucho más rápido que trazar cada estrella. */
function disco(c) {
  if (discos[c]) return discos[c];
  const k = document.createElement('canvas'); k.width = k.height = 16; const g = k.getContext('2d'); g.fillStyle = c; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); return discos[c] = k;
}
const punta = (p, r, c, a) => { const l = r * 8 / 7; x.globalAlpha = a; x.drawImage(disco(c), p[0] - l, p[1] - l, 2 * l, 2 * l); x.globalAlpha = 1; };
const etiquetas = new Map();
/** Cada letrero se escribe una sola vez; después se copia. */
function etiqueta(s, tam, peso, c) {
  const clave = s + '|' + tam + peso + c; let e = etiquetas.get(clave); if (e) return e;
  if (etiquetas.size > 500) etiquetas.clear();
  const g = document.createElement('canvas').getContext('2d'), letra = `${peso} ${tam}px system-ui, sans-serif`; g.font = letra;
  const w = g.measureText(s).width, an = Math.ceil(w) + 8, al = Math.ceil(tam * 1.5) + 6; g.canvas.width = an * dpr; g.canvas.height = al * dpr; g.scale(dpr, dpr);
  g.font = letra; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#050814aa'; g.strokeText(s, 4, al / 2); g.fillStyle = c; g.fillText(s, 4, al / 2);
  e = { k: g.canvas, w, an: g.canvas.width / dpr, al: g.canvas.height / dpr }; etiquetas.set(clave, e); return e;
}
let cajas;
function texto(s, px, py, { c = '#eef1fb', t: tam = 13, a = 1, peso = 500, centro = true, fijo } = {}) {
  const e = etiqueta(s, tam, peso, c), w = e.w, b = [centro ? px - w / 2 : px, py - tam / 2, w, tam];
  if (!fijo && cajas.some(q => b[0] < q[0] + q[2] + 4 && q[0] < b[0] + w + 4 && b[1] < q[1] + q[3] + 3 && q[1] < b[1] + tam + 3)) return;
  cajas.push(b); x.globalAlpha = a; x.drawImage(e.k, Math.round((b[0] - 4) * dpr) / dpr, Math.round((py - e.al / 2) * dpr) / dpr, e.an, e.al); x.globalAlpha = 1;
}

function dibujar() {
  encuadre(); cajas = []; marcas = [];
  const fondo = tono(cielo.altSol), lim = limite(), rgb = c => `rgb(${c.map(Math.round)})`, zoom = 85 / fov, grados = esc * G;
  const claro = capas.atmosfera ? Math.max(0, Math.min(1, (cielo.altSol + 12) / 12)) : 0;
  if (conCamara) { x.clearRect(0, 0, W, H); x.fillStyle = '#00000026'; x.fillRect(0, 0, W, H); } else { x = difuso; x.fillStyle = rgb(fondo); x.fillRect(0, 0, W, H); }
  // Resplandor cerca del horizonte
  x.fillStyle = `rgba(${[150 + 60 * claro, 165 + 20 * claro, 200].map(Math.round)},${.011 + .026 * claro})`;
  if (!conCamara) for (const a of [26, 23, 20, 17, 14.5, 12, 10, 8, 6, 4.5, 3, 1.5]) { bajo(a); x.fill('evenodd'); }

  const noct = Math.max(0, Math.min(1, (lim - 4.5) / 2));
  if (capas.lactea && noct && !conCamara) for (const m of lactea) { if (m.h[2] < -.1) continue; const p = pos(m.h); if (enPantalla(p, 90)) mancha(p, m.r * grados * 1.3, '#b9c4ee', m.a * noct); }
  if (!conCamara) { x = nitido; x.drawImage(difuso.canvas, 0, 0, W, H); }
  for (const o of profundos) {
    const p = pos(o.h), a = Math.max(0, Math.min(1, lim - o.mag - .6)); if (!enPantalla(p) || !a) continue;
    mancha(p, Math.max(6, (o.radio || .7) * grados), '#c9d2ff', a * (o.radio ? .45 : .6)); marcas.push({ o, p, peso: 2 });
  }
  const resalta = elegido?.tipo === 'constelacion' ? elegido : elegido?.constelacion;
  if (capas.lineas || resalta) for (const c of constelaciones) {
    const suya = c === resalta; if (!suya && (!capas.lineas || lim < 1)) continue;
    x.beginPath();
    for (const tr of c.trazos) { let antes; for (const h of tr) { const p = pos(deHip.get(h).h); if (p && antes) { x.moveTo(...antes); x.lineTo(...p); } antes = p; } }
    x.strokeStyle = suya ? '#ffd27acc' : '#9fb4f055'; x.lineWidth = suya ? 1.6 : 1; x.stroke();
  }
  const conNombre = [];
  for (const e of estrellas) {
    const a = Math.min(1, (lim - e.mag) / 1.2); if (a <= 0) break; // van de más a menos brillante
    const p = pos(e.h); if (!enPantalla(p)) continue;
    const r = Math.max(.7, (3.5 - .62 * e.mag) * Math.min(1.5, zoom ** .35)), c = colorDe(e.bv);
    if (e.mag < 2) mancha(p, r * 3.4, c, .5 * a);
    punta(p, r, c, a);
    marcas.push({ o: e, p, peso: 3 - e.mag / 3 });
    if (e.h[2] > -.02 && (e.propio ? e.mag < 1.3 + 1.6 * (zoom - .8) : zoom > 2.6)) conNombre.push([e, p, r, a]);
  }
  for (const l of LLUVIAS) if (l.activa && lim > 3) {
    const p = pos(l.h); if (!enPantalla(p)) continue;
    x.strokeStyle = '#ffd27a99'; x.lineWidth = 1.2; x.beginPath();
    for (let k = 0; k < 8; k++) { const c = Math.cos(k * Math.PI / 4), s = Math.sin(k * Math.PI / 4); x.moveTo(p[0] + 7 * c, p[1] + 7 * s); x.lineTo(p[0] + 17 * c, p[1] + 17 * s); }
    x.stroke(); marcas.push({ o: l, p, peso: 2 }); if (capas.nombres) conNombre.unshift([l, p, 18, .9]);
  }
  for (const o of planetas) {
    const a = Math.min(1, (lim - o.mag) / 1.2), p = pos(o.h); if (a <= 0 || !enPantalla(p)) continue;
    const r = Math.max(2.4, 4.6 - .5 * o.mag); mancha(p, r * 3.2, o.color, .6 * a);
    x.globalAlpha = a; x.fillStyle = o.color; x.beginPath(); x.arc(...p, r, 0, 7); x.fill();
    if (o.id === 'saturno') { x.strokeStyle = o.color; x.lineWidth = 1.4; x.beginPath(); x.ellipse(...p, r * 2, r * .6, -.4, 0, 7); x.stroke(); }
    x.globalAlpha = 1; marcas.push({ o, p, peso: 6 }); if (o.mag < 5 || zoom > 1.6) conNombre.unshift([o, p, r, a]);
  }
  for (const { o, puntos } of caminos) for (const k of puntos) {
    const p = pos(k.h); if (!enPantalla(p)) continue;
    punta(p, k.enPunto ? 2.6 : 1.3, o === sol ? '#ffd27a' : '#dfe6ff', k.t < t ? .3 : .75);
    if (capas.nombres && k.nombre) texto(k.nombre, p[0], p[1] + 12, { t: 11, c: o === sol ? '#ffd27a' : '#dfe6ff', a: .8 });
  }
  const ps = pos(sol.h);
  if (enPantalla(ps, 200)) { mancha(ps, Math.max(70, 9 * grados), '#fff0c0', .8); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(...ps, Math.max(13, .267 * grados), 0, 7); x.fill(); marcas.push({ o: sol, p: ps, peso: 9 }); conNombre.unshift([sol, ps, 18, 1]); }
  let pl = pos(luna.h);
  const cerca = separacion(sol.h, luna.h);
  if (ps && pl && cerca < 1.2) { // los discos se dibujan agrandados: en un eclipse se agranda igual su distancia, para que tape lo que corresponde
    const k = 1 + (Math.max(1, 13 / (.267 * grados)) - 1) * Math.min(1, (1.2 - cerca) / .6); pl = pl.map((v, i) => ps[i] + (v - ps[i]) * k);
  }
  if (enPantalla(pl, 60)) { pintarLuna(pl, Math.max(13, .267 * grados), claro, fondo); marcas.push({ o: luna, p: pl, peso: 9 }); conNombre.unshift([luna, pl, 16, 1]); }

  if (capas.nombres) {
    const crux = constelaciones.find(c => c.latin === 'Crux'), pc = pos(crux.h);
    if (lim > 2 && crux.h[2] > .03 && enPantalla(pc)) texto(crux.nombre, pc[0] + 14 * zoom, pc[1] - 30 * zoom, { c: '#9db3f2', peso: 400 });
    for (const [o, p, r, a] of conNombre) texto(o.nombre.replace(/ \(.*/, ''), p[0], p[1] + r + 11, { a: Math.max(.35, a) * (o.h[2] < 0 ? .5 : 1), c: o.tipo === 'estrella' ? '#dfe6fb' : '#ffdf9e', peso: o.tipo === 'estrella' ? 450 : 600 });
    if (lim > 2) for (const c of constelaciones) { const p = c.h[2] > .03 && pos(c.h); if (enPantalla(p) && c !== crux && (c.ids.length > 4 || zoom > 1.2)) texto(c.nombre, ...p, { c: '#9db3f2', t: 13, a: .85, peso: 400 }); }
    if (zoom > 1.1 && lim > 4) for (const o of profundos) { const p = o.h[2] > 0 && pos(o.h); if (enPantalla(p)) texto(o.nombre, p[0], p[1] + 15, { c: '#c3b6f5', t: 12, a: .85 }); }
    else if (lim > 4) for (const o of profundos.slice(0, 2)) { const p = o.h[2] > 0 && pos(o.h); if (enPantalla(p)) texto(o.nombre, p[0], p[1] + 18, { c: '#c3b6f5', t: 12, a: .8 }); }
  }
  const pp = pos(poloSur.h);
  if (enPantalla(pp) && poloSur.h[2] > 0) { x.strokeStyle = '#ffd27a99'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(pp[0] - 6, pp[1]); x.lineTo(pp[0] + 6, pp[1]); x.moveTo(pp[0], pp[1] - 6); x.lineTo(pp[0], pp[1] + 6); x.stroke(); marcas.push({ o: poloSur, p: pp, peso: 1 }); if (capas.nombres) texto('Polo sur', pp[0], pp[1] + 15, { t: 12, c: '#ffdf9e', a: .8 }); }

  // Suelo y puntos cardinales
  if (conCamara) { let antes; x.beginPath(); for (let a = 0; a <= 360; a += 3) { const p = pos([sen(a), cos(a), 0]); if (p && antes) { x.moveTo(...antes); x.lineTo(...p); } antes = p; } x.strokeStyle = '#ffd27a88'; x.lineWidth = 1.5; x.stroke(); }
  else { bajo(0); x.fillStyle = claro > .5 ? 'rgba(30,38,46,.86)' : 'rgba(9,11,16,.86)'; x.fill('evenodd'); }
  for (let a = 0; a < 360; a += 15) {
    const p = pos([sen(a), cos(a), 0]); if (!enPantalla(p)) continue;
    if (a % 45) { x.fillStyle = '#aab3cf88'; x.beginPath(); x.arc(...p, 1.5, 0, 7); x.fill(); }
    else { const n = rumbo(a); texto(a % 90 ? n : n[0].toUpperCase() + n.slice(1), p[0], p[1] + 13, { t: a % 90 ? 13 : 17, peso: a % 90 ? 500 : 700, c: a % 90 ? '#c8d0e8' : '#ffd27a', fijo: true }); }
  }
  if (elegido) senalar(elegido);
  if (sensor) mira();
}
/** Mira central: nombra lo que tienes delante. */
function mira() {
  x.strokeStyle = '#ffffffb0'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, 30, 0, 7); x.stroke();
  let o, mejor = 30;
  for (const k of marcas) { const d = Math.hypot(k.p[0] - cx, k.p[1] - cy) - k.peso; if (d < mejor) { mejor = d; o = k.o; } }
  if (o) texto(o.nombre.replace(/ \(.*/, '') + (o.constelacion ? ', ' + o.constelacion.nombre : ''), cx, cy - 44, { t: 16, peso: 650, c: '#ffd27a', fijo: true });
}

function pintarLuna(p, r, claro, fondo) {
  // El lado iluminado mira hacia el Sol por el camino más corto del cielo.
  const paso = pos(unidad(luna.h.map((v, i) => v + .01 * sol.h[i]))) || p, ang = Math.atan2(paso[1] - p[1], paso[0] - p[0]);
  mancha(p, r * 3, '#dfe6ff', .35 * cielo.fase.ilum * (1 - claro * .7));
  x.save(); x.translate(...p); x.rotate(ang);
  x.fillStyle = `rgb(${fondo.map(c => Math.round(c + 22))})`; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  const k = 2 * cielo.fase.ilum - 1;
  x.fillStyle = '#f4f2e6'; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); x.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, 3 * Math.PI / 2, k < 0); x.fill();
  x.restore();
}
function senalar(o) {
  let p = pos(o.h); const q = panel, ancho = W >= 800;
  const l = ancho ? q.right + 30 : 30, ar = $('aviso').hidden ? 84 : $('aviso').getBoundingClientRect().bottom + 26, de = W - 30, ab = ancho ? H - 30 : q.top - 30;
  const ok = p && p[0] > l && p[0] < de && p[1] > ar && p[1] < ab;
  x.strokeStyle = '#ffd27a'; x.fillStyle = '#ffd27a'; x.lineWidth = 2;
  if (ok) { if (o.tipo !== 'constelacion') { x.beginPath(); x.arc(...p, 20, 0, 7); x.stroke(); } return; }
  // Fuera de la vista: flecha hacia dónde girar
  const d = [punto(o.h, B.r), -punto(o.h, B.u)], n = Math.hypot(...d) || 1; d[0] /= n; d[1] /= n;
  const k = Math.min(...[[d[0], de - cx, l - cx], [d[1], ab - cy, ar - cy]].map(([c, mas, men]) => c > 0 ? mas / c : c < 0 ? men / c : Infinity));
  p = [cx + d[0] * k, cy + d[1] * k]; x.save(); x.translate(...p); x.rotate(Math.atan2(d[1], d[0]));
  x.beginPath(); x.moveTo(14, 0); x.lineTo(-8, -11); x.lineTo(-3, 0); x.lineTo(-8, 11); x.closePath(); x.fill(); x.restore();
  const g = Math.round(separacion(o.h, B.f)); texto(`${o.nombre.replace(/ \(.*/, '')}, a ${g}°`, Math.max(l + 60, Math.min(de - 60, p[0] - d[0] * 40)), p[1] - d[1] * 30, { fijo: true, peso: 600, c: '#ffd27a' });
}
let antes = 0;
function cuadro(n) {
  if (moviendoHora) { moviendoHora = false; ponerHora(); }
  suavizar(Math.min(100, n - antes)); antes = n;
  if (sucio) { sucio = false; dibujar(); } requestAnimationFrame(cuadro);
}

// ---------- Mirar: dedos, ratón, teclado ----------
const dedos = new Map(); let movido = 0, pinza = 0;
const acercar = k => { if (conCamara) { lente = Math.max(.6, Math.min(1.8, lente / k)); guardar(); } else vista.fov = Math.max(12, Math.min(150, vista.fov * k)); sucio = true; };
function mover(dx, dy) {
  const g = 1 / (esc * G);
  if (sensor) giroBrujula -= dx * g; // corrige la brújula
  else { vista.az = vuelta(vista.az - dx * g / Math.max(.25, cos(vista.alt))); vista.alt = Math.max(-60, Math.min(90, vista.alt + dy * g)); }
  sucio = true;
}
lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); if (!dedos.size) movido = 0; dedos.set(e.pointerId, [e.clientX, e.clientY]); pinza = 0; animacion = 0; });
lienzo.addEventListener('pointermove', e => {
  const a = dedos.get(e.pointerId); if (!a) return;
  const b = [e.clientX, e.clientY], d = [b[0] - a[0], b[1] - a[1]]; movido += Math.hypot(...d); dedos.set(e.pointerId, b);
  if (dedos.size === 1) return movido > 6 && mover(...d);
  const [p, q] = [...dedos.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) acercar(pinza / l); pinza = l; movido += 9;
});
for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, e => { if (dedos.delete(e.pointerId) && n === 'pointerup' && !dedos.size && movido < 7) tocar(e.clientX, e.clientY); pinza = 0; });
lienzo.addEventListener('wheel', e => { e.preventDefault(); acercar(Math.exp(e.deltaY * .0012)); }, { passive: false });
lienzo.addEventListener('keydown', e => {
  const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
  if (m) mover(...m); else if (e.key === '+') acercar(.8); else if (e.key === '-') acercar(1.25); else return; e.preventDefault();
});
function tocar(px, py) {
  let m, mejor = 34;
  for (const k of marcas) { const d = Math.hypot(k.p[0] - px, k.p[1] - py) - k.peso * 2; if (d < mejor - (k.peso < 9 ? 0 : 1)) { mejor = d; m = k.o; } }
  if (!m) for (const c of constelaciones) { const p = pos(c.h); if (p && Math.hypot(p[0] - px, p[1] - py) < 45) m = c; }
  m && Math.hypot(px, py) ? elegir(m) : cerrar();
}
let animacion = 0;
function centrar(o) {
  if (sensor) return;
  const az = azimutDe(o.h), alt = Math.max(-60, alturaDe(o.h)), d = vuelta(az - vista.az + 180) - 180, a0 = { ...vista }, yo = ++animacion, t0 = performance.now();
  const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 500;
  requestAnimationFrame(function f(n) {
    if (animacion !== yo) return; const k = Math.min(1, Math.max(0, n - t0) / ms), s = 1 - (1 - k) ** 3;
    vista.az = vuelta(a0.az + d * s); vista.alt = a0.alt + (alt - a0.alt) * s; sucio = true; if (k < 1) requestAnimationFrame(f);
  });
}

// ---------- Apuntar con el teléfono ----------
// El giroscopio da el movimiento, que es fluido, y la brújula solo corrige el rumbo de a poco, porque tiembla. Trail Sense mezcla sensores parecidos.
let meta = null, relativo = null, desvio = null, muestras = 0, conGiro = false, llego = false;
/** Ejes del teléfono (derecha, arriba, hacia ti) en [este, norte, arriba]. */
function ejes(a, b, c) {
  return [[cos(a) * cos(c) - sen(a) * sen(b) * sen(c), cos(c) * sen(a) + cos(a) * sen(b) * sen(c), -cos(b) * sen(c)],
    [-cos(b) * sen(a), cos(a) * cos(b), sen(b)],
    [cos(a) * sen(c) + cos(c) * sen(a) * sen(b), sen(a) * sen(c) - cos(a) * cos(c) * sen(b), cos(b) * cos(c)]];
}
const girado = (v, g) => [cos(g) * v[0] - sen(g) * v[1], sen(g) * v[0] + cos(g) * v[1], v[2]];
const diferencia = (a, b) => vuelta(a - b + 180) - 180;
/** Cuánto hay que girar los ejes A para que su rumbo sea el de B. Usa los tres ejes, así sirve con el teléfono en cualquier postura. */
function rumboEntre(A, B) {
  let s = 0, c = 0; A.forEach((a, i) => { const b = B[i]; s += a[0] * b[1] - a[1] * b[0]; c += a[0] * b[0] + a[1] * b[1]; });
  return Math.atan2(s, c) / G;
}
function girar(e) {
  if (e.alpha === null || e.beta === null) return;
  const E = ejes(e.alpha, e.beta, e.gamma), ya = performance.now(); let d = 0;
  if (e.webkitCompassHeading !== undefined) { // iPhone: alpha parte en cualquier rumbo; la brújula solo es confiable con el teléfono echado
    if (e.webkitCompassAccuracy < 0) return;
    const b = 360 - e.webkitCompassHeading - e.alpha;
    if (desvio === null) desvio = b; else if (Math.abs(e.beta) < 40) desvio += diferencia(b, desvio) * .06;
    d = desvio; conGiro = true;
  } else if (!e.absolute) {
    relativo = { E, t: ya, rapido: !!relativo && separacion(E[2], relativo.E[2]) > 1.5 };
    if (desvio === null) return; d = desvio; conGiro = true;
  } else if (relativo && ya - relativo.t < 200) { // brújula, habiendo giroscopio
    const b = rumboEntre(relativo.E, E); muestras++;
    if (desvio === null) desvio = b; else if (muestras < 20 || !relativo.rapido) desvio += diferencia(b, desvio) * Math.max(.03, 1 / muestras);
    return;
  } else conGiro = false;
  if (!llego) { llego = true; if (!visto && !pidiendo && ($('aviso').hidden || $('aviso').dataset.dia)) { visto = true; guardar(); aviso('Si el cielo no calza con lo que ves, arrástralo de lado hasta que calce.', null, 9000); } }
  const [X, Y, Z] = E.map(v => girado(v, d - giroBrujula)), o = screen.orientation?.angle ?? window.orientation ?? 0;
  meta = { f: Z.map(v => -v), u: Y.map((v, i) => cos(o) * v + sen(o) * X[i]) };
  if (!sensor) armar(meta.f, meta.u);
}
function armar(f, u) {
  f = unidad(f); const q = punto(u, f); u = unidad(u.map((v, i) => v - q * f[i]));
  sensor = { f, u, r: [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]] }; sucio = true;
}
/** Lleva la vista hacia donde apunta el teléfono, al mismo ritmo en cualquier pantalla. Quieto, no redibuja: ahorra batería. */
function suavizar(ms) {
  if (!meta || !sensor) return;
  const d = Math.max(separacion(meta.f, sensor.f), separacion(meta.u, sensor.u)); if (d < .03) return;
  const k = d > 60 ? 1 : 1 - Math.exp(-ms / (conGiro ? 35 : d > 10 ? 70 : 220)), m = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
  armar(m(sensor.f, meta.f), m(sensor.u, meta.u));
}
const EVENTOS = ['deviceorientation', 'deviceorientationabsolute'];
let apuntando = false, bloqueo;
async function apuntar(si, callado) {
  if (si === apuntando) return;
  if (si) {
    try { if (window.DeviceOrientationEvent?.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return callado || aviso('Sin permiso de movimiento no puedo saber hacia dónde apuntas. Puedes arrastrar el cielo con el dedo.', null, 8000); } catch { return callado || aviso('Este navegador no deja usar los sensores aquí. Arrastra el cielo con el dedo.', null, 8000); }
    llego = conGiro = false; meta = relativo = desvio = null; muestras = giroBrujula = 0; for (const n of EVENTOS) addEventListener(n, girar);
    setTimeout(() => { if (apuntando && !llego) { apuntar(false); if (!callado) aviso('Este equipo no tiene brújula, o el navegador no la comparte. Arrastra el cielo para mirar alrededor.', null, 8000); } }, 2500);
    navigator.wakeLock?.request('screen').then(b => apuntando ? bloqueo = b : b.release()).catch(() => {});
    if (vista.fov > 70) vista.fov = 65;
  } else {
    for (const n of EVENTOS) removeEventListener(n, girar); meta = null; bloqueo?.release(); bloqueo = null;
    if (sensor) { vista.az = azimutDe(sensor.f); vista.alt = Math.max(-60, alturaDe(sensor.f)); } sensor = null;
  }
  if (!si) camara(false);
  apuntando = si; $('apuntar').setAttribute('aria-pressed', si); sucio = true;
}

// ---------- Cámara ----------
let pidiendo = false;
async function camara(si, callado) {
  const v = $('video'), fin = () => { v.srcObject?.getTracks().forEach(k => k.stop()); v.srcObject = null; v.hidden = true; conCamara = false; $('camara').setAttribute('aria-pressed', false); sucio = true; };
  if (!si) return fin();
  if (pidiendo) return; pidiendo = true;
  try {
    await apuntar(true, callado); if (!apuntando) return; // sin saber hacia dónde apuntas, la cámara no sirve
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    v.srcObject = s; if (!apuntando) return fin(); // se apagó mientras pedía permiso
    s.getTracks()[0].onended = fin; v.hidden = false; await v.play();
    conCamara = usaCamara = true; guardar(); $('camara').setAttribute('aria-pressed', true); sucio = true;
    if (!callado) aviso('Si no calza, arrastra de lado para corregir el rumbo y separa dos dedos para corregir el tamaño.', null, 9000);
  } catch (e) { fin(); aviso(e.name === 'NotAllowedError' ? 'Sin permiso para la cámara. El mapa del cielo sigue funcionando.' : 'No pude abrir la cámara. El mapa del cielo sigue funcionando.', null, 7000); }
  finally { pidiendo = false; }
}

// ---------- Hojas del panel ----------
const encabezado = (titulo, sub = '') => `<div class="cab"><div><h2>${titulo}</h2>${sub && `<span class="suave">${sub}</span>`}</div><button class="redondo" type="button" data-cerrar aria-label="Cerrar">${icono('cerrar')}</button></div>`;
const item = (o, detalle) => `<button class="item" type="button" data-ir="${todos.indexOf(o)}"><span><b>${o.nombre}</b><small>${detalle}</small></span></button>`;
function abrir(nombre, html) {
  const cambio = hoja !== nombre; hoja = nombre; const h = $('hoja'); h.innerHTML = html; h.hidden = false; if (cambio) h.scrollTop = 0;
  for (const b of ['buscar', 'noche', 'capas']) $(b).setAttribute('aria-expanded', b === nombre); sucio = true;
}
function cerrar() { hoja = null; elegido = null; $('hoja').hidden = true; for (const b of ['buscar', 'noche', 'capas']) $(b).setAttribute('aria-expanded', false); sucio = true; }
$('hoja').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('cerrar' in b.dataset) cerrar();
  else if (b.dataset.ir) elegir(todos[b.dataset.ir], true);
  else if (b.dataset.hora) irA(+b.dataset.hora, true);
  else if (b.dataset.lugar) ponerLugar(LUGARES[b.dataset.lugar]);
  else if ('gps' in b.dataset) ubicar();
  else if (b.dataset.dia) { irA(t + b.dataset.dia * DIA, true); hojaNoche(); }
  else if ('instalar' in b.dataset) instalar.prompt().then(() => { instalar = null; hojaCapas(); });
});

function elegir(o, mover) { elegido = o; ficha(); if (mover) centrar(o); }
function clase(o) {
  if (o.tipo === 'estrella') return 'Estrella' + (o.constelacion ? ' de ' + o.constelacion.nombre : '');
  return { planeta: 'Planeta', sol: 'Nuestra estrella', luna: cielo.fase.nombre, constelacion: 'Constelación, ' + o.latin, profundo: 'Objeto de cielo profundo', lluvia: 'Lluvia de estrellas', polo: 'Referencia' }[o.tipo];
}
function datos(o) {
  if (o.tipo === 'estrella') {
    const c = o.bv < 0 ? 'azulada, muy caliente' : o.bv < .4 ? 'blanca' : o.bv < .8 ? 'amarillenta, parecida al Sol' : o.bv < 1.3 ? 'anaranjada' : 'rojiza, más fría que el Sol';
    return `${o.nombre !== o.otro && !/^Alfa /.test(o.nombre) ? `En los catálogos: ${o.otro}. ` : ''}Brillo ${num(o.mag)} (mientras más bajo, más brillante). Es ${c}.`;
  }
  if (o.tipo === 'planeta') return `Brillo ${num(o.mag)}. Está a ${num(o.d / 1e6, 0)} millones de km${o.id === 'urano' || o.id === 'neptuno' ? '. Necesitas binoculares o telescopio' : ''}.`;
  if (o.tipo === 'luna') return `Iluminada al ${Math.round(cielo.fase.ilum * 100)} %. Está a ${num(ecuatorial(LUNA, t).d, 0)} km.`;
  if (o.tipo === 'sol') return 'Nunca lo mires directo ni con binoculares sin filtro certificado.';
  if (o.tipo === 'constelacion') { const e = estrellas.find(s => o.ids.includes(s.hip)); return `Su estrella más brillante es ${e.nombre}.`; }
  if (o.tipo === 'lluvia') { const p = pico(o, t), m = meteoros(o, p, lugar); return `Máximo: ${diaAno(p)}. Desde aquí, en cielo muy oscuro, ${m.cantidad ? `hasta unos ${m.cantidad} meteoros por hora` : 'casi no se ve'}. El punto marcado es de donde parecen salir.`; }
  return o.texto;
}
function ficha() {
  const o = elegido, alt = alturaDe(o.h), az = azimutDe(o.h), arriba = alt > umbral(o), fijo = o.tipo === 'polo', p = fijo ? null : paso(o, t, lugar);
  const punos = Math.round(alt / 10), donde = arriba ? `Está a ${Math.max(0, Math.round(alt))}° de altura, hacia el ${rumbo(az)}${punos > 0 && punos < 8 ? ` (${punos === 1 ? 'un puño' : punos + ' puños'} sobre el horizonte, con el brazo estirado)` : ''}.` : fijo || !p.sale ? 'Desde este lugar nunca se asoma sobre el horizonte.' : `Ahora está bajo el horizonte. Sale a las ${hora(p.sale)}.`;
  const siempre = p && !p.sale && !p.sePone && arriba;
  abrir('ficha', encabezado(o.nombre, clase(o)) + `<p>${donde}</p>` +
    (p && (p.sale || p.sePone || siempre) ? `<div class="cifras"><div><span>Sale</span><b>${siempre ? 'siempre visible' : hora(p.sale)}</b></div><div><span>Más alta</span><b>${hora(p.alto.t)}</b></div>${siempre ? '' : `<div><span>Se pone</span><b>${hora(p.sePone)}</b></div>`}</div>` : '') +
    `<p class="suave">${datos(o)}</p>` + (!arriba && p?.sale ? `<div class="fila"><button class="principal" type="button" data-hora="${Math.round(p.sale + 30 * 6e4)}">Ver cuando salga</button></div>` : ''));
}

const limpio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function hojaBuscar() {
  abrir('buscar', encabezado('Buscar en el cielo') + '<input id="texto" type="search" placeholder="Sirio, Júpiter, Cruz del Sur…" aria-label="Nombre" autocomplete="off"><div id="hallados" class="grupo" style="margin-top:10px"></div>');
  const pinta = () => {
    const q = limpio($('texto').value.trim());
    const r = q ? todos.filter(o => limpio([o.nombre, o.otro, o.latin].join(' ')).includes(q)).sort((a, b) => limpio(b.nombre).startsWith(q) - limpio(a.nombre).startsWith(q)).slice(0, 30)
      : [luna, ...planetas.slice(1, 5), constelaciones.find(c => c.latin === 'Crux'), constelaciones.find(c => c.latin === 'Orion'), estrellas[0], profundos[0]];
    $('hallados').innerHTML = r.map(o => item(o, `${clase(o)}. ${o.h[2] > 0 ? `Ahora a ${Math.round(alturaDe(o.h))}° hacia el ${rumbo(azimutDe(o.h))}` : 'Ahora bajo el horizonte'}`)).join('') || '<p class="suave" style="padding:14px;margin:0">No lo encontré. Prueba con otro nombre, por ejemplo Orión.</p>';
  };
  $('texto').oninput = pinta; pinta(); if (matchMedia('(hover: hover)').matches) $('texto').focus();
}

/** Altura del Sol y de la Luna durante un día, como en Trail Sense. */
function grafico(ini) {
  const w = 340, alto = 132, X = s => (s - ini) / DIA * w, Y = a => 62 - a / 90 * 56, n = x => x.toFixed(1);
  const curva = o => { const r = []; for (let k = 0; k <= 72; k++) { const s = ini + k * DIA / 72; r.push(n(X(s)) + ',' + n(Y(altura(o, s, lugar)))); } return r.join(' '); };
  const s = curva(SOL), l = curva(LUNA), ahora = t >= ini && t <= ini + DIA;
  return `<svg class="grafico" viewBox="0 0 ${w} ${alto}" role="img" aria-label="Altura del Sol y de la Luna a lo largo del día">
    <defs><clipPath id="sobre"><rect width="${w}" height="62"/></clipPath></defs>
    <g clip-path="url(#sobre)"><polygon points="0,62 ${s} ${w},62" fill="#ffd27a26"/></g>
    <line x1="0" x2="${w}" y1="62" y2="62" stroke="#aab3cf80"/><polyline points="${l}" class="l"/><polyline points="${s}" class="s"/>
    ${ahora ? `<line x1="${n(X(t))}" x2="${n(X(t))}" y1="2" y2="118" stroke="#eef1fb66" stroke-dasharray="3 3"/><circle cx="${n(X(t))}" cy="${n(Y(altura(LUNA, t, lugar)))}" r="5" fill="#dfe6ff"/><circle cx="${n(X(t))}" cy="${n(Y(altura(SOL, t, lugar)))}" r="6" fill="#ffd27a"/>` : ''}
    ${[0, 6, 12, 18, 24].map(k => `<text x="${k / 24 * w}" y="130" text-anchor="${k ? k === 24 ? 'end' : 'middle' : 'start'}">${k}:00</text>`).join('')}</svg>`;
}
let eclipses = {};
/** Los eclipses se buscan una vez por lugar: siguen siendo los próximos hasta que pasan. */
function buscarEclipses() {
  const clave = [lugar.lat, lugar.lon].join();
  if (eclipses.clave !== clave || t < eclipses.desde || t > Math.min(eclipses.s?.fin ?? eclipses.desde + DIA, eclipses.l?.fin ?? eclipses.desde + DIA)) eclipses = { clave, desde: t, s: eclipseSolar(t, lugar), l: eclipseLunar(t, lugar) };
  const { s, l } = eclipses;
  return `${s ? `<button class="item" type="button" data-hora="${Math.round(s.max)}"><span><b>De Sol, ${diaAno(s.max)}</b><small>De ${hora(s.inicio)} a ${hora(s.fin)}, máximo ${hora(s.max)}. Tapa el ${s.tapado >= .999 ? 100 : Math.min(99, Math.round(s.tapado * 100))} %. Solo con filtro certificado</small></span></button>` : ''}
    ${l ? `<button class="item" type="button" data-hora="${Math.round(l.max)}"><span><b>De Luna, ${diaAno(l.max)}</b><small>De ${hora(l.inicio)} a ${hora(l.fin)}, máximo ${hora(l.max)}. ${l.magnitud >= 1 ? 'Total' : `Parcial: la sombra cubre el ${Math.round(l.magnitud * 100)} % del diámetro`}</small></span></button>` : ''}`;
}
function hojaNoche() {
  const ini = new Date(t).setHours(0, 0, 0, 0), ps = paso(SOL, ini, lugar), pl = paso(LUNA, ini, lugar);
  const n = noche(t, lugar), a = n.puesta ?? n.inicio, b = n.salida ?? n.inicio + DIA, f = cielo.fase;
  const visibles = planetas.slice(0, 5).map(o => {
    const m = maximo(s => altura(SOL, s, lugar) < -5 ? altura(o, s, lugar) : -90, a, b, HORA / 4); if (m.y < 7) return '';
    const dir = direccion(o, m.t, lugar); return item(o, `Mejor a las ${hora(m.t)}, a ${Math.round(m.y)}° hacia el ${rumbo(azimutDe(dir))}`);
  }).join('');
  const lluvias = LLUVIAS.map(l => ({ l, p: pico(l, t) })).sort((p, q) => p.p - q.p).map(({ l, p }) => ({ l, p, m: meteoros(l, p, lugar) })).filter(q => q.m.cantidad >= 5).slice(0, 3);
  const oscura = n.oscuro && n.alba ? `Oscuro de ${hora(n.oscuro)} a ${hora(n.alba)}` : 'Esta noche no oscurece del todo';
  const pasa = p => `Sale ${hora(p.sale)}, más alta ${hora(p.alto.t)}, se pone ${hora(p.sePone)}`;
  abrir('noche', encabezado('Astronomía') +
    `<div class="dias"><button class="redondo" type="button" data-dia="-1" aria-label="Día anterior">${icono('atras')}</button><b>${dia(t)}</b><button class="redondo" type="button" data-dia="1" aria-label="Día siguiente">${icono('adelante')}</button></div>
    ${grafico(ini)}
    <div class="grupo">${item(sol, pasa(ps).replace('alta', 'alto'))}${item(luna, `${f.nombre}, ${Math.round(f.ilum * 100)} % iluminada. ${pasa(pl)}`)}</div>
    <h3>Noche del ${dia(a)}</h3><div class="grupo"><div class="item"><span><b>${oscura}</b><small>${n.oscuro && n.alba ? 'Cielo sin luz de Sol, lo mejor para estrellas' : 'Siempre queda algo de luz del Sol'}</small></span></div>${visibles || '<div class="item"><span><small>Ningún planeta con buena altura</small></span></div>'}</div>
    <h3>Lluvias de estrellas</h3><div class="grupo">${lluvias.map(q => item(q.l, `${diaAno(q.p)}. Hasta ${q.m.cantidad} por hora con cielo muy oscuro`)).join('')}</div>
    <h3>Próximos eclipses desde aquí</h3><div class="grupo" id="eclipses"><div class="item"><span><small>Calculando…</small></span></div></div>`);
  setTimeout(() => { if ($('eclipses')) $('eclipses').innerHTML = buscarEclipses(); }, 60); // después de mostrar la hoja, para que abra al tiro
}

let instalar = null; // permiso del navegador para ofrecer la instalación
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; if (hoja === 'capas') hojaCapas(); });
function instalacion() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return '';
  if (instalar) return '<div class="fila" style="margin-bottom:12px"><button class="principal" type="button" data-instalar>Instalar Cielo en este equipo</button></div>';
  return `<p class="suave">Para tenerla como aplicación: ${/iPhone|iPad/.test(navigator.userAgent) ? 'en Safari toca Compartir y luego «Agregar a inicio»' : 'abre el menú del navegador y elige «Instalar aplicación» o «Agregar a la pantalla principal»'}. Después se actualiza sola.</p>`;
}
function hojaCapas() {
  const fila = (k, n, d) => `<label class="item"><span><b>${n}</b><small>${d}</small></span><input type="checkbox" data-capa="${k}" ${capas[k] ? 'checked' : ''}></label>`;
  abrir('capas', encabezado('Ajustes') + instalacion() + `<div class="grupo">${fila('lineas', 'Constelaciones', 'Líneas que unen las estrellas')}${fila('nombres', 'Nombres', 'Estrellas, planetas y constelaciones')}${fila('lactea', 'Vía Láctea', 'Ilustración aproximada')}${fila('caminos', 'Recorrido del Sol y la Luna', 'Por dónde pasan y a qué hora')}${fila('atmosfera', 'Luz del día', 'Apágala para ver las estrellas también de día')}</div>
    <p class="suave" style="margin:12px 4px 0">Estrellas y constelaciones de Trail Sense (Kyle Corry, licencia MIT). Todo se calcula en tu equipo: tu ubicación y lo que ve la cámara no salen de aquí.</p>`);
}
$('hoja').addEventListener('change', e => { const k = e.target.dataset.capa; if (k) { capas[k] = e.target.checked; guardar(); calcular(); revisarDia(); } });

function hojaLugar() {
  abrir('lugar', encabezado('¿Desde dónde miras?', `${num(lugar.lat, 2)}, ${num(lugar.lon, 2)}`) + `<div class="fila" style="margin-bottom:10px"><button class="principal" type="button" data-gps>Usar mi ubicación</button></div><div class="grupo">${LUGARES.map((l, i) => `<button class="item" type="button" data-lugar="${i}"><span><b>${l.nombre}</b></span></button>`).join('')}</div>`);
}
function ponerLugar(l) { lugar = l; guardar(); $('lugar').textContent = l.nombre; cerrar(); calcular(); revisarDia(); }
function ubicar() {
  if (!navigator.geolocation) return aviso('Este navegador no da la ubicación. Elige un lugar de la lista.', null, 7000);
  aviso('Buscando tu ubicación…');
  navigator.geolocation.getCurrentPosition(p => { ponerLugar({ nombre: 'Mi ubicación', lat: p.coords.latitude, lon: p.coords.longitude }); aviso('Listo, este es el cielo desde donde estás.', null, 4000); },
    () => aviso('No pude obtener tu ubicación. Elige un lugar cercano de la lista.', null, 7000), { timeout: 15000, maximumAge: 6e5 });
}

// ---------- Hora ----------
const paraCampo = s => { const d = new Date(s); return new Date(s - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
function mostrarHora() { if (document.activeElement !== $('fecha')) $('fecha').value = paraCampo(t); $('reloj').textContent = hora(t); $('ahora').disabled = vivo; $('ahora').style.opacity = vivo ? .45 : 1; }
function irA(nueva, reiniciar) { vivo = false; t = nueva; if (reiniciar) { base = nueva; $('horas').value = 0; } calcular(); mostrarHora(); revisarDia(); if (hoja === 'ficha') { ficha(); centrar(elegido); } else if (reiniciar && hoja === 'noche') { const ec = Object.values(eclipses).find(e => e?.max && Math.abs(e.max - nueva) < 1000); if (ec) elegir(ec === eclipses.s ? sol : luna, true); } }
let moviendoHora = false; // el control avisa muchas veces por cuadro; se calcula una sola
function ponerHora() { if (vivo) base = Date.now(); vivo = false; t = base + $('horas').value * 6e4; calcular(); mostrarHora(); revisarDia(); }
$('horas').oninput = () => moviendoHora = true;
$('reloj').onclick = () => { const si = $('detalle').hidden; $('detalle').hidden = !si; $('reloj').setAttribute('aria-expanded', si); };
$('horas').onchange = () => { if (moviendoHora) { moviendoHora = false; ponerHora(); } if (hoja === 'ficha') ficha(); if (hoja === 'noche') hojaNoche(); };
$('fecha').onchange = e => { const v = new Date(e.target.value).getTime(); if (v > Date.UTC(1900, 0) && v < Date.UTC(2050, 0)) irA(v, true); else { e.target.blur(); mostrarHora(); aviso('Elige una fecha entre 1900 y 2049.', null, 5000); } };
$('ahora').onclick = () => { vivo = true; base = Date.now(); $('horas').value = 0; calcular(); mostrarHora(); revisarDia(); if (hoja === 'ficha') ficha(); if (hoja === 'noche') hojaNoche(); };

// ---------- Avisos ----------
let reloj, alTocar;
function aviso(txt, accion, ms) { clearTimeout(reloj); const a = $('aviso'); a.textContent = txt; if (accion) { const u = document.createElement('u'); u.textContent = ' ' + accion.texto; a.append(u); } alTocar = accion?.hacer; a.dataset.dia = accion?.dia ? 1 : ''; a.hidden = false; if (ms) reloj = setTimeout(() => { a.hidden = true; revisarDia(); }, ms); }
$('aviso').onclick = () => { $('aviso').hidden = true; alTocar?.(); };
/** De día no se ven estrellas: ofrece saltar a la noche. */
function revisarDia() {
  const a = $('aviso'), deDia = capas.atmosfera && cielo.altSol > -4;
  if (!deDia) { if (a.dataset.dia) a.hidden = true; return; }
  if (!a.hidden && !a.dataset.dia) return;
  const n = noche(t, lugar), h = n.oscuro ?? n.puesta; if (!h) { if (a.dataset.dia) a.hidden = true; return; }
  const meta = h > t ? h : noche(t + DIA / 2, lugar).oscuro ?? h;
  aviso('Hay luz de día.', { dia: true, texto: `Ver el cielo de las ${hora(meta)}`, hacer: () => irA(meta, true) });
}

// ---------- Arranque ----------
$('apuntar').innerHTML = icono('apuntar') + 'Apuntar'; $('buscar').innerHTML = icono('buscar') + 'Buscar'; $('noche').innerHTML = icono('noche') + 'Astronomía'; $('capas').innerHTML = icono('capas') + 'Ajustes';
$('camara').innerHTML = icono('camara'); $('camara').onclick = () => { if (conCamara) { usaCamara = false; guardar(); } camara(!conCamara); }; $('video').onresize = () => sucio = true;
$('rojo').innerHTML = icono('rojo'); $('lugar').textContent = lugar.nombre;
$('apuntar').onclick = () => apuntar(!apuntando);
for (const [b, f] of [['buscar', hojaBuscar], ['noche', hojaNoche], ['capas', hojaCapas], ['lugar', hojaLugar]]) $(b).onclick = () => { if (hoja === b) cerrar(); else { elegido = null; f(); } };
$('rojo').onclick = () => { const si = $('filtro').hidden; $('filtro').hidden = !si; $('rojo').setAttribute('aria-pressed', si); };
addEventListener('resize', medir); addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (vivo) { calcular(); mostrarHora(); } if (apuntando) navigator.wakeLock?.request('screen').then(b => bloqueo = b).catch(() => {}); } });
new ResizeObserver(medirPanel).observe($('panel'));
setInterval(() => { if (vivo && !document.hidden) { calcular(); mostrarHora(); revisarDia(); } }, 10000);
if (lugar.lat < 0) vista.az = 180; // en el sur, la Cruz y las Nubes de Magallanes quedan de frente
medir(); calcular(); mostrarHora(); revisarDia(); requestAnimationFrame(cuadro);
// En un teléfono parte apuntando, como la app original, si el permiso de movimiento ya está dado; pedirlo exige tocar el botón.
if (matchMedia('(pointer: coarse)').matches && window.DeviceOrientationEvent) (async () => {
  const dado = async n => (await navigator.permissions?.query({ name: n }).catch(() => null))?.state === 'granted';
  if (DeviceOrientationEvent.requestPermission && !await dado('gyroscope')) return;
  if (usaCamara && await dado('camera')) camara(true, true); else apuntar(true, true);
})();
// Se actualiza sola: al abrirla busca una versión nueva. Si llega recién abierta, se aplica al tiro; si no, pregunta para no interrumpir.
if ('serviceWorker' in navigator && isSecureContext && location.hostname !== 'localhost') {
  const habia = !!navigator.serviceWorker.controller; let tocada = false, cambio = false; addEventListener('pointerdown', () => tocada = true, { once: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habia || cambio) return; cambio = true;
    if (!tocada && performance.now() < 8000) location.reload(); else aviso('Hay una versión nueva de Cielo.', { texto: 'Actualizar', hacer: () => location.reload() });
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
