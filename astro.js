// Cálculos del cielo. Sin pantalla: se prueban en pruebas.html.
// Vectores [x, y, z]. Ecuatorial: x = punto vernal, z = polo norte. Horizontal: [este, norte, arriba].
const G = Math.PI / 180, HORA = 36e5, DIA = 864e5, RADIO_TIERRA = 6378.14, UA = 149597870.7;
const sen = g => Math.sin(g * G), cos = g => Math.cos(g * G), vuelta = g => ((g % 360) + 360) % 360;
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const largo = a => Math.hypot(...a), unidad = a => { const l = largo(a); return a.map(x => x / l); };
const mat = (m, v) => [punto(m[0], v), punto(m[1], v), punto(m[2], v)];
const separacion = (a, b) => Math.acos(Math.max(-1, Math.min(1, punto(unidad(a), unidad(b))))) / G;
const esfera = (lon, lat) => [cos(lat) * cos(lon), cos(lat) * sen(lon), sen(lat)];
const diaJ = t => t / DIA + 2440587.5;
const siglos = t => (diaJ(t) + 69 / 86400 - 2451545) / 36525; // 69 s: diferencia actual entre hora atómica y rotación
const eclAEcu = (v, e) => [v[0], v[1] * cos(e) - v[2] * sen(e), v[1] * sen(e) + v[2] * cos(e)];
const oblicuidad = T => 23.4392911 - .0130042 * T;

/** De coordenadas J2000 a las de la fecha (el eje de la Tierra se mueve 1° cada 72 años). */
function precesion(t) {
  const T = siglos(t), a = (2306.2181 * T + .30188 * T * T) / 3600, z = (2306.2181 * T + 1.09468 * T * T) / 3600, h = (2004.3109 * T - .42665 * T * T) / 3600;
  return [
    [cos(a) * cos(h) * cos(z) - sen(a) * sen(z), -sen(a) * cos(h) * cos(z) - cos(a) * sen(z), -sen(h) * cos(z)],
    [cos(a) * cos(h) * sen(z) + sen(a) * cos(z), -sen(a) * cos(h) * sen(z) + cos(a) * cos(z), -sen(h) * sen(z)],
    [cos(a) * sen(h), -sen(a) * sen(h), cos(h)]];
}
/** De ecuatorial de la fecha a horizontal en un lugar. */
function horizonte(t, { lat, lon }) {
  const s = vuelta(280.46061837 + 360.98564736629 * (diaJ(t) - 2451545) + lon);
  return [[-sen(s), cos(s), 0], [-sen(lat) * cos(s), -sen(lat) * sen(s), cos(lat)], [cos(lat) * cos(s), cos(lat) * sen(s), sen(lat)]];
}

/** Longitud (de la fecha) y distancia en km del Sol. */
function solEcl(t) {
  const T = siglos(t), M = 357.52911 + 35999.05029 * T, e = .016708634 - .000042037 * T;
  const C = (1.914602 - .004817 * T) * sen(M) + (.019993 - .000101 * T) * sen(2 * M) + .000289 * sen(3 * M);
  return { lon: vuelta(280.46646 + 36000.76983 * T + C - .00569), lat: 0, d: UA * 1.000001018 * (1 - e * e) / (1 + e * cos(M + C)) };
}

// Meeus, «Astronomical Algorithms», cap. 47, términos principales: D, M, M', F, longitud (1e-6 °), distancia (m)
const LUNA_L = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403],[0,1,-2,0,-2689,-7003],[2,0,-1,2,-2602,0],[2,-1,-2,0,2390,10056],[1,0,1,0,-2348,6322],[2,-2,0,0,2236,-9884]];
const LUNA_B = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359],[2,-1,-1,1,2463],[2,-1,0,1,2211],[2,-1,-1,-1,2065],[0,1,-1,-1,-1870],[4,0,-1,-1,1828],[0,1,0,1,-1794],[0,0,0,3,-1749],[0,1,-1,1,-1565],[1,0,0,1,-1491],[0,1,1,1,-1475],[0,1,1,-1,-1410],[0,1,0,-1,-1344],[1,0,0,-1,-1335],[0,0,3,1,1107],[4,0,0,-1,1021],[4,0,-1,1,833]];
function lunaEcl(t) {
  const T = siglos(t), E = 1 - .002516 * T - .0000074 * T * T;
  const L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T - .0036539 * T * T;
  const a1 = 119.75 + 131.849 * T, a3 = 313.45 + 481266.484 * T;
  let l = 3958 * sen(a1) + 1962 * sen(L - F) + 318 * sen(53.09 + 479264.29 * T), d = 0;
  let b = -2235 * sen(L) + 382 * sen(a3) + 175 * sen(a1 - F) + 175 * sen(a1 + F) + 127 * sen(L - N) - 115 * sen(L + N);
  for (const [i, j, k, f, sl, sd] of LUNA_L) { const x = i * D + j * M + k * N + f * F, e = E ** Math.abs(j); l += sl * e * sen(x); d += sd * e * cos(x); }
  for (const [i, j, k, f, sb] of LUNA_B) b += sb * E ** Math.abs(j) * sen(i * D + j * M + k * N + f * F);
  return { lon: vuelta(L + l / 1e6), lat: b / 1e6, d: 385000.56 + d / 1000 };
}

// Elementos orbitales de JPL (Standish), válidos 1800-2050: a, e, i, L, perihelio, nodo y su cambio por siglo
const ORBITAS = {
  tierra: [[1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0],[.00000562,-.00004392,-.01294668,35999.37244981,.32327364,0]],
  mercurio: [[.38709927,.20563593,7.00497902,252.2503235,77.45779628,48.33076593],[.00000037,.00001906,-.00594749,149472.67411175,.16047689,-.12534081]],
  venus: [[.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255],[.0000039,-.00004107,-.0007889,58517.81538729,.00268329,-.27769418]],
  marte: [[1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891],[.00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343]],
  jupiter: [[5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909],[-.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106]],
  saturno: [[9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448],[-.0012506,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794]],
  urano: [[19.18916464,.04725744,.77263783,313.23810451,170.9542763,74.01692503],[-.00196176,-.00004397,-.00242939,428.48202785,.40805281,.04240589]],
  neptuno: [[30.06992276,.00859048,1.77004347,-55.12002969,44.96476227,131.78422574],[.00026291,.00005105,.00035372,218.45945325,-.32241464,-.00508664]],
};
function orbita(id, T) {
  const [a, e, i, L, p, n] = ORBITAS[id][0].map((x, k) => x + ORBITAS[id][1][k] * T), M = (L - p) * G;
  let E = M; for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), w = p - n;
  const X = x * cos(w) - y * sen(w), Y = x * sen(w) + y * cos(w);
  return [X * cos(n) - Y * sen(n) * cos(i), X * sen(n) + Y * cos(n) * cos(i), Y * sen(i)];
}
const MAG = {
  mercurio: i => -.42 + .038 * i - .000273 * i * i + 2e-6 * i ** 3, venus: i => -4.4 + .0009 * i + .000239 * i * i - 6.5e-7 * i ** 3,
  marte: i => -1.52 + .016 * i, jupiter: i => -9.4 + .005 * i, saturno: () => -8.88, urano: () => -7.19, neptuno: () => -6.87,
};
function planeta(id, t) {
  const T = siglos(t), tierra = orbita('tierra', T);
  let p, g, d = 0;
  for (let k = 0; k < 2; k++) { p = orbita(id, T - d * .0057755 / 36525); g = p.map((x, j) => x - tierra[j]); d = largo(g); } // la luz tarda en llegar
  const r = largo(p), i = separacion(p, g);
  return { v: mat(precesion(t), unidad(eclAEcu(g, 23.4392911))), d: d * UA, mag: MAG[id](i) + 5 * Math.log10(r * d), ilum: (1 + cos(i)) / 2 };
}

/** Dirección ecuatorial de la fecha (unitaria) y distancia en km si importa. */
function ecuatorial(o, t) {
  if (o.id === 'sol' || o.id === 'luna') { const p = o.id === 'sol' ? solEcl(t) : lunaEcl(t); return { v: eclAEcu(esfera(p.lon, p.lat), oblicuidad(siglos(t))), d: p.d }; }
  if (o.id) return planeta(o.id, t);
  return { v: mat(precesion(t), esfera(o.ra, o.dec)) };
}
/** Dirección [este, norte, arriba] vista desde el lugar (con paralaje). */
function direccion(o, t, lugar) {
  const { v, d } = ecuatorial(o, t), h = mat(horizonte(t, lugar), v);
  return d ? unidad([h[0], h[1], h[2] - RADIO_TIERRA / d]) : h;
}
const alturaDe = v => Math.asin(Math.max(-1, Math.min(1, v[2]))) / G, azimutDe = v => vuelta(Math.atan2(v[0], v[1]) / G);
const altura = (o, t, lugar) => alturaDe(direccion(o, t, lugar));

const SOL = { id: 'sol' }, LUNA = { id: 'luna' };
/** Altura a la que el borde toca el horizonte, contando la refracción del aire. */
const umbral = o => o.id === 'sol' || o.id === 'luna' ? -.833 : -.567;

/** Momentos en que f cambia de signo entre a y b. */
function cruces(f, a, b, paso = HORA / 4) {
  const r = []; let t0 = a, y0 = f(a);
  while (t0 < b) {
    const t1 = Math.min(b, t0 + paso), y1 = f(t1);
    if (y0 < 0 !== y1 < 0) { let p = t0, q = t1; while (q - p > 5000) { const m = (p + q) / 2; f(m) < 0 === y0 < 0 ? p = m : q = m; } r.push({ t: q, sube: y1 >= 0 }); }
    t0 = t1; y0 = y1;
  }
  return r;
}
function maximo(f, a, b, paso = HORA / 4) {
  let m = a, y = -Infinity;
  for (let t = a; t <= b; t += paso) { const v = f(t); if (v > y) { y = v; m = t; } }
  for (let p = paso / 2; p > 5000; p /= 2) for (const t of [m - p, m + p]) { const v = f(t); if (t >= a && t <= b && v > y) { y = v; m = t; } }
  return { t: m, y };
}
/** Próxima salida, puesta y punto más alto en 24 h. */
function paso(o, t, lugar) {
  const c = cruces(x => altura(o, x, lugar) - umbral(o), t, t + DIA);
  return { sale: c.find(x => x.sube)?.t, sePone: c.find(x => !x.sube)?.t, alto: maximo(x => altura(o, x, lugar), t, t + DIA) };
}
/** La noche en curso o la próxima: puesta, fin y vuelta del crepúsculo, salida. */
function noche(t, lugar) {
  const s = h => x => altura(SOL, x, lugar) - h;
  const medio = maximo(s(0), t - DIA / 2, t + DIA / 2, HORA / 2).t; // mediodía solar más cercano
  const a = s(-.833)(t) < 0 && t < medio ? medio - DIA : medio;
  const c = (h) => { const x = cruces(s(h), a, a + DIA); return [x.find(y => !y.sube)?.t, x.find(y => y.sube)?.t]; };
  const [puesta, salida] = c(-.833), [oscuro, alba] = c(-18);
  return { inicio: a, puesta, salida, oscuro, alba };
}

function fase(t) {
  const s = solEcl(t), l = lunaEcl(t), e = vuelta(l.lon - s.lon);
  const nombre = ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'];
  // Las cuatro fases exactas duran cerca de un día; el resto del tiempo es la intermedia.
  const c = Math.round(e / 90), n = Math.abs(e - c * 90) < 7 ? (c % 4) * 2 : Math.floor(e / 90) * 2 + 1;
  return { e, nombre: nombre[n], ilum: (1 - cos(e) * cos(l.lat)) / 2, creciente: e < 180 };
}
/** Próximo momento en que la elongación Luna-Sol vale g (0 nueva, 180 llena). */
function proximaFase(g, t) {
  const f = x => vuelta(fase(x).e - g + 180) - 180;
  for (let a = t; ; a += DIA) if (f(a) < 0 && f(a + DIA) >= 0 && f(a + DIA) < 90) return cruces(f, a, a + DIA, DIA)[0].t;
}

/** Cuánto del Sol queda tapado (fracción del disco), con radios y separación en grados. */
function tapado(rs, rl, d) {
  if (d >= rs + rl) return 0;
  if (d <= Math.abs(rs - rl)) return Math.min(1, (rl / rs) ** 2);
  const a = Math.acos((d * d + rs * rs - rl * rl) / (2 * d * rs)), b = Math.acos((d * d + rl * rl - rs * rs) / (2 * d * rl));
  return (rs * rs * (a - Math.sin(2 * a) / 2) + rl * rl * (b - Math.sin(2 * b) / 2)) / (Math.PI * rs * rs);
}
function eclipseSolarEn(t, lugar) {
  const s = ecuatorial(SOL, t), l = ecuatorial(LUNA, t), h = horizonte(t, lugar);
  const vl = mat(h, l.v).map(x => x * l.d); vl[2] -= RADIO_TIERRA;
  const vs = mat(h, s.v), rs = Math.asin(696000 / s.d) / G, rl = Math.asin(1737.4 / largo(vl)) / G, sep = separacion(vs, vl);
  return { dentro: rs + rl - sep, tapado: tapado(rs, rl, sep), alt: alturaDe(vs) };
}
/** Positivo mientras la sombra de la Tierra toca la Luna; magnitud = parte del diámetro en sombra. */
function eclipseLunarEn(t) {
  const s = solEcl(t), l = lunaEcl(t), sep = separacion(esfera(s.lon + 180, 0), esfera(l.lon, l.lat));
  const rl = Math.asin(1737.4 / l.d) / G, sombra = 1.01 * Math.asin(RADIO_TIERRA / l.d) / G + Math.asin(RADIO_TIERRA / s.d) / G - Math.asin(696000 / s.d) / G;
  return { dentro: sombra + rl - sep, magnitud: (sombra + rl - sep) / (2 * rl) };
}
/** Primer eclipse de cada tipo que se ve desde el lugar. */
function eclipseSolar(t, lugar, dias = 1500) {
  for (let n = proximaFase(0, t - DIA); n < t + dias * DIA; n = proximaFase(0, n + 25 * DIA)) {
    const f = x => { const e = eclipseSolarEn(x, lugar); return Math.min(e.dentro, e.alt + .833); };
    const m = maximo(f, n - 5 * HORA, n + 5 * HORA, HORA / 12);
    if (m.y <= 0) continue;
    const c = cruces(f, n - 6 * HORA, n + 6 * HORA, HORA / 12), x = maximo(k => f(k) > 0 ? eclipseSolarEn(k, lugar).tapado : -1, c[0].t, c.at(-1).t, HORA / 12);
    if (c.at(-1).t > t) return { inicio: c[0].t, max: x.t, fin: c.at(-1).t, tapado: x.y };
  }
}
function eclipseLunar(t, lugar, dias = 1500) {
  for (let n = proximaFase(180, t - DIA); n < t + dias * DIA; n = proximaFase(180, n + 25 * DIA)) {
    const c = cruces(x => eclipseLunarEn(x).dentro, n - 4 * HORA, n + 4 * HORA, HORA / 12);
    if (c.length < 2 || c[1].t < t) continue;
    const m = maximo(x => eclipseLunarEn(x).dentro, c[0].t, c[1].t, HORA / 12).t;
    if ([c[0].t, m, c[1].t].some(x => altura(LUNA, x, lugar) > 0)) return { inicio: c[0].t, max: m, fin: c[1].t, magnitud: eclipseLunarEn(m).magnitud, alt: altura(LUNA, m, lugar) };
  }
}

// Longitud solar del máximo, meteoros por hora y días activos: Trail Sense (sol, MIT). Radiantes: IMO.
const LLUVIAS = [
  ['Cuadrántidas', 283.3, 80, 20, 230, 49], ['Líridas', 32.4, 18, 10, 271, 34], ['Eta Acuáridas', 46.2, 50, 40, 338, -1],
  ['Delta Acuáridas', 127.6, 25, 25, 340, -16], ['Perseidas', 140, 100, 35, 48, 58], ['Oriónidas', 207.5, 20, 40, 95, 16],
  ['Leónidas', 236, 15, 30, 152, 22], ['Gemínidas', 262, 150, 20, 112, 33], ['Úrsidas', 270.5, 10, 10, 217, 76],
].map(([nombre, lon, zhr, dias, ra, dec]) => ({ tipo: 'lluvia', nombre, lon, zhr, dias, ra, dec }));
/** Próximo máximo de una lluvia (o el que pasó hace menos de un día). */
function pico(ll, t) {
  const f = x => vuelta(solEcl(x).lon - 1.3969713 * siglos(x) - ll.lon + 180) - 180; // longitud referida a J2000
  const a = t - DIA, aprox = a + vuelta(-f(a)) / .98565 * DIA;
  return cruces(f, aprox - 5 * DIA, aprox + 5 * DIA, DIA)[0].t;
}
/** Meteoros por hora esperables desde aquí con cielo muy oscuro, en la mejor hora de la noche del máximo. */
function meteoros(ll, t, lugar) {
  const n = noche(t, lugar), m = maximo(x => altura(ll, x, lugar), n.oscuro ?? n.puesta ?? n.inicio, n.alba ?? n.salida ?? n.inicio + DIA);
  return { hora: m.t, cantidad: Math.max(0, Math.round(ll.zhr * sen(m.y))) };
}
