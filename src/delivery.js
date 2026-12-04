/* ============ Delivery Gamer BA: endless runner de reparto por Buenos Aires (Arcade, disponible desde el inicio).
   Tres carriles en falsa perspectiva sobre un canvas 2D. Deslizar: izquierda/derecha cambia de carril, arriba salta, abajo se agacha.
   Zonas: barrio, Av. Corrientes, Línea B y noche. Colectivos 80, 87, 108, 71 y 113. Pedidos con tiempo, repuestos, potenciadores y bonus de subte.
   GS.Delivery.open() · close() · debug() ============ */
GS.Delivery = (() => {
  /* Colectivos: datos por línea. Los colores y carteles son PROVISORIOS, para reemplazar con fotos de referencia de cada línea. */
  const BUS_LINES = [      /* c1 carrocería, c2 zócalo, c3 filete, rb/rf panel trasero y su número, sf número del costado. Tomados de las fotos de referencia. */
    { n: '80', pb: '#d4222a', c1: '#f2f2f2', c2: '#d4222a', c3: '#f2c230', rb: '#17171c', rf: '#ffffff', sf: '#d4222a', dest: '' },
    { n: '87', pb: '#1e5a33', tc: '#e9e2b4', c1: '#e4dca0', c2: '#1e5a33', c3: '#d8402a', rb: '#e4dca0', rf: '#1e5a33', sf: '#1e5a33', dest: '' },
    { n: '108', pb: '#2e90d8', c1: '#f4f4f4', c2: '#2e90d8', c3: '#d0202a', rb: '#f4f4f4', rf: '#17171c', sf: '#d0202a', dest: '' },
    { n: '71', pb: '#f4f4f4', c1: '#f4f4f4', c2: '#f4f4f4', c3: '#1f4fa0', rb: '#2a6cc0', rf: '#ffffff', sf: '#1f4fa0', dest: '' },
    { n: '113', pb: '#c8ccd4', c1: '#2a55c8', c2: '#1c3a94', c3: '#d8b060', rb: '#2a55c8', rf: '#e6c880', sf: '#e6c880', dest: '' }
  ];
  const TX = GS.DELIVERY_TXT, fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m)), nf = n => Math.floor(n).toLocaleString('es-AR');
  const STATIONS = TX.estaciones;
  const PARTS = [
    { id: 'cable', v: 1, w: 30 }, { id: 'pendrive', v: 2, w: 24 }, { id: 'mouse', v: 4, w: 9 }, { id: 'disco', v: 5, w: 12 }, { id: 'joystick', ic: 'joyxbox', v: 5, w: 6 },
    { id: 'teclado', v: 6, w: 6 }, { id: 'auris', v: 6, w: 5 }, { id: 'ram', v: 8, w: 5 }, { id: 'gpu', v: 20, w: 3 }
  ];
  PARTS.forEach(p => { p.name = TX.repuestos[p.id]; });
  /* los potenciadores son productos: la placa de video acelera, el joystick duplica los puntos, el parlante atrae las monedas (tiene imán) y el casco salva de un choque */
  const POWERS = { iman: { ic: '🧲', col: '#ff5a6e', t: 8 }, turbo: { ic: '⚡', col: '#f5c518', t: 5 }, x2: { ic: '×2', col: '#37e0ff', t: 10 }, escudo: { ic: '🛡️', col: '#5dff9b', t: 0 } };

  const CLIENTS = TX.pedido.clientes.map(c => ({ t: c[0], s: c[1], k: c[2] })), SHOPS = TX.carteles.barrio, TEATROS = TX.carteles.corrientes;
  /* Zonas: cielo (arriba, abajo), niebla, calle, vereda, tonos de edificios y cuánto es de noche */
  /* vestidor: se compra con monedas; cambia solo los colores (el logo de la mochila no se toca) */
  const SKINS = {
    moto: [{ id: 'k_scooter', p: 0 }, { id: 'k_vespa', p: 400 }, { id: 'k_motoneta', p: 500 }, { id: 'k_toon', p: 700 }, { id: 'k_calle', p: 900 }, { id: 'k_cruiser', p: 1100 }, { id: 'k_chopper', p: 1300 }, { id: 'k_sport', p: 1600 }, { id: 'moto_trineo', p: 0 }],
    casco: [{ id: 'c0', p: 0 }, { id: 'cab_Casual_2', p: 150 }, { id: 'cab_Casual_Hoodie', p: 150 }, { id: 'cab_Suit', p: 200 }, { id: 'cab_Farmer', p: 300 }, { id: 'cab_Worker', p: 350 }, { id: 'cab_Punk', p: 450 }, { id: 'cab_Swat', p: 600 }, { id: 'cab_Spacesuit', p: 900 }, { id: 'cab_F_Casual', p: 150 }, { id: 'cab_F_Suit', p: 200 }, { id: 'cab_F_Punk', p: 450 }],
    arriba: [{ id: 'a0', p: 0 }, { id: 'tor_Casual_2', p: 250 }, { id: 'tor_Casual_Hoodie', p: 300 }, { id: 'tor_Farmer', p: 350 }, { id: 'tor_Worker', p: 400 }, { id: 'tor_Punk', p: 500 }, { id: 'tor_Suit', p: 700 }, { id: 'tor_Swat', p: 800 }, { id: 'tor_Spacesuit', p: 1000 }, { id: 'tor_F_Casual', p: 250 }, { id: 'tor_F_Punk', p: 500 }, { id: 'tor_F_Suit', p: 700 }],
    pant: [{ id: 'p0', p: 0 }, { id: 'pie_Casual_Hoodie', p: 200 }, { id: 'pie_Farmer', p: 250 }, { id: 'pie_Worker', p: 300 }, { id: 'pie_Punk', p: 350 }, { id: 'pie_Suit', p: 450 }, { id: 'pie_Swat', p: 500 }, { id: 'pie_Spacesuit', p: 700 }, { id: 'pie_F_Casual', p: 200 }, { id: 'pie_F_Punk', p: 350 }, { id: 'pie_F_Suit', p: 450 }] };
  /* lo que se vendía antes del cambio de personaje y de motos: a quien lo había comprado se le devuelven las monedas */
  const VIEJOS = { arriba_remera: 250, arriba_hoodie: 400, arriba_bomber: 500, arriba_puffer: 600, arriba_cuero: 800, arriba_racing: 1000, pant_short: 200, pant_jogger: 300, pant_cargo: 350, pant_racing: 600, moto_enduro: 600, moto_chopper: 900, moto_deportiva: 1200, moto_neon: 1800, casco_retro: 400, casco_cross: 500, casco_integral: 700, casco_cresta: 800, casco_gamer: 1000, casco_robot: 1400, casco_navidad: 300 };
  function migrar() { const st = store(), own = st.own || []; let back = 0; own.forEach(id => { if (VIEJOS[id]) back += VIEJOS[id]; }); if (!back && !(st.skin && (VIEJOS[st.skin.moto] || VIEJOS[st.skin.casco] || st.skin.moto === 'm0'))) return 0; st.own = own.filter(id => !VIEJOS[id]); st.coins = (st.coins || 0) + back; st.skin = st.skin || {}; ['moto', 'arriba', 'pant', 'casco'].forEach(k => { if (VIEJOS[st.skin[k]] || st.skin[k] === 'm0') delete st.skin[k]; }); GS.Store.set('dlv', st); return back; }
  const COLS = [{ id: 'k0', sw: '#f1efe9', c: {} }, { id: 'k1', sw: '#23232b', c: { moto_blanco: '#2a2a33' } }, { id: 'k2', sw: '#6fb7ea', c: { moto_blanco: '#6fb7ea' } }, { id: 'k3', sw: '#27a35a', c: { moto_blanco: '#27a35a' } }, { id: 'k4', sw: '#f07020', c: { moto_blanco: '#f07020', moto_rojo: '#23232b' } }, { id: 'k5', sw: '#e0b030', c: { moto_blanco: '#e0b030', moto_rojo: '#141418' } }, { id: 'k6', sw: '#8a3fc0', c: { moto_blanco: '#8a3fc0', moto_rojo: '#f5c518' } }, { id: 'k7', sw: '#ff5aa8', c: { moto_blanco: '#ff5aa8', moto_rojo: '#f4f4f2' } }, { id: 'mx', code: 1, sw: '#e10600', c: { moto_blanco: '#e10600', moto_rojo: '#141418' } }];
  const colOf = sk => COLS.find(c => c.id === sk.col) || COLS[0];
  const TABS = ['casco', 'arriba', 'pant', 'moto'], TAB_IC = { casco: '🪖', arriba: '🧥', pant: '👖', moto: '🛵', codigo: '🎁' }, hasModel = id => id.length < 3 || (/^(k_|cab_|tor_|pie_)/.test(id) || id === 'moto_trineo' ? !!(GS.MODELS && GS.MODELS.krider) : id.indexOf('moto_') === 0 ? !!(GS.MODELS && GS.MODELS.motos && GS.MOTOS_OK !== false) : id === 'casco_navidad' ? !!(GS.THUMBS && GS.THUMBS.casco_navidad) : !!(GS.MODELS && GS.MODELS.vestuario));
  /* códigos que se reparten en el local: dan monedas o la moto exclusiva. Acá solo va una huella de cada uno, no el código */
  const CODES = {"8f5496ed":"a","b04c7e7a":"a","e6266992":"a","858b8475":"a","cd10996d":"a","2d9d53ca":"a","94870761":"a","c360b863":"a","101cda18":"a","9d12964a":"a","50e790df":"a","ded802db":"a","9601351d":"a","2a2999e9":"a","ad08e225":"a","bd8514f3":"a","ace971d2":"a","8958eb70":"a","6275e951":"a","f6c181":"a","4aa5c00":"a","9165210":"a","eadf15a6":"a","5593580d":"a","292b9bea":"a","fac62b3f":"a","d88bf2ef":"a","86b8f60a":"a","a77d54c1":"a","7ffae294":"a","a5c3f03b":"a","23d1e579":"a","c94a8ecc":"a","45585179":"a","2a006f51":"a","6356eae9":"a","c9acf7e2":"a","cafc8b2f":"a","3c94ba47":"a","e78fe4f6":"a","6c0bb4d8":"b","baa0e569":"b","e9f21e19":"b","a0f466b2":"b","ca6e8c8":"b","f9c8d8cd":"b","f941bd00":"b","c4e31c0d":"b","158e58ca":"b","adefeab9":"b","efbdb28":"b","d96d420a":"b","8be4a43c":"b","e119bb58":"b","d532bf12":"b","560070be":"x","dbd8e181":"x","800eb086":"x","909b4e58":"x","c53bc1a2":"x"}, CODE_PRIZE = { a: 200, b: 500 };
  const h32 = t => { let h = 0x811c9dc5; t = 'gsba|' + t; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
  function redeem(raw) { const X = TX.tienda, c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^GS/, ''), code = 'GS-' + c.slice(0, 4) + '-' + c.slice(4, 8), k = CODES[h32(code)], st = store(); st.codes = st.codes || [];
    if (!k || c.length !== 8) { GS.Audio.play('error'); return X.codigoMal; } if (st.codes.indexOf(h32(code)) >= 0) { GS.Audio.play('error'); return X.codigoUsado; }
    st.codes.push(h32(code)); let m; if (k === 'x') { st.own = st.own || []; if (st.own.indexOf('mx') < 0) st.own.push('mx'); st.skin = st.skin || {}; st.skin.col = 'mx'; m = X.codigoSkin; } else { st.coins = (st.coins || 0) + CODE_PRIZE[k]; m = fill(X.codigoOk, { n: '<i class="gsc">GS</i> <b>' + CODE_PRIZE[k] + '</b>' }); }
    GS.Store.set('dlv', st); applySkin(); GS.Audio.play('fanfare'); if (GS.track) GS.track('delivery_codigo', { premio: k }); return m; }
  const MIS = { monedas: [150, 300, 600], metros: [1500, 3000, 6000], entregas: [3, 6, 10], techo: [100, 250, 500], casi: [5, 10, 20], poder: [4, 8, 12], salto: [15, 30, 60], unaMonedas: [60, 100, 150], unaMetros: [600, 1000, 1500] }, MIS_R = [40, 80, 150];
  const TOPS = { car: 1.0, taxi: 1.0, van: 1.5, camionr: 2.1, tren: 2.0 }, OVER = { cajon: 0.5, bici: 1.5, paloma: 1.62, viga: 1.75, cono: 0.5, pozo: 0.5, valla: 0.5, perro: 0.5, perrox: 0.5 }, topM = k => k === 'car' || k === 'taxi' ? 0.4 : 0.25;
  const CAR_TOP = 1.0, INTRO = 3.2, SIDE = 2.12, LX = l => l < 0 ? -SIDE : l > 2 ? SIDE : LANES[l];      /* la vereda (o el andén) hace de cuarto carril cuando hay una boca de subte */
  const store = () => GS.Store.get('dlv') || {};
  function ensureMis(st) { st.mis = (st.mis || []).filter(m => !m.done && MIS[m.id]); st.misLv = st.misLv || {}; let guard = 0; while (st.mis.length < 3 && guard++ < 30) { const id = pick(Object.keys(MIS)); if (st.mis.some(m => m.id === id)) continue; const lv = st.misLv[id] || 0, l2 = Math.min(lv, 2); st.misLv[id] = lv + 1; st.mis.push({ id, g: Math.round(MIS[id][l2] * (1 + Math.max(0, lv - 2) * 0.5)), r: MIS_R[l2], p: 0 }); } return st; }
  function mis(id, n, set) { if (!S || !S.mis) return; S.mis.forEach(m => { if (m.id !== id || m.done) return; m.p = set ? Math.max(m.p, n) : m.p + n; if (m.p >= m.g) { m.p = m.g; m.done = true; S.coins += m.r; S.banner = { t: 2.6, s: '⭐ ' + fill(TX.mision.hecha, { n: m.r }) }; GS.Audio.play('mision'); } }); }
  const misHtml = list => '<div class="dlv-mis"><em>' + TX.mision.titulo + '</em>' + list.map(m => '<div class="' + (m.done ? 'ok' : '') + '"><i style="width:' + Math.round(100 * m.p / m.g) + '%"></i><span>' + (m.done ? '✔ ' : '') + fill(TX.mision[m.id], { n: nf(m.g) }) + '</span><b>' + (m.done ? '+' + m.r : nf(Math.floor(m.p)) + '/' + nf(m.g)) + '</b></div>').join('') + '</div>';
  const skinOf = (k, sk) => SKINS[k].find(x => x.id === sk[k] && hasModel(x.id)) || SKINS[k][0];
  function applySkin(over) {      /* over = lo que se está probando en el vestidor, todavía sin comprar */
    if (!R3 || !R3.setSkin) return; const sk = Object.assign({}, store().skin || {}, over || {}); if (/^m[1-5x]$/.test(sk.moto || '')) { sk.col = sk.col || (sk.moto === 'mx' ? 'mx' : 'k' + sk.moto[1]); sk.moto = 'm0'; }      /* los colores viejos pasan a ser color de la moto */
    if (R3.setMoto) R3.setMoto(skinOf('moto', sk).id); R3.setSkin([{ scope: null, c: colOf(sk).c }]);
    if (R3.kr && R3.kr()) { R3.setTint(sk.col && sk.col !== 'k0' ? colOf(sk).sw : null); R3.wear({ casco: skinOf('casco', sk).id, arriba: skinOf('arriba', sk).id, pant: skinOf('pant', sk).id }); return; }
    if (R3.wear) R3.wear({ casco: skinOf('casco', sk).p ? skinOf('casco', sk).id : null, arriba: skinOf('arriba', sk).p ? skinOf('arriba', sk).id : null, pant: skinOf('pant', sk).p ? skinOf('pant', sk).id : null }); }
  const ZONES = [
    { id: 'barrio', name: TX.zona.barrio, sky: ['#ffb36b', '#ffe2b0'], fog: [255, 214, 170], road: [70, 70, 80], walk: [196, 182, 160], bld: [[214, 170, 130], [190, 150, 120], [226, 196, 160], [170, 140, 130]], night: 0 },
    { id: 'corrientes', name: TX.zona.corrientes, sky: ['#ff8a5c', '#ffd08a'], fog: [255, 190, 140], road: [62, 62, 74], walk: [186, 172, 152], bld: [[200, 160, 150], [176, 150, 160], [214, 186, 150], [150, 130, 140]], night: 0.15 },
    { id: 'subte', name: TX.zona.subte, sky: ['#c86a8a', '#ffb48a'], fog: [240, 170, 150], road: [58, 58, 70], walk: [176, 166, 156], bld: [[180, 150, 150], [160, 140, 160], [196, 170, 150], [140, 124, 140]], night: 0.35 },
    { id: 'noche', name: TX.zona.noche, sky: ['#141a3a', '#3a2a5a'], fog: [40, 34, 80], road: [34, 34, 48], walk: [80, 76, 96], bld: [[60, 56, 90], [50, 50, 80], [72, 60, 96], [44, 42, 70]], night: 1 }
  ];
  const ZLEN = 420, F = 7, FAR = 95, NEAR = -2.6, BUS_TOP = 2.3, BUS_LEN = 5.9, RAMP_LEN = 4.2, LANES = [-1, 0, 1];
  const el = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const rgb = (c, a) => 'rgb' + (a == null ? '(' : 'a(') + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + (a == null ? ')' : ',' + a + ')'), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  let R3 = null, fpsA = 60, lowQ = 0, root, cv, g, w = 0, h = 0, dpr = 1, cx = 0, y0 = 0, yb = 0, LW = 0, raf = 0, last = 0, S = null, IMG = {}, touch = null, bound = false, prevMood = null, forceTut = false;

  /* ---------- proyección: x en carriles, altura yh y distancia z hacia adelante ---------- */
  const P = (x, yh, z) => { const s = F / (Math.max(z, NEAR) + F); return [cx + x * LW * s, y0 + (yb - y0) * s - yh * LW * s, s]; };
  const fogT = s => clamp(1 - s * 3.2, 0, 0.82);
  function quad(a, b, c, d, col) { g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); }
  /* texto apoyado sobre un plano: tl, tr y bl son las esquinas en pantalla del rectángulo donde va */
  function textOn(t, tl, tr, bl, col, wt) {
    const tw = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]), th = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]); if (tw < 14 || th < 5) return;
    g.save(); g.font = (wt || 800) + ' 100px system-ui, sans-serif'; const m = g.measureText(t).width, W0 = Math.max(m + 16, 100 * tw / th * 0.9), H0 = 100;
    g.transform((tr[0] - tl[0]) / W0, (tr[1] - tl[1]) / W0, (bl[0] - tl[0]) / H0, (bl[1] - tl[1]) / H0, tl[0], tl[1]); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W0 / 2, H0 / 2 + 6); g.restore();
  }
  function txt(t, x, y, s, c, al, wt) { g.font = (wt || 800) + ' ' + s + 'px system-ui, sans-serif'; g.fillStyle = c || '#fff'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  function rr(x, y, ww, hh, c, r) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, ww, hh, r == null ? 6 : r); g.fill(); }

  /* ---------- partida ---------- */
  function newGame() { letInit();
    const st = ensureMis(store()); st.mis.forEach(m => { if (m.id.indexOf('una') === 0) m.p = 0; }); GS.Store.set('dlv', st);
    S = { mode: 'ready', t: 0, dist: 0, sp: 9.5, lane: 1, px: 0, y: 0, vy: 0, slide: 0, lean: 0, obs: [], items: [], scen: [], fx: [], pops: [], nextRow: 6, nextScen: 0, nextPow: rnd(14, 20), rowN: 0,
      gnd: 0, onG: true, score: 0, coins: 0, combo: 0, comboT: 0, dodged: 0, buses: 0, deliveries: 0, pow: { iman: 0, turbo: 0, x2: 0, escudo: 0 }, inv: 0, shake: 0, zone: 0, zoneT: 0, banner: { t: 2.6, s: ZONES[0].name },
      order: null, orderWait: 2.5, gate: 0, sub: null, subDone: -1, best: st.best || 0, auto: false, crashT: 0, flash: 0, stumble: 0, swT: 9, from: 1, casi: 0, revived: false, scN: 0, mis: JSON.parse(JSON.stringify(st.mis)), bk: { coins: 0, dist: 0, deliv: 0, buses: 0, runs: 0 }, snd: 0, nextPiq: 420, rain: false, rainK: 0, nextLet: 5, letras: st.letras || 0, streak: 0, nextBoca: 230, tr: null, fade: 0, dip: 0, slow: 1, tut: st.tut && !forceTut ? null : { i: 0, t: 0, n: 0, put: false, ok: false } }; forceTut = false; if (S.tut) { S.obs = []; S.items = []; S.nextRow = 1e9; S.orderWait = 1e9; }
    for (let z = 4; z < FAR; z += 5.5) addScen(z);
    S.scen = S.scen.filter(o => !(o.sd === -1 && o.z < 3 && o.k !== 'cruce')); S.scen.push({ k: 'gslocal', sd: -1, z: -6.6, off: 3.66, dep: 14 });      /* la largada es en la puerta del local */
    for (let z = 30; z < FAR - 12; z += 15) spawnRow(z);      /* la calle ya arranca con tránsito: el primer obstáculo llega a los pocos segundos */
  }
  ZONES.length = 2;      /* tramos: cada uno cambia lo que hay en la vereda y lo que aparece en la calle */
  ZONES.push({ id: 'feria', name: TX.zona.feria, bld: [[226, 196, 160], [214, 170, 130], [200, 180, 150], [190, 150, 120]] }, { id: 'plaza', name: TX.zona.plaza, bld: [[214, 186, 150], [200, 160, 150], [226, 196, 160], [176, 150, 160]] }, { id: 'obra', name: TX.zona.obra, bld: [[176, 170, 168], [190, 180, 170], [160, 156, 160], [204, 190, 176]] });
  const PIQ = o => o.k === 'piquete' && o.z > -3 && o.z < 46;
  const zoneAt = d => ZONES[Math.floor(d / ZLEN) % ZONES.length], zoneIx = d => Math.floor(d / ZLEN) % ZONES.length;
  const DAY = 1800, TOD0 = 0.1, TOD = [
    { t: 0, sky: ['#3d9df5', '#bfe6ff'], fog: [196, 226, 250], road: [78, 78, 88], walk: [208, 198, 180], n: 0, w: 0 },
    { t: 0.32, sky: ['#3d9df5', '#bfe6ff'], fog: [196, 226, 250], road: [78, 78, 88], walk: [208, 198, 180], n: 0, w: 0 },
    { t: 0.46, sky: ['#ffb36b', '#ffe2b0'], fog: [255, 214, 170], road: [70, 70, 80], walk: [196, 182, 160], n: 0.06, w: 1 },
    { t: 0.58, sky: ['#ff8a5c', '#ffd08a'], fog: [255, 190, 140], road: [64, 64, 76], walk: [188, 174, 154], n: 0.2, w: 1 },
    { t: 0.7, sky: ['#18204a', '#4a3c7c'], fog: [62, 60, 118], road: [50, 50, 68], walk: [112, 108, 134], n: 0.85, w: 0.2 },
    { t: 0.9, sky: ['#18204a', '#4a3c7c'], fog: [62, 60, 118], road: [50, 50, 68], walk: [112, 108, 134], n: 0.85, w: 0.2 },
    { t: 1, sky: ['#3d9df5', '#bfe6ff'], fog: [196, 226, 250], road: [78, 78, 88], walk: [208, 198, 180], n: 0, w: 0 }];
  const todAt = d => (d / DAY + TOD0) % 1;
  function pal() {      /* paleta según la hora: va cambiando sola a medida que avanzás */
    if (S.sub) return { sky: ['#0b0b12', '#1a1016'], fog: [30, 24, 36], road: [56, 54, 62], walk: [70, 66, 76], night: 1, warm: 0 };
    const x = todAt(S.dist); let i = 0; while (i < TOD.length - 2 && x >= TOD[i + 1].t) i++; const a = TOD[i], b = TOD[i + 1], t = clamp((x - a.t) / (b.t - a.t), 0, 1);
    const r0 = { sky: [rgb(mix(hex(a.sky[0]), hex(b.sky[0]), t)), rgb(mix(hex(a.sky[1]), hex(b.sky[1]), t))], fog: mix(a.fog, b.fog, t), road: mix(a.road, b.road, t), walk: mix(a.walk, b.walk, t), night: lerp(a.n, b.n, t), warm: lerp(a.w, b.w, t) };
    if (S.rainK > 0.01) { const k = S.rainK * 0.55, gr = [128, 138, 156]; r0.sky = r0.sky.map(c => rgb(mix(hex(c), gr, k))); r0.fog = mix(r0.fog, gr, k); r0.road = mix(r0.road, [52, 54, 64], k); r0.walk = mix(r0.walk, [130, 128, 130], k); r0.warm *= 1 - k; }      /* lluvia: todo se agrisa */
    return r0;
  }
  function addScen(z) {
    const zn = zoneAt(S.dist + z), zi = zoneIx(S.dist + z);
    if (++S.scN % 9 === 0) {      /* una esquina: calle que cruza, senda peatonal, semáforos y gente esperando */
      S.scen.push({ k: 'cruce', sd: 1, z: z + 3.2, dep: 3 }); [-1, 1].forEach(sd => { if (Math.random() < 0.7) S.scen.push({ k: 'gente', sd, z: z + 0.6, off: 1.8, ci: Math.floor(Math.random() * 6), v: 0, ph: rnd(0, 6) }); }); return; }
    [-1, 1].forEach(sd => { const clear = S.noSide && S.noSide.sd === sd && S.dist + z < S.noSide.d + 4;
      const dep = rnd(4.4, 6.4), hh = zn.id === 'corrientes' ? rnd(3.6, 6.5) : zn.id === 'barrio' ? rnd(2, 4.2) : rnd(3, 5.6);
      const sign = Math.random() < (zn.id === 'corrientes' ? 0.8 : 0.5) ? pick(zn.id === 'corrientes' ? TEATROS : SHOPS) : '';
      S.scen.push({ k: 'b', sd, z, dep, h: hh, col: pick(zn.bld), sign, neon: zn.id === 'corrientes' || zn.id === 'noche', sc: pick(['#e10600', '#1f6fd0', '#0f8a5f', '#c9820a', '#8a3fc0']), lit: Math.random() });
      if (zn.id === 'plaza' && sd === (zi % 2 ? 1 : -1)) { S.scen.pop(); S.scen.push({ k: 'plazap', sd, z, off: 4.5, dep: 6, ci: S.scN % 3 }); if (!clear && Math.random() < 0.5) S.scen.push({ k: 'banco', sd, z: z + 2.5, off: 2.3 }); if (!clear && Math.random() < 0.6) S.scen.push({ k: 'gente', sd, z: z + rnd(0, 5), off: rnd(1.95, 2.3), ci: Math.floor(Math.random() * 6), v: pick([-1, 1]) * rnd(0.8, 1.4), ph: rnd(0, 6) }); return; }
      if (zn.id === 'feria' && !clear && Math.random() < 0.8) { S.scen.push({ k: 'puesto', sd, z: z + 2.7, off: 2.3, ci: Math.floor(Math.random() * 5), dep: 3 }); if (Math.random() < 0.7) S.scen.push({ k: 'gente', sd, z: z + rnd(0.5, 5), off: 1.85, ci: Math.floor(Math.random() * 6), v: 0, ph: rnd(0, 6) }); return; }
      if (zn.id === 'obra' && !clear && Math.random() < 0.55) { S.scen.push(Math.random() < 0.6 ? { k: 'andamio', sd, z: z + 2.7, off: 2.62, dep: 6 } : { k: 'volquete', sd, z: z + 2.5, off: 2.1, dep: 3 }); return; }
      const r = clear ? 1 : Math.random();
      if (r < 0.34) S.scen.push({ k: 'arbol', sd, z: z + rnd(0.5, 4) });
      else if (r < 0.52) S.scen.push({ k: 'farol', sd, z: z + rnd(0.5, 4) });
      else if (r < 0.62) S.scen.push({ k: 'parada', sd, z: z + rnd(0.5, 4), n: pick(BUS_LINES).n });
      else if (r < 0.72) S.scen.push({ k: 'kiosco', sd, z: z + rnd(1, 3.5), off: 2.28, ci: Math.floor(Math.random() * 4) });
      else if (r < 0.8) S.scen.push({ k: 'banco', sd, z: z + rnd(1, 3.5), off: 2.3 });
      else if (r < 0.87) S.scen.push({ k: 'cesto', sd, z: z + rnd(1, 3.5), off: 1.78 });
      /* gente por la vereda: algunos caminan, otros están parados */
      const n = Math.random() < (zn.id === 'corrientes' ? 0.6 : 0.38) ? (Math.random() < 0.25 ? 2 : 1) : 0;
      for (let i = 0; i < (clear ? 0 : n); i++) S.scen.push({ k: 'gente', sd, z: z + rnd(0, 5), off: rnd(1.95, 2.3), ci: Math.floor(Math.random() * 6), v: Math.random() < 0.65 ? pick([-1, 1]) * rnd(0.8, 1.4) : 0, ph: rnd(0, 6) });
    });
  }

  /* ---------- obstáculos y coleccionables ---------- */
  const FULL = { car: 1, taxi: 1, bus: 1, van: 1, tren: 1, bici: 1, camionr: 1, tope: 1, piquete: 1 };
  function mk(k, lane, z, o) { const b = { k, lane, x: LANES[lane], z, len: 2.3, v: 0, hit: false, passed: false }; if (k === 'bus') { b.len = BUS_LEN; b.line = pick(BUS_LINES); } if (k === 'van') b.len = 3; if (k === 'camionr') { b.len = 4.2; b._ci = Math.floor(Math.random() * 4); } if (k === 'bici') { b.len = 1.3; b._ci = Math.floor(Math.random() * 4); } if (k === 'perrox') { b.len = 0.7; b.dir = lane === 0 ? 1 : lane === 2 ? -1 : pick([-1, 1]); b.x = -b.dir * 1.9; b.cross = true; } if (k === 'rampa') b.len = RAMP_LEN; if (k === 'rama') { b.len = 0.9; b.sd = lane === 0 ? -1 : lane === 2 ? 1 : (Math.random() < 0.5 ? -1 : 1); } if (k === 'cono' || k === 'pozo' || k === 'valla' || k === 'barrera' || k === 'paloma' || k === 'perro') { b.len = 0.7; b.v = 0; } if (k === 'paloma') b.v = -2; return Object.assign(b, o || {}); }
  function roofRun(z) {      /* un camión-rampa y una fila de colectivos; en el carril de al lado, otra fila desfasada, para pasar de techo en techo */
    const a = pick([0, 1, 2]), b = a === 0 ? 1 : a === 2 ? 1 : pick([0, 2]), n = 3 + Math.floor(Math.random() * 2), step = BUS_LEN + 0.3, la = BUS_LINES[Math.floor(Math.random() * BUS_LINES.length)], lb = pick(BUS_LINES);
    S.obs.push(mk('rampa', a, z - BUS_LEN / 2 - RAMP_LEN / 2)); for (let i = 0; i < n; i++) S.obs.push(mk('bus', a, z + i * step, { line: la }));
    const off = step * 1.5, nb = n - 1; for (let i = 0; i < nb; i++) S.obs.push(mk('bus', b, z + off + i * step, { line: lb }));
    const coin = (l, zz, big) => S.items.push({ k: 'part', part: big ? COIN10 : COIN, lane: l, x: LANES[l], z: zz, yh: BUS_TOP + 0.5 }), zEnd = z + (n - 1) * step + BUS_LEN / 2;
    for (let zz = z - 2.2; zz < z + step * 1.4; zz += 1.3) coin(a, zz); for (let zz = z + step * 1.7; zz < z + off + (nb - 1) * step + 1.5; zz += 1.3) coin(b, zz); if (n > 3) for (let zz = zEnd - 5; zz < zEnd - 1; zz += 1.3) coin(a, zz); coin(b, z + off + (nb - 1) * step + 2.2, true);
    S.extra = n * step + 6;
  }
  function spawnRow(z) {
    if (S.dist > 50 && !S.extra && Math.random() < 0.17) return roofRun(z);
    const zid = zoneAt(S.dist + z).id;
    if (zid === 'obra' && Math.random() < 0.22) { const l = pick([0, 2]); for (let i = 0; i < 5; i++) S.obs.push(mk(i % 2 ? 'valla' : 'cono', l, z + i * 2.6)); S.obs.push(mk('pozo', 1, z + 5)); for (let i = 0; i < 6; i++) S.items.push({ k: 'part', part: COIN, lane: 2 - l, x: LANES[2 - l], z: z + i * 2, yh: 0.55 }); S.extra = 10; S.rowN++; return; }      /* carril cerrado por obra */
    S.rowN++; const hard = clamp((S.sp - 9.5) / 11, 0, 1), free = Math.floor(Math.random() * 3), r = Math.random(), lanes = [0, 1, 2];
    const veh = () => { const q = Math.random(); if (zid === 'feria') return q < 0.3 ? 'camionr' : q < 0.55 ? 'van' : q < 0.8 ? 'bici' : 'car'; if (zid === 'plaza') return q < 0.2 ? 'bus' : q < 0.6 ? 'bici' : q < 0.8 ? 'taxi' : 'car'; return q < 0.26 ? 'bus' : q < 0.44 ? 'taxi' : q < 0.54 ? 'van' : q < 0.64 ? 'camionr' : q < 0.76 ? 'bici' : 'car'; }, low = () => pick(zid === 'feria' ? ['cajon', 'cajon', 'cono', 'perro'] : zid === 'plaza' ? ['perro', 'perro', 'cono', 'valla'] : zid === 'obra' ? ['pozo', 'valla', 'cono', 'pozo'] : ['cono', 'pozo', 'valla', 'perro']), high = () => pick(zid === 'plaza' ? ['paloma', 'paloma', 'rama'] : zid === 'obra' ? ['rama'] : ['rama', 'paloma']);
    if (r < 0.2 + hard * 0.1) {            /* fila de obra: saltar o agacharse, un carril libre */
      const k = Math.random() < 0.55 ? low() : high(); lanes.forEach(l => { if (l !== free) S.obs.push(mk(k === 'perro' ? 'cono' : k, l, z)); });
    } else if (r < 0.27 + hard * 0.12) {   /* un perro que cruza la calle corriendo: se salta o se lo deja pasar */
      S.obs.push(mk('perrox', pick([0, 2]), z));
    } else if (r < 0.52) {                 /* un solo vehículo; el colectivo a veces se cruza */
      const l = Math.floor(Math.random() * 3), k = veh(); S.obs.push(mk(k, l, z, k === 'bus' && Math.random() < 0.35 + hard * 0.25 ? { swerve: l === 0 ? 1 : l === 2 ? 1 : pick([0, 2]) } : null));
      if (k === 'bus' && S.obs[S.obs.length - 1].swerve == null && Math.random() < 0.6) {      /* a este colectivo se sube: rampa atrás, monedas en el techo y a veces otro colectivo pegado para seguir de largo */
        S.obs.push(mk('rampa', l, z - BUS_LEN / 2 - RAMP_LEN / 2)); const two = Math.random() < 0.5; if (two) S.obs.push(mk('bus', l, z + BUS_LEN + 0.3));
        for (let c = 0; c < (two ? 9 : 5); c++) S.items.push({ k: 'part', part: c === (two ? 8 : 4) ? COIN10 : COIN, lane: l, x: LANES[l], z: z - 2.2 + c * 1.2, yh: BUS_TOP + 0.5 }); }
    } else if (r < 0.82) {                 /* dos carriles tapados */
      lanes.forEach(l => { if (l !== free) S.obs.push(mk(Math.random() < 0.3 ? low() : veh(), l, z + rnd(0, 0.6))); });
    } else {                               /* los tres: uno se pasa saltando o agachado */
      lanes.forEach(l => S.obs.push(mk(l === free ? (Math.random() < 0.5 ? low() : high()) : veh(), l, z)));
    }
    /* repuestos: una hilera en un carril que se pueda pasar */
    if (Math.random() < 0.8) { const row = S.obs.filter(o => Math.abs(o.z - z) < 1 && FULL[o.k]).map(o => o.lane), ok = lanes.filter(l => row.indexOf(l) < 0), l = ok.length ? pick(ok) : free, n = 3 + Math.floor(Math.random() * 4), want = S.order && !S.order.got && S.rowN % 2 === 0 && !S.items.some(i => i.want);
      for (let i = 0; i < n; i++) { const part = want && i === n - 1 ? PARTS.find(p => p.id === S.order.part.id) : rollPart(); S.items.push({ k: 'part', part, lane: l, x: LANES[l], z: z - 3.2 - i * 1.5, yh: 0.55, want: want && i === n - 1 }); } }
    if (S.order && S.order.got && --S.gate <= 0) { S.gate = 3; const row = S.obs.filter(o => Math.abs(o.z - z) < 1.2).map(o => o.lane), ok = lanes.filter(l => row.indexOf(l) < 0), l = ok.length ? pick(ok) : free; S.items.push({ k: 'entrega', lane: l, x: LANES[l], z: z + 5, yh: 0 }); }
    if ((S.nextLet -= 1) <= 0 && (S.letras || 0) < 8 && !S.items.some(i => i.k === 'letra')) { S.nextLet = Math.round(rnd(9, 14)); const rowL = S.obs.filter(o => Math.abs(o.z - (z + 7.5)) < 3 && FULL[o.k]).map(o => o.lane), okL = [0, 1, 2].filter(l => rowL.indexOf(l) < 0); if (okL.length) { const l = pick(okL); S.items.push({ k: 'letra', i: S.letras || 0, lane: l, x: LANES[l], z: z + 7.5, yh: 0.8 }); } else S.nextLet = 1; }
    if ((S.nextPow -= 1) <= 0) { S.nextPow = rnd(7, 11); const l = Math.floor(Math.random() * 3); const pw = pick(['iman', 'turbo', 'x2', 'escudo']); S.items.push({ k: 'pow', pw, ic: POWERS[pw].ic, col: POWERS[pw].col, lane: l, x: LANES[l], z: z + 6.5, yh: 0.7 }); }

  }
  /* lo que se junta por la calle son monedas doradas con las letras GS; los repuestos aparecen solo como el producto del pedido */
  const COIN = { id: 'coin', v: 1 }, COIN10 = { id: 'coin10', v: 10 };
  function rollPart() { return Math.random() < 0.05 ? COIN10 : COIN; }
  function newOrder() { const c = pick(CLIENTS), part = pick(PARTS.slice(1)), barrio = pick(TX.pedido.barrios[zoneAt(S.dist).id]), txt = fill(pick(TX.pedido.formas), { repuesto: part.name, Repuesto: part.name.charAt(0).toUpperCase() + part.name.slice(1), barrio }); S.order = { part, barrio, c, t: c.s + 6, max: c.s + 6, got: false, txt, born: S.t }; S.gate = 1; S.rowN = 1; GS.Audio.play('pedido'); }

  /* ---------- bonus de subte: túnel de la Línea B, mucho repuesto y un tren rojo para esquivar ---------- */
  const gate = () => S.scen.find(o => o.acc && o.z > 1.2 && o.z < 46);
  const SUBLEN = 400, isSt = p => p < 46 || (p >= 150 && p < 210) || p >= SUBLEN - 80;      /* dónde hay estación a lo largo del tramo */
  function subPiece(z) {      /* un módulo de 12 m: andén con su decoración, o pared de túnel */
    const b = S.sub, p = SUBLEN - b.len + z, st = isSt(p + 6), ix = p < 100 ? 0 : p < 260 ? 1 : 2, name = STATIONS[(b.st + ix) % STATIONS.length];
    if (!st) { S.scen.push({ k: 'tunelw', sd: 1, z, dep: 12 }); return; }
    S.scen.push({ k: 'anden', sd: 1, z, dep: 12, name });
    [-1, 1].forEach(sd => { if (b.end && sd === b.sd) return; const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) S.scen.push({ k: 'gente', sd, z: z + rnd(0.5, 11.5), off: rnd(2.1, 2.75), y0: 0.3, ci: Math.floor(Math.random() * 6), v: Math.random() < 0.2 ? pick([-1, 1]) * rnd(0.6, 1) : 0, ph: rnd(0, 6) });
      const r = Math.random(); if (r < 0.3) S.scen.push({ k: 'kdiario', sd, z: z + 6, off: 2.72, y0: 0.3 }); else if (r < 0.62) S.scen.push({ k: 'portal', sd, z: z + 6, off: 2.98, y0: 0.3 }); else if (r < 0.85) S.scen.push({ k: 'banco', sd, z: z + 6, off: 2.8, y0: 0.3 }); });
  }
  function enterSub() { S.sub = { len: SUBLEN, next: 1.0, st: Math.floor(Math.random() * STATIONS.length), end: false, sd: 1 }; S.obs = []; S.items = []; S.scen = []; for (let z = -12; z < 100; z += 12) subPiece(z); S.sub.pz = 0; S.lane = 1; S.from = 1; S.px = 0; S.y = 0; S.vy = 0; S.inv = 1.6; S.banner = { t: 2.4, s: '🚇 ' + TX.zona.bonusEntra }; S.banner = null; GS.Audio.play('bajada'); }
  function exitSub() { const sd = S.sub.sd; S.sub = null; S.obs = []; S.items = []; S.scen = []; for (let z = 4; z < FAR; z += 5.5) addScen(z); S.nextScen = 5.5; S.nextRow = 24; S.lane = sd < 0 ? 0 : 2; S.from = S.lane; S.px = sd * SIDE; S.y = 0; S.vy = 0; S.inv = 2; S.nextBoca = S.dist + rnd(560, 760); S.banner = { t: 2.2, s: TX.zona.bonusSale }; }
  function stepSub(dt, dz) {
    const b = S.sub; b.len -= dz; b.next -= dt; b.pz += dz; while (b.pz >= 12) { subPiece(108 - b.pz); b.pz -= 12; }
    if (!b.end && b.len < 64) { b.sd = pick([-1, 1]); S.scen = S.scen.filter(o => !((o.k === 'kdiario' || o.k === 'portal' || o.k === 'banco' || o.k === 'gente') && o.sd === b.sd && o.z > 22));      /* se terminan las vías: hay que pasarse al andén, que tiene la salida */
      b.end = true; S.obs.push(mk('tope', 1, 64, { len: 1.2, wide: 1, x: 0 })); S.scen.push({ k: 'salida', sd: b.sd, z: 59, acc: 1, dep: 6, off: SIDE }); { const e = b.sd < 0 ? 0 : 2; for (let i = 0; i < 10; i++) { const zz = 59 - 30 + i * 3, k = clamp((zz - 35) / 8, 0, 1); S.items.push({ k: 'part', part: COIN, lane: e, x: lerp(LANES[e], b.sd * SIDE, k), z: zz, yh: 0.55 }); } } }
    b.next2 = (b.next2 == null ? 1.6 : b.next2) - dt;
    if (!b.end && b.next2 <= 0 && b.len > 100) {      /* entre tren y tren: vallas para saltar, vigas bajas para agacharse y conos */
      b.next2 = rnd(0.85, 1.35); const z = 46, q = Math.random(), l = Math.floor(Math.random() * 3);
      if (q < 0.38) { S.obs.push(mk('valla', l, z)); if (Math.random() < 0.45) S.obs.push(mk('valla', (l + 1) % 3, z)); }
      else if (q < 0.76) { S.obs.push(mk('viga', l, z, { len: 0.6 })); if (Math.random() < 0.5) S.obs.push(mk('viga', (l + 2) % 3, z, { len: 0.6 })); }
      else [0, 1, 2].filter(x => x !== l).forEach(x => S.obs.push(mk('cono', x, z))); }
    if (!b.end && b.next <= 0 && b.len > 110) { b.next = rnd(1.5, 2.2); const l = Math.floor(Math.random() * 3); S.obs.push(mk('tren', l, 80, { len: 16, v: -16, warn: 1 })); const free = [0, 1, 2].filter(x => x !== l), fl = pick(free); for (let i = 0; i < 9; i++) S.items.push({ k: 'part', part: i === 8 ? COIN10 : COIN, lane: fl, x: LANES[fl], z: 22 + i * 1.6, yh: 0.55 }); }
  }
  /* primera vez: una vuelta guiada, sin poder chocar, que frena el tiempo justo antes de cada obstáculo */
  function tutStep(dt) {
    const t = S.tut, near = k => S.obs.filter(o => o.k === k && !o.passed).sort((a, b) => a.z - b.z)[0]; t.t += dt; if (!t.init) { t.init = true; S.obs = []; S.items = []; S.order = null; } S.nextRow = 1e9; S.orderWait = 1e9; S.inv = Math.max(S.inv, 0.4); S.sp = 9.5; S.slow = 1;
    const row = (k, z) => { [0, 1, 2].forEach(l => S.obs.push(mk(k, l, z))); t.put = true; t.ok = false; };
    if (t.i === 0) { if (t.n >= 2) { t.i = 1; t.put = false; } }
    else if (t.i === 1 || t.i === 2) { const k = t.i === 1 ? 'valla' : 'rama'; if (!t.put) row(k, 30); const o = near(k);
      if (o && o.z < 5.5 && o.z > 0.4 && !t.ok) { S.slow = 0.07; if (t.i === 1 ? S.y > 0.15 : S.slide > 0) t.ok = true; }
      if (!o) { if (t.ok) { t.i++; t.put = false; t.t = 0; t.again = false; } else { t.put = false; t.again = true; } } }
    else if (t.i === 3) { if (!t.put) { t.put = true; for (let i = 0; i < 8; i++) S.items.push({ k: 'part', part: COIN, lane: 1, x: 0, z: 16 + i * 1.5, yh: 0.55 }); S.obs.push(mk('rampa', 1, 36 - BUS_LEN / 2 - RAMP_LEN / 2)); S.obs.push(mk('bus', 1, 36, { line: BUS_LINES[0] })); for (let c = 0; c < 4; c++) S.items.push({ k: 'part', part: COIN, lane: 1, x: 0, z: 36 - 2.2 + c * 1.2, yh: BUS_TOP + 0.5 }); t.t = 0; }
      if (!S.obs.some(o => o.k === 'bus' && !o.passed) && t.t > 2) { t.i = 4; t.t = 0; } }
    else if (t.i === 4 && t.t > 1.8) { S.tut = null; const st = store(); st.tut = 1; GS.Store.set('dlv', st); S.nextRow = 10; S.orderWait = 2.5; S.inv = 1.5; if (GS.track) GS.track('delivery_tutorial', {}); }
  }
  function step(dt) {
    if (S.mode === 'ready') S.t += dt; if (S.mode === 'intro') { const p0 = S.intro; S.t += dt; S.intro += dt; if (p0 < 0.1 && S.intro >= 0.1) GS.Audio.play('arranque'); if (S.intro > 0.3) GS.Audio.motor(true, clamp((S.intro - 0.3) / 2.6, 0.05, 0.55)); if (S.intro >= INTRO) { S.mode = 'run'; S.intro = 0; } return; } if (S.mode !== 'run') { if (S.mode === 'crash') { S.crashT -= dt; S.shake = Math.max(0, S.shake - dt * 3); if (S.crashT <= 0 && !S.shown) { S.shown = true; showOver(); } } return; }
    S.rainK += ((S.rain && !S.sub ? 1 : 0) - S.rainK) * Math.min(1, dt * 0.8); if (S.tut) tutStep(dt); dt *= S.slow || 1; if (S.slowT > 0) { S.slowT -= dt; dt *= 0.3; } if (S.boom && (S.boom.t += dt * 2.2) > 1) S.boom = null; if (S.letFx) { S.letFx.t += dt / (S.slowT > 0 ? 0.3 : 1); if (S.letFx.t > 4) S.letFx = null; } if (S.done && (S.done.t -= dt) <= 0) S.done = null;
    if (S.tr) { const r = S.tr; r.t += dt; const D = r.k === 'out' ? 0.5 : 0.6; S.fade = r.t < D ? Math.min(1, r.t / (D - 0.12)) : Math.max(0, 1 - (r.t - 0.6) / 0.5); S.dip = r.sw ? 0 : (r.k === 'in' ? -1 : 1) * Math.min(1, r.t / D); if (!r.sw && r.t >= 0.6) { r.sw = true; if (r.k === 'in') enterSub(); else exitSub(); } if (r.t >= 1.1) { S.tr = null; S.fade = 0; S.dip = 0; } }
    S.t += dt; const turbo = S.pow.turbo > 0, top = 9.5 + Math.min(11.5, S.dist / 190);
    S.sp = lerp(S.sp, top + (turbo ? 7 : 0), dt * 1.4); const dz = S.sp * dt; S.dist += dz;
    if (S.auto) autopilot();
    /* jugador */
    const tx = LX(S.lane); S.lean = lerp(S.lean, clamp((tx - S.px) * 1.6, -1, 1), dt * 12); S.px = lerp(S.px, tx, 1 - Math.pow(0.0006, dt));
    /* altura del piso bajo el repartidor: la calle, una rampa o el techo de un colectivo (se puede andar por arriba) */
    let gnd = 0; for (const o of S.obs) { if (Math.abs(o.x - S.px) > (o.k === 'bus' && S.y > 1.2 ? 0.66 : 0.5)) continue;      /* entre dos techos vecinos no hay hueco: se pasa de uno a otro sin caerse */
      if (o.k === 'rampa') { const t = (o.len / 2 - o.z) / o.len; if (t >= 0 && t <= 1.04) gnd = Math.max(gnd, Math.min(1, t) * BUS_TOP); } else if (o.k === 'bus' && o.z - o.len / 2 <= 0.3 && o.z + o.len / 2 >= -0.3 && S.y >= BUS_TOP - 0.5) gnd = Math.max(gnd, BUS_TOP); else if (TOPS[o.k] && o.z - o.len / 2 <= 0.3 && o.z + o.len / 2 >= -0.3 && S.y >= TOPS[o.k] - topM(o.k)) gnd = Math.max(gnd, TOPS[o.k]); }      /* autos, camionetas, camiones y trenes: si venís con altura, pasás por el techo */
    if (S.y > gnd || S.vy > 0) { S.vy -= 21 * dt; S.y += S.vy * dt; if (S.y <= gnd) { S.y = gnd; S.vy = 0; } } else { S.y = gnd; S.vy = 0; } S.gnd = gnd; S.onG = S.y <= gnd + 0.02 && S.vy <= 0; if (S.onG && S.wasG === false) GS.Audio.play('land'); S.wasG = S.onG;
    S.slide = Math.max(0, S.slide - dt); S.stumble = Math.max(0, S.stumble - dt); S.swT += dt; if (gnd >= BUS_TOP - 0.1 && S.onG) mis('techo', dz); if ((S.snd -= dt) <= 0) { S.snd = 0.12; GS.Audio.motor(true, clamp((S.sp - 9) / 19, 0, 1)); } S.inv = Math.max(0, S.inv - dt); S.shake = Math.max(0, S.shake - dt * 3); S.flash = Math.max(0, S.flash - dt);
    ['iman', 'turbo', 'x2'].forEach(k => { S.pow[k] = Math.max(0, S.pow[k] - dt); });
    if ((S.comboT -= dt) <= 0) S.combo = 0; if (S.banner) { S.banner.t -= dt; if (S.banner.t <= 0) S.banner = null; }
    const zi = zoneIx(S.dist); if (zi !== S.zone) { S.rain = S.dist > 300 && Math.random() < 0.3; S.zone = zi; if (!S.sub && !S.tut) S.banner = { t: 2.6, s: ZONES[zi].name }; }
    { const tq = todAt(S.dist), ph = tq < 0.4 ? 0 : tq < 0.66 ? 1 : tq < 0.92 ? 2 : 0, dayN = Math.floor(S.dist / DAY + TOD0 + 0.08);      /* aviso corto al cambiar la luz; si diste toda la vuelta al reloj, logro */
      if (ph !== S.ph) { if (S.ph != null && !S.sub) S.banner = { t: 2.4, s: TX.hora[ph] }; S.ph = ph; }
      if (dayN >= 1 && !S.workaholic) { S.workaholic = true; S.coins += 200; S.banner = { t: 3.4, s: TX.logro.workaholic }; GS.Audio.play('fanfare'); const st = store(); st.logros = st.logros || {}; st.logros.workaholic = 1; GS.Store.set('dlv', st); if (GS.track) GS.track('delivery_logro', { logro: 'workaholic' }); } }
    /* mundo */
    { const gt = S.scen.find(o => o.acc && o.z <= 1.6 && o.z > -3), side = S.lane < 0 || S.lane > 2;      /* llegaste a la boca (o a la salida) por la vereda: escalera y cambio de mundo */
      if (gt && !S.tr && side && (gt.sd < 0) === (S.lane < 0)) { gt.acc = 0; S.tr = { k: S.sub ? 'out' : 'in', t: 0, sw: false }; S.inv = 3; GS.Audio.play('whoosh'); }
      else if (side && !S.tr && !gate() && !gt && !S.obs.some(PIQ)) { S.lane = S.lane < 0 ? 0 : 2; S.inv = Math.max(S.inv, 0.9); }
      if (!S.sub && !S.tut && !S.tr && S.dist > S.nextPiq && !S.scen.some(o => o.acc) && S.nextBoca - S.dist > 190) { S.nextPiq = S.dist + rnd(560, 820); const sd = pick([-1, 1]), z = FAR - 10, e = sd < 0 ? 0 : 2;
        S.obs = S.obs.filter(o => o.z < z - 30); S.items = S.items.filter(o => o.z < z - 36); S.scen = S.scen.filter(o => !(o.sd === sd && o.z > z - 40 && o.k !== 'b' && o.k !== 'plazap')); S.noSide = { sd, d: S.dist + FAR + 8 }; S.obs.push(mk('piquete', 1, z, { len: 2.4, wide: 1, x: 0, sd })); S.nextRow = Math.max(S.nextRow, 14);
        for (let i = 0; i < 13; i++) { const zz = z - 32 + i * 3, k = clamp((zz - (z - 24)) / 8, 0, 1); S.items.push({ k: 'part', part: i === 12 ? COIN10 : COIN, lane: e, x: lerp(LANES[e], sd * SIDE, k), z: zz, yh: 0.55 }); } }
      if (!S.sub && !S.tut && !S.tr && !S.obs.some(PIQ) && S.dist + FAR - 12 >= S.nextBoca) { S.nextBoca = S.dist + FAR + rnd(560, 760); const sd = pick([-1, 1]); S.scen = S.scen.filter(o => !(o.sd === sd && o.z > FAR - 50 && o.k !== 'b')); S.noSide = { sd, d: S.dist + FAR }; { const e = sd < 0 ? 0 : 2; S.obs = S.obs.filter(o => !(o.lane === e && o.z > FAR - 50)); S.items = S.items.filter(o => !(o.lane === e && o.z > FAR - 50)); }      /* el carril que lleva a la boca queda libre */
        { const z0 = FAR - 12, e = sd < 0 ? 0 : 2; for (let i = 0; i < 12; i++) { const zz = z0 - 34 + i * 3, k = clamp((zz - (z0 - 24)) / 8, 0, 1); S.items.push({ k: 'part', part: COIN, lane: e, x: lerp(LANES[e], sd * SIDE, k), z: zz, yh: 0.55 }); } }
        S.scen.push({ k: 'boca', sd, z: FAR - 12, acc: 1, dep: 6, off: SIDE, name: STATIONS[(S.stN = (S.stN || 0) + 1) % STATIONS.length] }); } }
    if (S.sub) stepSub(dt, dz); else { S.nextRow -= dz; if (S.nextRow <= 0) { spawnRow(FAR - 12); S.nextRow = clamp(17 - S.sp * 0.22, 11.5, 15) + rnd(0, 3) + (S.extra || 0); S.extra = 0; S.nextRow += 5 * Math.min(2, S.obs.filter(o => o.z > FAR - 14 && (o.k === 'bus' || o.k === 'van')).length); }      /* detrás de un vehículo alto, la fila siguiente viene más lejos: así se llega a ver */ }
    S.nextScen -= dz; if (S.nextScen <= 0) { if (!S.sub) addScen(FAR); S.nextScen = 5.5; }
    S.scen.forEach(o => { o.z -= dz - (o.v || 0) * dt; }); S.scen = S.scen.filter(o => o.z + (o.dep || 0) > NEAR);
    for (const o of S.obs) {
      o.z -= (S.sp - o.v) * dt;
      if (o.swerve != null && o.z < 30 && !o.sw) { o.sw = { to: o.swerve, t: 0 }; }
      if (o.sw && o.sw.t < 1) { o.sw.t = Math.min(1, o.sw.t + dt / 0.9); o.x = lerp(LANES[o.lane], LANES[o.sw.to], o.sw.t * o.sw.t * (3 - 2 * o.sw.t)); if (o.sw.t >= 1) o.lane = o.sw.to; }
      if (!o.snd && o.z < (o.k === 'tren' ? 30 : 15) && o.z > 2 && (o.k === 'perrox' || o.k === 'bici' || o.k === 'tren')) { o.snd = 1; GS.Audio.play(o.k === 'perrox' ? 'bark' : o.k === 'bici' ? 'bell' : 'train'); }
      if (o.cross && o.z < 26) { o.x += o.dir * 1.35 * dt; if (Math.abs(o.x) > 2.2) o.hit = true; }
      if (o.k === 'rampa') continue;
      if (!o.passed && o.z + o.len / 2 < -0.6) { o.passed = true; if (!o.hit) { S.dodged++; if (o.k === 'bus') S.buses++; } }
      if (o.hit || o.graze || o.z - o.len / 2 > 0.32 || o.z + o.len / 2 < -0.15 || (o.wide ? Math.abs(S.px) > 1.62 : Math.abs(o.x - S.px) > 0.5)) continue;
      const lowK = o.k === 'cajon' || o.k === 'cono' || o.k === 'pozo' || o.k === 'valla' || o.k === 'perro' || o.k === 'perrox', highK = o.k === 'barrera' || o.k === 'paloma' || o.k === 'rama' || o.k === 'viga';
      if ((TOPS[o.k] && S.y >= TOPS[o.k] - topM(o.k)) || (OVER[o.k] && S.y >= OVER[o.k])) { if (!o.jumped) { o.jumped = true; mis('salto', 1); if (TOPS[o.k]) { S.score += 30; pop('+30', 0, 1.4, '#7fd4ff'); } } continue; }
      if (lowK && S.y > 0.5) { if (!o.jumped) { o.jumped = true; mis('salto', 1); } continue; }
      if ((highK && (S.slide > 0 || S.y > 1.9)) || (o.k === 'bus' && S.y >= BUS_TOP - 0.5)) continue;
      if (!turbo && S.inv <= 0) {      /* choques justos: si ya te estabas yendo de ese carril, zafás; si lo rozás de costado, rebotás una vez */
        const off = Math.abs(o.x - S.px), away = Math.abs(o.x - LX(S.lane)) > 0.6;
        if ((away && off > 0.26) || (o.z + o.len / 2 < 0.45 && off > 0.1)) { o.graze = true; casi(TX.casi.poco); continue; }      /* te ibas, o ya lo habías pasado casi entero */
        if (FULL[o.k] && !away && off > 0.3 && S.from !== S.lane && o.z - o.len / 2 < -0.25 && S.stumble <= 0) { o.graze = true; S.lane = S.from; S.stumble = 3; S.shake = 0.6; pop(TX.casi.golpe, 0, 1.7, '#ffb020'); GS.Audio.play('bump'); if (navigator.vibrate) { try { navigator.vibrate(60); } catch (e) {} } continue; } }
      o.hit = true; if (turbo || S.inv > 0) { if (turbo) pop(TX.poder.turboPaso, o.x, 1.2, '#f5c518'); continue; }
      if (S.pow.escudo) { S.pow.escudo = 0; S.inv = 1.4; S.shake = 0.5; pop('⛑️ ' + TX.poder.escudoUsado, 0, 1.8, '#5dff9b'); GS.Audio.play('power'); continue; }
      S.dead = { k: o.k, line: o.line && o.line.n, z: +o.z.toFixed(1), x: +o.x.toFixed(2), px: +S.px.toFixed(2), y: +S.y.toFixed(2), slide: +S.slide.toFixed(2), sw: !!o.sw }; return crash();
    }
    S.obs = S.obs.filter(o => o.z + o.len / 2 > NEAR && o.z < FAR + 30);
    for (const it of S.items) {
      it.z -= dz; if (it.got) continue;
      if (S.pow.iman > 0 && it.k === 'part' && it.z < 9 && it.z > -1) { it.x = lerp(it.x, S.px, dt * 7); }
      if (Math.abs(it.z) < 0.75 && Math.abs(it.x - S.px) < 0.55 && (it.k !== 'part' || Math.abs(it.yh - 0.55 - S.y) < 1.1)) take(it);
      else if (it.k === 'entrega' && it.z < -1 && !it.miss) { it.miss = true; }
    }
    S.items = S.items.filter(it => !it.got && it.z > NEAR);
    /* pedido */
    if (!S.order) { if (!S.sub && (S.orderWait -= dt) <= 0) newOrder(); }
    else if (!S.sub) { S.order.t -= dt; if (S.order.t <= 0) { pop('⌛ ' + TX.pedido.vencido, 0, 1.6, '#ff6b5e'); S.streak = 0; S.order = null; S.items = S.items.filter(i => !i.want); S.orderWait = 3; S.combo = 0; GS.Audio.play('lost'); } }
    S.score += dz * (S.pow.x2 > 0 ? 2 : 1); mis('metros', dz); mis('unaMetros', S.dist, true);
    S.fx.forEach(f => { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; }); S.fx = S.fx.filter(f => f.t > 0); S.pops.forEach(p => { p.t -= dt; }); S.pops = S.pops.filter(p => p.t > 0);
    if (Math.random() < dt * 22) S.fx.push({ x: S.px + rnd(-0.08, 0.08), y: 0.12 + S.y, vx: rnd(-0.2, 0.2), vy: rnd(0.2, 0.6), t: 0.45, c: turbo ? '#f5c518' : 'rgba(255,255,255,.5)', r: turbo ? 5 : 3 });
  }
  function casi(t) { if (Math.random() < 0.6) GS.Audio.play('horn'); S.casi++; S.score += 40 * (S.pow.x2 > 0 ? 2 : 1); pop(t + ' +40', 0, 1.5, '#7fd4ff'); GS.Audio.play('whoosh'); mis('casi', 1); }
  function pop(s, x, yh, c) { S.pops.push({ s, x, yh, c: c || '#fff', t: 1.4 }); }
  function take(it) {
    it.got = true; const k2 = S.pow.x2 > 0 ? 2 : 1;
    if (it.k === 'part') { S.combo = Math.min(30, S.combo + 1); S.comboT = 1.6; const pts = it.part.v * 10 * k2 * (1 + Math.floor(S.combo / 6) * 0.5); S.coins += it.part.v; S.score += pts; mis('monedas', it.part.v); mis('unaMonedas', S.coins, true); GS.Audio.play(it.part.v >= 8 ? 'coinBig' : 'coin', S.combo); if (S.combo && S.combo % 10 === 0) GS.Audio.play('streak', S.combo / 10); if (it.part.v >= 5) pop('+' + Math.round(pts), it.x, 1.3, '#f5c518');
      for (let i = 0; i < 5; i++) S.fx.push({ x: it.x, y: 0.6 + S.y, vx: rnd(-1.2, 1.2), vy: rnd(0.4, 2), t: 0.4, c: '#f5c518', r: 3 });
      if (S.order && !S.order.got && it.part.id === S.order.part.id) { S.order.got = true; S.order.gotT = S.t; S.items = S.items.filter(i => !i.want || i === it); S.gate = 1; GS.Audio.play('ok'); for (let i = 0; i < 12; i++) S.fx.push({ x: it.x + rnd(-0.3, 0.3), y: 0.8, vx: rnd(-1.5, 1.5), vy: rnd(1, 3), t: 0.6, c: '#5dff9b', r: 4 }); } }
    else if (it.k === 'pow') { const p = POWERS[it.pw]; if (it.pw === 'escudo') S.pow.escudo = 1; else S.pow[it.pw] = p.t; mis('poder', 1); GS.Audio.play('power'); S.powNew = { k: it.pw, t: 1.6 }; }
    else if (it.k === 'subte') enterSub();
    else if (it.k === 'letra') { const st = store(); st.letras = Math.min(8, (st.letras || 0) + 1); if (st.letras >= 8) { st.regalo = 1; } GS.Store.set('dlv', st); S.letFx = { i: it.i, t: 0, full: st.letras >= 8 }; S.letras = st.letras; S.score += 150; GS.Audio.play(st.letras >= 8 ? 'fanfare' : 'letra'); for (let i = 0; i < 10; i++) S.fx.push({ x: it.x, y: 1, vx: rnd(-1.5, 1.5), vy: rnd(1, 3), t: 0.6, c: it.i < 4 ? '#ffffff' : '#e10600', r: 4 }); }
    else if (it.k === 'entrega' && S.order && S.order.got) { const o = S.order, bonus = Math.round((250 + o.t * 8) * o.c.k) * k2; S.streak = (S.streak || 0) + 1; const mon = Math.round(40 * o.c.k) + (S.streak - 1) * 10; S.score += bonus; S.coins += mon; S.deliveries++; mis('entregas', 1); GS.Audio.play('deliver'); GS.Audio.play('fanfare');
      S.done = { t: 2.2, bonus, mon, streak: S.streak, name: o.c.t }; S.boom = { x: it.x, t: 0 }; S.slowT = 0.55; S.flash = 0.3; S.shake = 0.35; S.order = null; S.orderWait = 4; if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) {} }
      for (let i = 0; i < 46; i++) S.fx.push({ x: it.x + rnd(-0.7, 0.7), y: rnd(0.6, 1.8), vx: rnd(-3.2, 3.2), vy: rnd(1.5, 5.5), t: rnd(0.7, 1.3), c: pick(['#e10600', '#f5c518', '#5dff9b', '#fff', '#37e0ff']), r: rnd(3, 6) }); }
  }
  function bank() {      /* guarda lo ganado desde la última vez (se puede revivir y volver a chocar sin contar doble) */
    const sc = Math.floor(S.score), st = store(), b = S.bk; S.isRec = sc > (st.best || 0) || S.isRec;
    st.best = Math.max(st.best || 0, sc); st.coins = (st.coins || 0) + S.coins - b.coins; st.km = (st.km || 0) + (S.dist - b.dist) / 1000; if (!b.runs) { b.runs = 1; st.runs = (st.runs || 0) + 1; } st.deliv = (st.deliv || 0) + S.deliveries - b.deliv; st.buses = (st.buses || 0) + S.buses - b.buses; st.mis = S.mis;
    b.coins = S.coins; b.dist = S.dist; b.deliv = S.deliveries; b.buses = S.buses; GS.Store.set('dlv', st); S.totalCoins = st.coins;
  }
  function crash() {
    S.mode = 'crash'; S.crashT = 0.9; S.shake = 1.3; S.flash = 0.3; S.shown = false; GS.Audio.motor(false); GS.Audio.play('crash'); if (navigator.vibrate) { try { navigator.vibrate([90, 40, 140]); } catch (e) {} }
    for (let i = 0; i < 14; i++) S.fx.push({ x: S.px + rnd(-0.3, 0.3), y: 0.5 + S.y, vx: rnd(-2.5, 2.5), vy: rnd(0.5, 3.5), t: 0.7, c: pick(['#f5c518', '#ffffff', '#ff6b5e']), r: 4 });
    bank(); if (GS.track) GS.track('delivery_fin', { metros: Math.round(S.dist), puntos: Math.floor(S.score), entregas: S.deliveries });
  }
  /* piloto automático: solo para pruebas (GS.Delivery.debug().auto = true) */
  function autopilot() {
    const near = l => S.obs.filter(o => !o.hit && Math.abs(o.x - LANES[l]) < 0.7 && o.z - o.len / 2 < 9 + S.sp * 0.35 && o.z + o.len / 2 > -0.5).sort((a, b) => a.z - b.z)[0];
    const cost = l => { const o = near(l); if (!o) return 0; if (FULL[o.k] || o.sw || o.k === 'rampa') return 100 - o.z; return 8; };
    const cs = [0, 1, 2].map(cost); let bestL = S.lane; [0, 1, 2].forEach(l => { if (cs[l] < cs[bestL] - 1) bestL = l; });
    if (bestL !== S.lane) act(bestL > S.lane ? 'r' : 'l');
    const o = near(S.lane); if (o && !FULL[o.k] && o.z < 2.2 + S.sp * 0.16) { if (o.k === 'barrera' || o.k === 'paloma' || o.k === 'rama' || o.k === 'viga') { if (S.slide <= 0.25) act('d'); } else if (S.onG) act('u'); }
    { const gt = S.scen.find(o => o.acc && o.z > 1.5 && o.z < (S.sub ? 30 : 22)); if (S.lane < 0 || S.lane > 2) return; const pq = S.obs.find(o => PIQ(o) && o.z > 1 && o.z < 26); if (pq && S.y < 0.3) { act(pq.sd < 0 ? 'l' : 'r'); return; } if (gt && S.y < 0.3 && (S.sub || S.autoSub)) { act(gt.sd < 0 ? 'l' : 'r'); return; } }
    const dg = S.obs.find(o => o.cross && !o.hit && o.z < 2.4 + S.sp * 0.16 && o.z > -0.3 && Math.abs(o.x - S.px) < 0.8); if (dg && S.onG) act('u');
    const want = S.items.filter(i => i.k === 'entrega' || i.want || i.k === 'pow' || i.k === 'subte').sort((a, b) => a.z - b.z)[0]; if (want && want.z < 16 && want.z > 1 && cs[want.lane] < 8 && Math.abs(want.lane - S.lane) === 1 && cs[S.lane] < 8) act(want.lane > S.lane ? 'r' : 'l');
  }
  function act(k) {
    if (!S) return; if (S.mode === 'ready') { if (!el('dlvShop').hidden) return; S.mode = navigator.webdriver && !window.__intro ? 'run' : 'intro'; S.intro = 0; el('dlvStart').hidden = true; GS.Audio.play('click'); return; } if (S.mode === 'intro') { if (S.intro > 0.5) S.intro = Math.max(S.intro, INTRO - 0.5); return; } if (S.mode !== 'run') return;
    if (S.tut && (k === 'l' || k === 'r')) S.tut.n++;
    if ((k === 'l' && S.lane === 0) || (k === 'r' && S.lane === 2)) { const sd = k === 'l' ? -1 : 1, gt = gate() || S.obs.find(o => PIQ(o) && o.sd === sd); if (gt && gt.sd === sd && S.y < 0.4) { S.from = S.lane; S.lane = sd < 0 ? -1 : 3; } return; }
    if ((k === 'l' && S.lane > 0) || (k === 'r' && S.lane < 2)) { const old = S.lane; S.from = old; S.swT = 0; S.lane += k === 'l' ? -1 : 1;
      /* cambiaste de carril con un vehículo casi encima: eso vale */
      if (S.obs.some(o => !o.hit && !o.graze && FULL[o.k] && Math.abs(o.x - LANES[old]) < 0.3 && o.z - o.len / 2 > 0.3 && o.z - o.len / 2 < 1.6 + S.sp * 0.05 && S.y < BUS_TOP - 0.5)) casi(pick(TX.casi.justo)); }
    else if (k === 'u' && S.onG) { S.vy = 8.2; S.y += 0.01; S.onG = false; S.slide = 0; GS.Audio.play('jump'); } else if (k === 'd') { S.slide = 0.7; if (!S.onG) S.vy = -12; }
  }

  /* ---------- dibujo ---------- */
  function drawWorld() {
    const p = pal(), fog = p.fog, sub = !!S.sub, sk = g.createLinearGradient(0, 0, 0, y0 + 4); sk.addColorStop(0, p.sky[0]); sk.addColorStop(1, p.sky[1]); g.fillStyle = sk; g.fillRect(0, 0, w, y0 + 4);
    if (!sub) {
      if (p.night < 0.6) { const sg = g.createRadialGradient(cx + w * 0.22, y0 - h * 0.05, 4, cx + w * 0.22, y0 - h * 0.05, w * 0.5); sg.addColorStop(0, 'rgba(255,244,200,.95)'); sg.addColorStop(0.12, 'rgba(255,220,150,.55)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, y0 + 4); }
      else { g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) g.fillRect((i * 97.3 + 13) % w, (i * 53.7) % (y0 * 0.9), 1.6, 1.6); g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(w * 0.78, y0 * 0.3, w * 0.035, 0, 7); g.fill(); }
      /* siluetas del fondo y, en Corrientes, el obelisco */
      g.fillStyle = rgb(mix(fog, [60, 50, 90], 0.35 + p.night * 0.3)); for (let i = 0; i < 12; i++) { const bw = w / 9, bh = (18 + (i * 37 % 44)) * h / 800; g.fillRect(i * bw * 0.8 - 8, y0 - bh, bw * 0.7, bh + 2); }
      const zn = zoneAt(S.dist); if (zn.id === 'corrientes' || (zn.id === 'subte' && S.dist % ZLEN < 150)) { const oh = h * 0.2, ow = w * 0.028; g.fillStyle = rgb(mix([245, 240, 230], fog, 0.35)); g.beginPath(); g.moveTo(cx - ow, y0 + 2); g.lineTo(cx - ow * 0.6, y0 - oh * 0.86); g.lineTo(cx, y0 - oh); g.lineTo(cx + ow * 0.6, y0 - oh * 0.86); g.lineTo(cx + ow, y0 + 2); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(cx, y0 - oh); g.lineTo(cx + ow * 0.6, y0 - oh * 0.86); g.lineTo(cx + ow, y0 + 2); g.lineTo(cx, y0 + 2); g.fill(); }
    }
    /* piso: vereda, calle y líneas */
    g.fillStyle = rgb(mix(p.walk, fog, 0.5)); g.fillRect(0, y0, w, h - y0);
    const zN = NEAR, a = P(-2.5, 0, zN), b = P(2.5, 0, zN), c = P(2.5, 0, FAR * 3), d = P(-2.5, 0, FAR * 3); const wg = g.createLinearGradient(0, y0, 0, h); wg.addColorStop(0, rgb(mix(p.walk, fog, 0.75))); wg.addColorStop(0.5, rgb(p.walk)); g.fillStyle = wg; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.fill();
    const r1 = P(-1.56, 0, zN), r2 = P(1.56, 0, zN), r3 = P(1.56, 0, FAR * 3), r4 = P(-1.56, 0, FAR * 3), rg = g.createLinearGradient(0, y0, 0, h); rg.addColorStop(0, rgb(mix(p.road, fog, 0.8))); rg.addColorStop(0.45, rgb(p.road)); g.fillStyle = rg; g.beginPath(); g.moveTo(r1[0], r1[1]); g.lineTo(r2[0], r2[1]); g.lineTo(r3[0], r3[1]); g.lineTo(r4[0], r4[1]); g.fill();
    const off = S.dist % 4;
    for (let z = -6 - off; z < FAR; z += 4) {
      if (z + 1.7 < zN) continue; const s = F / (Math.max(z, zN) + F), al = clamp(s * 3, 0, 1) * (sub ? 0.5 : 0.85);
      [-0.5, 0.5].forEach(x => quad(P(x - 0.035, 0, z), P(x + 0.035, 0, z), P(x + 0.035, 0, z + 1.7), P(x - 0.035, 0, z + 1.7), sub ? 'rgba(225,6,0,' + al + ')' : 'rgba(255,255,255,' + al + ')'));
      [-1, 1].forEach(sd => { quad(P(sd * 1.56, 0, z), P(sd * 1.66, 0, z), P(sd * 1.66, 0, z + 4), P(sd * 1.56, 0, z + 4), sub ? 'rgba(245,197,24,' + al + ')' : 'rgba(250,250,250,' + al * 0.55 + ')'); if (!sub) quad(P(sd * 1.7, 0, z), P(sd * 2.5, 0, z), P(sd * 2.5, 0, z + 0.07), P(sd * 1.7, 0, z + 0.07), 'rgba(0,0,0,' + al * 0.16 + ')'); });
    }
    return p;
  }
  function drawScen(o, p) {
    const fog = p.fog, sd = o.sd, xw = sd * 2.55;
    if (S.sub) {            /* túnel: columnas, luces y cartel de estación */
      if (o.k !== 'b') return; const z1 = Math.max(o.z, NEAR), a = P(xw, 0, z1), b = P(xw, 3.4, z1), c = P(xw, 3.4, o.z + o.dep), d = P(xw, 0, o.z + o.dep), t = fogT(a[2]); quad(a, b, c, d, rgb(mix([52, 46, 58], fog, t)));
      quad(P(xw, 1.5, z1), P(xw, 1.75, z1), P(xw, 1.75, o.z + o.dep), P(xw, 1.5, o.z + o.dep), rgb(mix([225, 6, 0], fog, t)));
      if (o.lit < 0.34 && o.z > 0.5) { const n = STATIONS[Math.floor(o.lit * 300) % STATIONS.length], q1 = P(xw, 2.9, o.z + (sd < 0 ? 0.4 : o.dep - 0.4)), q2 = P(xw, 2.9, o.z + (sd < 0 ? o.dep - 0.4 : 0.4)), q3 = P(xw, 2.05, o.z + (sd < 0 ? 0.4 : o.dep - 0.4)), q4 = P(xw, 2.05, o.z + (sd < 0 ? o.dep - 0.4 : 0.4)); quad(q1, q2, q4, q3, rgb(mix([245, 245, 245], fog, t))); textOn(n.toUpperCase(), q1, q2, q3, rgb(mix([20, 20, 24], fog, t))); }
      const l1 = P(sd * 1.2, 3.4, o.z + 1), l2 = P(sd * 1.2, 3.4, o.z + 2.2); g.strokeStyle = 'rgba(255,240,200,' + clamp(l1[2] * 2.4, 0, 0.9) + ')'; g.lineWidth = Math.max(1, 5 * l1[2]); g.beginPath(); g.moveTo(l1[0], l1[1]); g.lineTo(l2[0], l2[1]); g.stroke(); return;
    }
    if (o.k === 'b') {
      const z1 = Math.max(o.z, NEAR), z2 = o.z + o.dep - 0.25, a = P(xw, 0, z1), b = P(xw, o.h, z1), c = P(xw, o.h, z2), d = P(xw, 0, z2), t = fogT((a[2] + d[2]) / 2), col = mix(o.col, fog, t); quad(a, b, c, d, rgb(col));
      quad(P(xw, o.h, z1), P(xw, o.h + 0.16, z1), P(xw, o.h + 0.16, z2), P(xw, o.h, z2), rgb(mix(mix(o.col, [255, 255, 255], 0.25), fog, t)));
      if (d[2] > 0.085) { const wc = p.night > 0.3 ? mix([255, 214, 120], fog, t * 0.6) : mix(mix(o.col, [40, 50, 80], 0.55), fog, t), rows = Math.floor((o.h - 1.6) / 1.05); for (let r = 0; r < rows; r++) for (let zz = o.z + 0.5; zz < z2 - 0.9; zz += 1.35) { if (zz < NEAR) continue; if (p.night > 0.3 && ((r * 7 + Math.floor(zz - o.z) * 3 + Math.floor(o.lit * 9)) % 3 === 0)) continue; const y1 = 1.85 + r * 1.05; quad(P(xw, y1, zz), P(xw, y1 + 0.62, zz), P(xw, y1 + 0.62, zz + 0.62), P(xw, y1, zz + 0.62), rgb(wc)); if (r === 0 && !o.sign) quad(P(xw - sd * 0.16, y1 - 0.04, zz - 0.05), P(xw, y1 - 0.04, zz - 0.05), P(xw, y1 - 0.04, zz + 0.67), P(xw - sd * 0.16, y1 - 0.04, zz + 0.67), rgb(mix([40, 40, 44], fog, t))); } }
      /* planta baja: vidriera, toldo y cartel */
      quad(P(xw, 0, z1), P(xw, 1.2, z1), P(xw, 1.2, z2), P(xw, 0, z2), rgb(mix(mix(o.col, [30, 30, 40], 0.45), fog, t)));
      if (o.sign && o.z > -1.5) {
        const zA = o.z + 0.35, zB = z2 - 0.35, near = sd < 0 ? zA : zB, far = sd < 0 ? zB : zA, sc = hex(o.sc), lit = o.neon && p.night > 0.1;
        quad(P(xw - sd * 0.5, 1.22, zA), P(xw, 1.5, zA), P(xw, 1.5, zB), P(xw - sd * 0.5, 1.22, zB), rgb(mix(sc, fog, t)));
        const q1 = P(xw - sd * 0.02, 2.15, sd < 0 ? zA : zB), q2 = P(xw - sd * 0.02, 2.15, sd < 0 ? zB : zA), q3 = P(xw - sd * 0.02, 1.55, sd < 0 ? zA : zB), q4 = P(xw - sd * 0.02, 1.55, sd < 0 ? zB : zA);
        if (lit) { g.save(); g.shadowColor = rgb(sc); g.shadowBlur = 14; } quad(q1, q2, q4, q3, rgb(mix(lit ? [20, 16, 26] : [248, 244, 232], fog, t))); if (lit) g.restore();
        textOn(o.sign, q1, q2, q3, rgb(mix(lit ? mix(sc, [255, 255, 255], 0.55) : sc, fog, t)));
      }
    } else {
      if (o.z < NEAR) return; const x = sd * 1.95, b0 = P(x, 0, o.z), s = b0[2], t = fogT(s), u = LW * s;
      if (o.k === 'arbol') { g.fillStyle = rgb(mix([96, 74, 56], fog, t)); g.fillRect(b0[0] - u * 0.05, b0[1] - u * 1.5, u * 0.1, u * 1.5); g.fillStyle = rgb(mix(p.night > 0.6 ? [34, 70, 60] : [92, 150, 84], fog, t)); g.beginPath(); g.arc(b0[0], b0[1] - u * 1.85, u * 0.46, 0, 7); g.arc(b0[0] - u * 0.3, b0[1] - u * 1.62, u * 0.33, 0, 7); g.arc(b0[0] + u * 0.31, b0[1] - u * 1.64, u * 0.34, 0, 7); g.fill(); }
      else if (o.k === 'farol') { g.fillStyle = rgb(mix([40, 40, 46], fog, t)); g.fillRect(b0[0] - u * 0.025, b0[1] - u * 2.5, u * 0.05, u * 2.5); g.fillRect(b0[0] - (sd > 0 ? u * 0.5 : 0), b0[1] - u * 2.5, u * 0.5, u * 0.05); const lx = b0[0] - sd * u * 0.5, ly = b0[1] - u * 2.44; if (p.night > 0.25) { const lg = g.createRadialGradient(lx, ly, 1, lx, ly, u * 0.9); lg.addColorStop(0, 'rgba(255,230,160,' + 0.85 * p.night + ')'); lg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = lg; g.fillRect(lx - u, ly - u, u * 2, u * 2); } g.fillStyle = rgb(mix([255, 240, 190], fog, t * 0.5)); g.beginPath(); g.arc(lx, ly, u * 0.07, 0, 7); g.fill(); }
      else if (o.k === 'parada') { g.fillStyle = rgb(mix([60, 60, 66], fog, t)); g.fillRect(b0[0] - u * 0.02, b0[1] - u * 1.7, u * 0.04, u * 1.7); rr(b0[0] - u * 0.2, b0[1] - u * 1.95, u * 0.4, u * 0.42, rgb(mix([24, 60, 150], fog, t)), u * 0.05); if (u > 26) txt(o.n, b0[0], b0[1] - u * 1.74, u * 0.2, '#fff'); }
      else if (o.k === 'boca') { const bw = u * 1.1; rr(b0[0] - bw / 2, b0[1] - u * 0.5, bw, u * 0.5, rgb(mix([54, 54, 60], fog, t)), u * 0.04); g.fillStyle = rgb(mix([18, 18, 22], fog, t)); g.fillRect(b0[0] - bw * 0.4, b0[1] - u * 0.36, bw * 0.8, u * 0.36); g.fillStyle = rgb(mix([60, 60, 66], fog, t)); g.fillRect(b0[0] - u * 0.03, b0[1] - u * 1.9, u * 0.06, u * 1.4); rr(b0[0] - bw * 0.62, b0[1] - u * 2.2, bw * 1.24, u * 0.5, rgb(mix([225, 6, 0], fog, t)), u * 0.06); g.fillStyle = rgb(mix([255, 255, 255], fog, t)); g.beginPath(); g.arc(b0[0] - bw * 0.42, b0[1] - u * 1.95, u * 0.17, 0, 7); g.fill(); if (u > 22) { txt('B', b0[0] - bw * 0.42, b0[1] - u * 1.94, u * 0.24, '#e10600', 'center', 900); g.save(); g.font = '800 ' + u * 0.15 + 'px system-ui, sans-serif'; const tw = g.measureText(o.name).width, k = Math.min(1, bw * 0.8 / tw); g.translate(b0[0] + bw * 0.14, b0[1] - u * 1.95); g.scale(k, 1); txt(o.name, 0, 0, u * 0.15, '#fff'); g.restore(); } }
    }
  }
  /* vehículo visto de atrás: cara trasera, techo y un costado, para que tenga volumen */
  function drawVeh(o, p) {
    const fog = p.fog, zN = Math.max(o.z - o.len / 2, NEAR), zF = o.z + o.len / 2, bus = o.k === 'bus', tren = o.k === 'tren', hw = bus || tren ? 0.44 : o.k === 'van' ? 0.4 : 0.36, H0 = tren ? 1.9 : bus ? 1.62 : o.k === 'van' ? 1.25 : 0.82, clr = 0.14;
    const c1 = tren ? [200, 30, 30] : bus ? hex(o.line.c1) : o.k === 'taxi' ? [26, 26, 30] : o.k === 'van' ? [236, 236, 240] : (o.col || (o.col = pick([[70, 110, 190], [190, 70, 70], [120, 130, 140], [230, 230, 230], [60, 130, 110]])));
    const c2 = tren ? [245, 197, 24] : bus ? hex(o.line.c2) : o.k === 'taxi' ? [245, 197, 24] : mix(c1, [0, 0, 0], 0.2);
    const nl = P(o.x - hw, clr, zN), nr = P(o.x + hw, clr, zN), ntl = P(o.x - hw, H0, zN), ntr = P(o.x + hw, H0, zN), fl = P(o.x - hw, clr, zF), fr = P(o.x + hw, clr, zF), ftl = P(o.x - hw, H0, zF), ftr = P(o.x + hw, H0, zF), s = nl[2], t = fogT(s), u = LW * s;
    const sh = P(o.x, 0, zN); g.fillStyle = 'rgba(0,0,0,' + 0.28 * (1 - t) + ')'; g.beginPath(); g.ellipse(sh[0], sh[1], u * hw * 1.15, u * 0.09, 0, 0, 7); g.fill();
    const side = o.x > S.px + 0.15 ? -1 : o.x < S.px - 0.15 ? 1 : 0;      /* el costado que se ve es el que mira al jugador */
    if (side) { const a = side < 0 ? nl : nr, b = side < 0 ? ntl : ntr, c = side < 0 ? ftl : ftr, d = side < 0 ? fl : fr, sx = o.x + side * hw; quad(a, b, c, d, rgb(mix(mix(c1, [0, 0, 0], 0.16), fog, t)));
      if (bus || tren || o.k === 'taxi') quad(P(sx, clr + 0.34, zN), P(sx, clr + 0.56, zN), P(sx, clr + 0.56, zF), P(sx, clr + 0.34, zF), rgb(mix(c2, fog, t)));
      if (bus || tren) { quad(P(sx, H0 - 0.62, zN + 0.2), P(sx, H0 - 0.16, zN + 0.2), P(sx, H0 - 0.16, zF - 0.2), P(sx, H0 - 0.62, zF - 0.2), rgb(mix([40, 56, 80], fog, t))); if (bus && o.z > 1) { const za = side < 0 ? zN + 0.5 : zN + 1.9, zb = side < 0 ? zN + 1.9 : zN + 0.5; textOn(o.line.n, P(sx, clr + 1.0, za), P(sx, clr + 1.0, zb), P(sx, clr + 0.6, za), rgb(mix([20, 20, 24], fog, t)), 900); } } }
    quad(ntl, ntr, ftr, ftl, rgb(mix(mix(c1, [255, 255, 255], 0.22), fog, t)));
    /* cara trasera */
    const x0 = nl[0], x1 = nr[0], yB = nl[1], yT = ntl[1], bw = x1 - x0, bh = yB - yT; if (bw < 3) return;
    rr(x0, yT, bw, bh, rgb(mix(c1, fog, t)), bw * 0.08);
    if (tren) { rr(x0 + bw * 0.1, yT + bh * 0.1, bw * 0.8, bh * 0.36, rgb(mix([24, 30, 44], fog, t)), bw * 0.05); g.fillStyle = rgb(mix(c2, fog, t)); g.fillRect(x0, yT + bh * 0.56, bw, bh * 0.1); g.fillStyle = 'rgba(255,250,220,' + (1 - t) + ')'; g.beginPath(); g.arc(x0 + bw * 0.22, yT + bh * 0.8, bw * 0.07, 0, 7); g.arc(x0 + bw * 0.78, yT + bh * 0.8, bw * 0.07, 0, 7); g.fill(); if (bw > 26) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x0 + bw / 2, yT + bh * 0.28, bw * 0.13, 0, 7); g.fill(); txt('B', x0 + bw / 2, yT + bh * 0.285, bw * 0.19, '#e10600', 'center', 900); } return; }
    g.fillStyle = rgb(mix(c2, fog, t)); g.fillRect(x0, yT + bh * (bus ? 0.6 : 0.58), bw, bh * (bus ? 0.1 : 0.12));
    rr(x0 + bw * 0.1, yT + bh * (bus ? 0.2 : 0.1), bw * 0.8, bh * (bus ? 0.34 : 0.38), rgb(mix([34, 46, 66], fog, t)), bw * 0.05);
    if (bus) { rr(x0 + bw * 0.16, yT + bh * 0.035, bw * 0.68, bh * 0.14, rgb(mix([14, 14, 16], fog, t)), bw * 0.03); if (bw > 20) { g.save(); g.shadowColor = '#ffb020'; g.shadowBlur = p.night > 0.3 ? 8 : 0; txt(o.line.n + (o.line.dest ? ' ' + o.line.dest : ''), x0 + bw / 2, yT + bh * 0.108, bh * 0.12, '#ffb020', 'center', 900); g.restore(); rr(x0 + bw * 0.33, yT + bh * 0.72, bw * 0.34, bh * 0.2, rgb(mix([248, 248, 250], fog, t)), bw * 0.03); txt(o.line.n, x0 + bw / 2, yT + bh * 0.825, bh * 0.16, rgb(mix([20, 20, 24], fog, t)), 'center', 900); } }
    if (o.k === 'taxi' && bw > 16) { rr(x0 + bw * 0.38, yT - bh * 0.13, bw * 0.24, bh * 0.14, '#f5c518', 2); }
    const blink = o.sw && o.sw.t < 1 && Math.floor(S.t * 7) % 2 === 0, bl = o.sw && o.sw.to < o.lane ? 0 : 1, brake = p.night > 0.3 ? 1 : 0.85;
    g.fillStyle = 'rgba(255,60,50,' + brake * (1 - t * 0.6) + ')'; g.fillRect(x0 + bw * 0.06, yT + bh * 0.74, bw * 0.14, bh * 0.1); g.fillRect(x0 + bw * 0.8, yT + bh * 0.74, bw * 0.14, bh * 0.1);
    if (blink) { g.fillStyle = '#ffb020'; g.beginPath(); g.arc(x0 + bw * (bl ? 0.9 : 0.1), yT + bh * 0.62, bw * 0.09, 0, 7); g.fill(); }
    g.fillStyle = rgb(mix([18, 18, 20], fog, t)); g.fillRect(x0 + bw * 0.04, yB - bh * 0.04, bw * 0.2, u * 0.16); g.fillRect(x0 + bw * 0.76, yB - bh * 0.04, bw * 0.2, u * 0.16);
  }
  function drawObs(o, p) {
    if (FULL[o.k]) { if (o.warn && o.z > 30) { const a = P(o.x - 0.48, 0, -2), b = P(o.x + 0.48, 0, -2), c = P(o.x + 0.48, 0, 40), d = P(o.x - 0.48, 0, 40); quad(a, b, c, d, 'rgba(225,6,0,' + (0.18 + 0.22 * Math.abs(Math.sin(S.t * 12))) + ')'); const m = P(o.x, 0.9, 6); txt('⚠️', m[0], m[1], LW * 0.5 * m[2]); } return drawVeh(o, p); }
    if (o.z < NEAR) return; const b = P(o.x, 0, o.z), s = b[2], t = fogT(s), u = LW * s, fog = p.fog, X = b[0], Y = b[1];
    g.fillStyle = 'rgba(0,0,0,' + 0.24 * (1 - t) + ')'; g.beginPath(); g.ellipse(X, Y, u * 0.34, u * 0.06, 0, 0, 7); g.fill();
    if (o.k === 'cono') { [-0.24, 0.24].forEach(dx => { g.fillStyle = rgb(mix([240, 110, 30], fog, t)); g.beginPath(); g.moveTo(X + dx * u - u * 0.13, Y); g.lineTo(X + dx * u, Y - u * 0.44); g.lineTo(X + dx * u + u * 0.13, Y); g.fill(); g.fillStyle = rgb(mix([255, 255, 255], fog, t)); g.fillRect(X + dx * u - u * 0.07, Y - u * 0.26, u * 0.14, u * 0.07); }); }
    else if (o.k === 'pozo') { g.fillStyle = rgb(mix([20, 18, 22], fog, t)); g.beginPath(); g.ellipse(X, Y - u * 0.02, u * 0.4, u * 0.12, 0, 0, 7); g.fill(); g.fillStyle = rgb(mix([150, 150, 160], fog, t)); g.save(); g.translate(X + u * 0.1, Y - u * 0.05); g.rotate(-0.1); g.fillRect(-u * 0.3, -u * 0.05, u * 0.6, u * 0.07); g.restore(); if (Math.floor(S.t * 4) % 2) { g.fillStyle = '#ffb020'; g.beginPath(); g.arc(X - u * 0.36, Y - u * 0.3, u * 0.06, 0, 7); g.fill(); } g.fillStyle = rgb(mix([60, 60, 66], fog, t)); g.fillRect(X - u * 0.375, Y - u * 0.28, u * 0.03, u * 0.28); }
    else if (o.k === 'valla') { g.fillStyle = rgb(mix([230, 230, 232], fog, t)); g.fillRect(X - u * 0.42, Y - u * 0.46, u * 0.84, u * 0.2); g.fillStyle = rgb(mix([225, 6, 0], fog, t)); for (let i = 0; i < 4; i++) g.fillRect(X - u * 0.42 + i * u * 0.22, Y - u * 0.46, u * 0.11, u * 0.2); g.fillStyle = rgb(mix([70, 70, 76], fog, t)); g.fillRect(X - u * 0.38, Y - u * 0.3, u * 0.05, u * 0.3); g.fillRect(X + u * 0.33, Y - u * 0.3, u * 0.05, u * 0.3); }
    else if (o.k === 'perro') { g.fillStyle = rgb(mix([150, 110, 70], fog, t)); rr(X - u * 0.24, Y - u * 0.3, u * 0.42, u * 0.2, g.fillStyle, u * 0.08); g.beginPath(); g.arc(X + u * 0.22, Y - u * 0.32, u * 0.11, 0, 7); g.fill(); g.fillRect(X - u * 0.2, Y - u * 0.14, u * 0.05, u * 0.14); g.fillRect(X + u * 0.1, Y - u * 0.14, u * 0.05, u * 0.14); }
    else if (o.k === 'barrera') { g.fillStyle = rgb(mix([70, 70, 76], fog, t)); g.fillRect(X - u * 0.48, Y - u * 1.5, u * 0.07, u * 1.5); g.fillRect(X + u * 0.41, Y - u * 1.5, u * 0.07, u * 1.5); g.fillStyle = rgb(mix([245, 197, 24], fog, t)); g.fillRect(X - u * 0.48, Y - u * 1.5, u * 0.96, u * 0.56); g.fillStyle = rgb(mix([20, 20, 24], fog, t)); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X - u * 0.48 + i * u * 0.2, Y - u * 0.94); g.lineTo(X - u * 0.38 + i * u * 0.2, Y - u * 0.94); g.lineTo(X - u * 0.28 + i * u * 0.2, Y - u * 1.5); g.lineTo(X - u * 0.38 + i * u * 0.2, Y - u * 1.5); g.fill(); } if (u > 34) txt('⬇ AGACHATE', X, Y - u * 0.7, u * 0.13, 'rgba(255,255,255,.9)'); }
    else if (o.k === 'paloma') { const fl = Math.sin(S.t * 18 + o.z) * u * 0.14, py = Y - u * 1.15; g.fillStyle = rgb(mix([150, 150, 165], fog, t)); g.beginPath(); g.ellipse(X, py, u * 0.16, u * 0.09, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(X - u * 0.05, py); g.lineTo(X - u * 0.42, py - fl - u * 0.06); g.lineTo(X - u * 0.1, py + u * 0.05); g.fill(); g.beginPath(); g.moveTo(X + u * 0.05, py); g.lineTo(X + u * 0.42, py - fl - u * 0.06); g.lineTo(X + u * 0.1, py + u * 0.05); g.fill(); g.beginPath(); g.arc(X + u * 0.02, py - u * 0.1, u * 0.06, 0, 7); g.fill(); }
  }
  function drawItem(it, p) {
    if (it.z < NEAR) return; const b = P(it.x, it.yh + (it.k === 'part' ? Math.sin(S.t * 5 + it.z) * 0.06 : 0), it.z), s = b[2], u = LW * s, X = b[0], Y = b[1], al = clamp(s * 5, 0, 1); g.globalAlpha = al;
    if (it.k === 'part') { const sz = u * (it.want ? 0.62 : 0.44), im = IMG[it.part.id]; if (it.want) { g.strokeStyle = '#5dff9b'; g.lineWidth = Math.max(1.5, u * 0.05); g.beginPath(); g.arc(X, Y, sz * 0.72 + Math.sin(S.t * 8) * u * 0.03, 0, 7); g.stroke(); g.fillStyle = 'rgba(93,255,155,.22)'; g.fill(); } else if (it.part.v >= 8) { g.fillStyle = 'rgba(245,197,24,.28)'; g.beginPath(); g.arc(X, Y, sz * 0.66, 0, 7); g.fill(); } if (im && im.complete && im.naturalWidth) g.drawImage(im, X - sz / 2, Y - sz / 2, sz, sz); else coinIcon(X, Y, sz * (it.part.id === 'coin10' ? 0.46 : 0.32)); }
    else if (it.k === 'pow') { const r = u * 0.3; g.fillStyle = 'rgba(93,255,155,.25)'; g.beginPath(); g.arc(X, Y, r * 1.35 + Math.sin(S.t * 7) * r * 0.1, 0, 7); g.fill(); g.fillStyle = '#12301e'; g.strokeStyle = '#5dff9b'; g.lineWidth = Math.max(1.5, u * 0.045); g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.stroke(); txt(POWERS[it.pw].ic, X, Y + r * 0.06, r * (it.pw === 'x2' ? 0.7 : 1.05)); }
    else if (it.k === 'subte') { const r = u * 0.34; g.fillStyle = 'rgba(225,6,0,.3)'; g.beginPath(); g.arc(X, Y - r, r * 1.5 + Math.sin(S.t * 7) * r * 0.12, 0, 7); g.fill(); g.fillStyle = '#e10600'; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, u * 0.05); g.beginPath(); g.arc(X, Y - r, r, 0, 7); g.fill(); g.stroke(); txt('B', X, Y - r * 0.96, r * 1.25, '#fff', 'center', 900); if (u > 30) txt('BONUS', X, Y - r * 2.5, u * 0.16, '#fff', 'center', 900); }
    else if (it.k === 'entrega') { const pl = P(it.x - 0.46, 0, it.z), pr = P(it.x + 0.46, 0, it.z); quad(P(it.x - 0.46, 0, it.z - 0.9), P(it.x + 0.46, 0, it.z - 0.9), P(it.x + 0.46, 0, it.z + 0.9), P(it.x - 0.46, 0, it.z + 0.9), 'rgba(93,255,155,' + (0.3 + 0.2 * Math.sin(S.t * 8)) + ')'); g.fillStyle = '#12301e'; g.fillRect(pl[0] - u * 0.03, pl[1] - u * 1.6, u * 0.06, u * 1.6); g.fillRect(pr[0] - u * 0.03, pr[1] - u * 1.6, u * 0.06, u * 1.6); rr(pl[0] - u * 0.05, pl[1] - u * 1.95, pr[0] - pl[0] + u * 0.1, u * 0.4, '#3bb54a', u * 0.06); if (u > 20) txt('ENTREGA', X, pl[1] - u * 1.74, u * 0.19, '#fff', 'center', 900); if (u > 30) txt('🙋', X + u * 0.62, pl[1] - u * 0.36, u * 0.6); }
    g.globalAlpha = 1;
  }
  function drawPlayer(p) {
    const b = P(S.px, 0, 0), u = LW, X = b[0], Y = b[1], jy = S.y * LW, sl = S.slide > 0 ? 0.62 : 1, sh = 1 - clamp(S.y * 0.5, 0, 0.6);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X, Y + u * 0.02, u * 0.3 * sh, u * 0.07 * sh, 0, 0, 7); g.fill();
    if (p.night > 0.3) { const hl = g.createLinearGradient(0, Y - u * 2.2, 0, Y); hl.addColorStop(0, 'rgba(255,240,190,0)'); hl.addColorStop(1, 'rgba(255,240,190,.22)'); g.fillStyle = hl; g.beginPath(); g.moveTo(X - u * 0.12, Y - jy - u * 0.2); g.lineTo(X + u * 0.12, Y - jy - u * 0.2); g.lineTo(X + u * 0.7, Y - u * 2.4); g.lineTo(X - u * 0.7, Y - u * 2.4); g.fill(); }
    if (S.inv > 0 && Math.floor(S.t * 14) % 2) return;
    g.save(); g.translate(X, Y - jy); g.rotate(S.lean * 0.3 + (S.mode === 'crash' ? (1 - S.crashT / 0.75) * 1.3 : 0)); g.scale(1, 1);
    if (S.pow.turbo > 0) { g.fillStyle = 'rgba(245,197,24,.3)'; g.beginPath(); g.ellipse(0, -u * 0.5, u * 0.5, u * 0.78, 0, 0, 7); g.fill(); }
    if (S.pow.escudo) { g.strokeStyle = 'rgba(93,255,155,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -u * 0.52 * sl, u * 0.46, u * 0.72 * sl, 0, 0, 7); g.stroke(); }
    /* moto: rueda, guardabarros, luz trasera y asiento */
    rr(-u * 0.065, -u * 0.34, u * 0.13, u * 0.34, '#141418', u * 0.05); rr(-u * 0.19, -u * 0.5, u * 0.38, u * 0.26, '#d8d8de', u * 0.07); rr(-u * 0.22, -u * 0.56, u * 0.44, u * 0.1, '#23232b', u * 0.04); rr(-u * 0.06, -u * 0.4, u * 0.12, u * 0.06, '#ff3a30', u * 0.02);
    rr(-u * 0.3, -u * 0.47, u * 0.08, u * 0.06, '#e8a020', u * 0.02); rr(u * 0.22, -u * 0.47, u * 0.08, u * 0.06, '#e8a020', u * 0.02);
    /* repartidor: piernas, campera, mochila térmica, casco */
    rr(-u * 0.25, -u * 0.6, u * 0.12, u * 0.26, '#2a3550', u * 0.05); rr(u * 0.13, -u * 0.6, u * 0.12, u * 0.26, '#2a3550', u * 0.05);
    g.translate(0, -u * 0.56); g.scale(1, sl);
    rr(-u * 0.2, -u * 0.5, u * 0.4, u * 0.5, '#23232b', u * 0.09); rr(-u * 0.31, -u * 0.46, u * 0.12, u * 0.34, '#23232b', u * 0.05); rr(u * 0.19, -u * 0.46, u * 0.12, u * 0.34, '#23232b', u * 0.05);
    rr(-u * 0.24, -u * 0.52, u * 0.48, u * 0.46, '#e10600', u * 0.05); rr(-u * 0.24, -u * 0.52, u * 0.48, u * 0.09, '#b00500', u * 0.04); rr(-u * 0.13, -u * 0.36, u * 0.26, u * 0.2, '#fff', u * 0.03); rr(-u * 0.09, -u * 0.32, u * 0.18, u * 0.12, '#0a0a0a', u * 0.02);
    g.fillStyle = '#f2f2f4'; g.beginPath(); g.arc(0, -u * 0.66, u * 0.17, 0, 7); g.fill(); rr(-u * 0.17, -u * 0.68, u * 0.34, u * 0.06, '#e10600', u * 0.02); rr(-u * 0.13, -u * 0.6, u * 0.26, u * 0.07, '#23232b', u * 0.03);
    g.restore();
  }
  function coinIcon(x, y, r) { g.fillStyle = '#b97f00'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(x, y, r * 0.82, 0, 7); g.fill(); g.font = '900 ' + r * 0.95 + 'px Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif'; g.fillStyle = '#7a4a00'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GS', x, y + r * 0.06); }
  /* letras de GameShop: se recortan del logo real (misma tipografía y color), una versión gris para las que faltan */
  const LETB = [[17, 95], [103, 174], [183, 295], [304, 376], [382, 455], [463, 536], [545, 619], [628, 702]], LET = [];
  function letInit() { if (LET.length || LET.busy) return; LET.busy = true; const im = new Image(); im.onload = () => { LETB.forEach((b, i) => { const wd = b[1] - b[0] + 5, mk2 = gray => { const c = document.createElement('canvas'); c.width = wd; c.height = 150; const x = c.getContext('2d'); x.drawImage(im, b[0] - 2, 15, wd, 150, 0, 0, wd, 150); const d = x.getImageData(0, 0, wd, 150), p = d.data; for (let q = 0; q < p.length; q += 4) { const m = Math.max(p[q], p[q + 1], p[q + 2]); p[q + 3] = m; if (gray) { p[q] = p[q + 1] = p[q + 2] = 150; p[q + 3] = m * 0.5; } } x.putImageData(d, 0, 0); return c; }; LET[i] = { on: mk2(false), off: mk2(true), w: wd }; }); LET.ok = true; }; im.src = GS.LOGO; }
  const py0 = () => (S._py || 130) + 36;
  function wordLayout(H, cx, y) { const tot = LETB.reduce((a, b) => a + (b[1] - b[0] + 13), 0), sc = H / 150; let x = cx - tot * sc / 2; return LETB.map(b => { const r = { x, y, w: (b[1] - b[0] + 5) * sc, h: H }; x += (b[1] - b[0] + 13) * sc; return r; }); }
  function drawWord(fx, y) {      /* la palabra en gris con las letras conseguidas en su color; la recién agarrada entra volando desde el centro */
    if (!LET.ok) return; const have = S.letras || 0, a = clamp((4 - fx.t) * 2, 0, 1), L = wordLayout(34, w / 2, y), tw = L[7].x + L[7].w - L[0].x; g.globalAlpha = a; rr(L[0].x - 12, y - 8, tw + 24, 50, 'rgba(10,10,14,.86)', 14);
    L.forEach((r, i) => { const fly = i === fx.i && fx.t < 0.9; g.drawImage(i < have && !fly ? LET[i].on : LET[i].off, r.x, r.y, r.w, r.h); });
    if (fx.t < 0.9) { const k = fx.t / 0.9, e = k * k * (3 - 2 * k), r = L[fx.i], zs = 1 + (1 - e) * 4.5 * Math.min(1, fx.t * 6), cx0 = w / 2, cy0 = h * 0.42, cx = cx0 + (r.x + r.w / 2 - cx0) * e, cy = cy0 + (r.y + r.h / 2 - cy0) * e; g.drawImage(LET[fx.i].on, cx - r.w * zs / 2, cy - r.h * zs / 2, r.w * zs, r.h * zs); }
    else if (fx.t < 1.3) { const r = L[fx.i], q = (fx.t - 0.9) / 0.4; g.strokeStyle = 'rgba(245,197,24,' + (1 - q) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(r.x + r.w / 2, r.y + r.h / 2, 14 + q * 26, 0, 7); g.stroke(); }
    if (fx.full && fx.t > 1) txt('🎁 ' + TX.letras.completo, w / 2, y + 58, 14, '#f5c518', 'center', 900); g.globalAlpha = 1; }
  const wordHtml = n => LET.ok ? '<div class="dlv-word">' + LET.map((l, i) => '<img src="' + (i < n ? l.on : l.off).toDataURL() + '" alt="">').join('') + '</div>' : '';
  function drawHud() {
    if (S.rainK > 0.02) { g.strokeStyle = 'rgba(205,220,255,' + 0.4 * S.rainK + ')'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 80; i++) { const x = ((i * 97.3 + S.t * 240) % (w + 80)) - 40, y = ((i * 53.7 + S.t * (900 + (i % 5) * 70)) % (h + 60)) - 30; g.moveTo(x, y); g.lineTo(x - 6, y + 22); } g.stroke(); }
    const pad = 12, top = 10 + (S.safeT || 0);
    rr(pad, top, w * 0.4, 46, 'rgba(10,10,14,.72)', 12); txt(Math.floor(S.score).toLocaleString('es-AR'), pad + 12, top + 18, 22, '#fff', 'left', 900); txt(fill(TX.hud.record, { n: nf(Math.max(S.best, S.score)) }), pad + 12, top + 36, 11, '#c9c9d2', 'left', 700);
    rr(w - pad - 92 - 46, top, 92, 34, 'rgba(10,10,14,.72)', 12); coinIcon(w - pad - 92 - 46 + 20, top + 17, 10); txt(String(S.coins), w - pad - 46 - 46 + 12, top + 18, 16, '#f5c518', 'center', 900);
    if (S.combo >= 6) txt(fill(TX.hud.combo, { n: (1 + Math.floor(S.combo / 6) * 0.5).toLocaleString('es-AR') }), w - pad - 92, top + 50, 13, '#f5c518', 'center', 900);
    /* pedido */
    const oy = top + 54; if (S.order) { const o = S.order, k = clamp(o.t / o.max, 0, 1), age = S.t - o.born, col = o.got ? '#3bb54a' : k < 0.3 ? '#e10600' : '#f5c518', im = IMG[o.part.id], pul = 0.5 + 0.5 * Math.sin(S.t * 7), X = TX.pedido;
      if (age < 2.4 && !o.got) {      /* llega el pedido: tarjeta grande, como una notificación */
        const a = clamp(age * 5, 0, 1) * clamp((2.4 - age) * 4, 0, 1), cw = Math.min(w - 40, 330), cx = w / 2 - cw / 2, cy = h * 0.2 - (1 - a) * 30; g.globalAlpha = a; rr(cx, cy, cw, 104, 'rgba(10,10,14,.92)', 18); g.strokeStyle = '#f5c518'; g.lineWidth = 3; g.beginPath(); g.roundRect(cx, cy, cw, 104, 18); g.stroke();
        rr(cx + 14, cy - 12, 150, 24, '#f5c518', 12); txt('📱 ' + X.nuevo, cx + 89, cy + 1, 13, '#17171c', 'center', 900); if (im && im.complete && im.naturalWidth) { const sz = 60 + Math.sin(age * 10) * 3; g.drawImage(im, cx + 16 + (60 - sz) / 2, cy + 26 + (60 - sz) / 2, sz, sz); }
        txt(o.part.name.charAt(0).toUpperCase() + o.part.name.slice(1), cx + 90, cy + 42, 22, '#fff', 'left', 900); txt(o.c.t + ' · ' + o.barrio, cx + 90, cy + 66, 13, '#c9c9d2', 'left', 700); txt(X.buscalo, cx + 90, cy + 86, 12.5, '#f5c518', 'left', 800); g.globalAlpha = 1; }
      rr(pad, oy, w - pad * 2, 50, o.got ? 'rgba(16,52,26,.9)' : 'rgba(10,10,14,.78)', 12); g.strokeStyle = col; g.lineWidth = 2 + (o.got && S.t - o.gotT < 1.5 ? pul * 3 : 0); g.beginPath(); g.roundRect(pad, oy, w - pad * 2, 50, 12); g.stroke();
      if (im && im.complete && im.naturalWidth) { const sz = o.got ? 36 : 34 + pul * 4; g.drawImage(im, pad + 8 + (36 - sz) / 2, oy + 7 + (36 - sz) / 2, sz, sz); } if (o.got) { g.fillStyle = '#3bb54a'; g.beginPath(); g.arc(pad + 40, oy + 40, 9, 0, 7); g.fill(); txt('✔', pad + 40, oy + 41, 11, '#fff', 'center', 900); }
      txt(o.got ? X.paso2 : X.paso1, pad + 54, oy + 13, 10.5, col, 'left', 900); { const lbl = o.got ? fill(X.llevalo, o) : fill(X.busca, { x: o.part.name }), room = w - pad * 2 - 54 - 96; let fs = Math.min(16, w * 0.04); g.font = '900 ' + fs + 'px system-ui, sans-serif'; const mw = g.measureText(lbl).width; if (mw > room) fs = Math.max(10, fs * room / mw); txt(lbl, pad + 54, oy + 31, fs, '#fff', 'left', 900); }
      rr(w - pad - 84, oy + 28, 74, 8, 'rgba(255,255,255,.18)', 4); rr(w - pad - 84, oy + 28, 74 * k, 8, col, 4); txt(Math.ceil(o.t) + ' s', w - pad - 47, oy + 15, 13, col, 'center', 900); }
    if (S.done) { const d = S.done, a = clamp(d.t * 2.5, 0, 1), z = 1 + clamp(d.t - 1.8, 0, 0.4) * 1.5, cy = h * 0.26; g.globalAlpha = a; g.save(); g.translate(w / 2, cy); g.scale(z, z); rr(-140, -44, 280, 88, 'rgba(16,52,26,.94)', 18); g.strokeStyle = '#5dff9b'; g.lineWidth = 3; g.beginPath(); g.roundRect(-140, -44, 280, 88, 18); g.stroke();
      txt('📦 ' + TX.pedido.entregado, 0, -22, 21, '#fff', 'center', 900); txt('+' + nf(d.bonus), -54, 12, 24, '#5dff9b', 'center', 900); coinIcon(30, 12, 11); txt('+' + d.mon, 66, 13, 22, '#f5c518', 'center', 900); if (d.streak > 1) txt(fill(TX.pedido.racha, { n: d.streak }), 0, 34, 11.5, '#c9c9d2', 'center', 800); g.restore(); g.globalAlpha = 1; }
    if (S.letFx) drawWord(S.letFx, S.done ? h * 0.26 + 60 : py0());
    /* potenciadores activos */
    const py = oy + 58; { let bx = 8; const by = h * 0.4, bh = 84; ['iman', 'turbo', 'x2', 'escudo'].forEach(k => { const on = k === 'escudo' ? S.pow.escudo : S.pow[k] > 0; if (!on) return; const P2 = POWERS[k], q = k === 'escudo' ? 1 : clamp(S.pow[k] / P2.t, 0, 1), low = q < 0.25 && Math.floor(S.t * 8) % 2;
        g.fillStyle = 'rgba(10,10,14,.78)'; g.beginPath(); g.arc(bx + 13, by, 13, 0, 7); g.fill(); g.strokeStyle = P2.col; g.lineWidth = 2; g.stroke(); txt(P2.ic, bx + 13, by + 1, k === 'x2' ? 12 : 14, P2.col, 'center', 900);
        if (k !== 'escudo') { rr(bx + 10, by + 17, 6, bh, 'rgba(10,10,14,.6)', 3); if (!low) rr(bx + 10, by + 17 + bh * (1 - q), 6, bh * q, P2.col, 3); } bx += 30; });
      if (S.powNew && (S.powNew.t -= 1 / 60) > 0) { const P2 = POWERS[S.powNew.k], a = clamp(S.powNew.t * 2, 0, 1); g.globalAlpha = a; const m = TX.poder[S.powNew.k]; g.font = '900 15px system-ui, sans-serif'; const tw = g.measureText(m).width + 30; rr(w / 2 - tw / 2, h * 0.24, tw, 30, P2.col, 15); txt(m, w / 2, h * 0.24 + 16, 15, '#17171c', 'center', 900); g.globalAlpha = 1; } }
    S._py = py; { const hy = py + 34; let line = S.sub ? '🚇 ' + fill(TX.hud.subte, { n: Math.max(0, Math.round(S.sub.len)) }) : '', col = '#e10600'; const gt = null;

      if (line) { g.font = '900 14px system-ui, sans-serif'; const tw = g.measureText(line).width + 28; rr(w / 2 - tw / 2, hy, tw, 28, col, 14); txt(line, w / 2, hy + 15, 14, gt ? '#17171c' : '#fff', 'center', 900); } }
    if (S.banner && !(S.order && !S.order.got && S.t - S.order.born < 2.4) && !S.done) { const a = clamp(S.banner.t, 0, 1) * clamp((3 - S.banner.t) * 3, 0, 1); g.globalAlpha = clamp(a * 1.4, 0, 1); g.font = '900 15px system-ui, sans-serif'; const tw = g.measureText(S.banner.s).width + 28; rr(w / 2 - tw / 2, py + 68, tw, 28, 'rgba(10,10,14,.82)', 14); txt(S.banner.s, w / 2, py + 83, 15, '#fff', 'center', 900); g.globalAlpha = 1; }
    if (S.tut) { const T2 = TX.tut, m = S.tut.i === 0 ? T2.carril : S.tut.i === 1 ? (S.tut.again ? T2.otra + ' ' : '') + T2.saltar : S.tut.i === 2 ? (S.tut.again ? T2.otra + ' ' : '') + T2.agachar : S.tut.i === 3 ? T2.camion : T2.listo, ic = ['👈👉', '👆', '👇', '🚚', '🛵'][S.tut.i], big = S.slow < 1, by = h * 0.3, bob = Math.sin(performance.now() / 140) * 6;
      let fs = Math.min(19, w * 0.048); g.font = '900 ' + fs + 'px system-ui, sans-serif'; const mw = g.measureText(m).width; if (mw > w - 60) fs *= (w - 60) / mw; const tw = Math.min(w - 24, mw + 40); rr(w / 2 - tw / 2, by, tw, 46, big ? '#e10600' : 'rgba(10,10,14,.86)', 16); txt(m, w / 2, by + 24, fs, '#fff', 'center', 900);
      g.font = (big ? 54 : 40) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(ic, w / 2 + (S.tut.i === 0 ? bob : 0), by + 96 + (S.tut.i === 1 ? -Math.abs(bob) * 2 : S.tut.i === 2 ? Math.abs(bob) * 2 : 0)); }
    if (S.fade > 0) { g.fillStyle = 'rgba(6,6,10,' + clamp(S.fade, 0, 1) + ')'; g.fillRect(0, 0, w, h); }
  }
  function draw3d() {      /* la escena la dibuja Three.js; acá encima van los carteles flotantes y el marcador */
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); const p = pal(); R3.render(S, p, zoneAt(S.dist).id, STATIONS);
    if (p.night > 0.5 && !S.sub && zoneAt(S.dist).id === 'noche') { g.strokeStyle = 'rgba(190,210,255,.28)'; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const rx = (i * 61.7 + S.t * 240) % w, ry = (i * 113.3 + S.t * 900) % h; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 3, ry + 13); g.stroke(); } }
    S.pops.slice(-3).forEach((o, i) => { g.globalAlpha = clamp(o.t * 2, 0, 1); g.font = '900 14px system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.75)'; g.textAlign = 'center'; g.textBaseline = 'middle'; const X = w / 2, Y = (S._py || 130) + 112 + i * 20; g.strokeText(o.s, X, Y); g.fillStyle = o.c; g.fillText(o.s, X, Y); }); g.globalAlpha = 1;
    if (S.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + S.flash + ')'; g.fillRect(0, 0, w, h); }
    if (S.mode !== 'ready') drawHud(); if (S.showFps) txt(Math.round(fpsA) + ' fps', 10, h - 14, 11, 'rgba(255,255,255,.7)', 'left', 700);
  }
  function draw() {
    if (R3) return draw3d();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); if (S.shake > 0) g.translate(rnd(-1, 1) * S.shake * 7, rnd(-1, 1) * S.shake * 7);
    const p = drawWorld(), list = [];
    S.scen.forEach(o => list.push([o.z + (o.dep || 0) * 0.5, 0, o])); S.obs.forEach(o => list.push([o.z, 1, o])); S.items.forEach(o => { if (!o.got) list.push([o.z + 0.01, 2, o]); });
    list.sort((a, b) => b[0] - a[0]); let drawn = false;
    for (const e of list) { if (!drawn && e[0] < 0 && e[1] !== 0) { drawPlayer(p); drawn = true; } if (e[1] === 0) drawScen(e[2], p); else if (e[1] === 1) drawObs(e[2], p); else drawItem(e[2], p); }
    if (!drawn) drawPlayer(p);
    S.fx.forEach(f => { const q = P(f.x, f.y, 0.2); g.globalAlpha = clamp(f.t * 2.5, 0, 1); g.fillStyle = f.c; g.beginPath(); g.arc(q[0], q[1], f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    if (S.sp > 15 && S.mode === 'run') { g.strokeStyle = 'rgba(255,255,255,' + clamp((S.sp - 15) / 30, 0, 0.3) + ')'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const sx = (i * 173 + S.t * 900 * (i % 2 ? 1 : 0.7)) % w, side = i % 2 ? w - 20 - (sx % 60) : 20 + (sx % 60), yy = y0 + ((i * 97 + S.t * 700) % (h - y0)); g.beginPath(); g.moveTo(side, yy); g.lineTo(side, yy + 46); g.stroke(); } }
    if (p.night > 0.5 && !S.sub && zoneAt(S.dist).id === 'noche') { g.strokeStyle = 'rgba(190,210,255,.28)'; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const rx = (i * 61.7 + S.t * 240) % w, ry = (i * 113.3 + S.t * 900) % h; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 3, ry + 13); g.stroke(); } }
    S.pops.forEach(o => { const q = P(o.x, o.yh + (1.1 - o.t) * 0.6, 0); g.globalAlpha = clamp(o.t * 2, 0, 1); g.font = '900 ' + Math.min(22, w * 0.054) + 'px system-ui, sans-serif'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.7)'; g.textAlign = 'center'; g.textBaseline = 'middle'; const X = clamp(q[0], 90, w - 90); g.strokeText(o.s, X, q[1]); g.fillStyle = o.c; g.fillText(o.s, X, q[1]); }); g.globalAlpha = 1;
    g.restore(); if (S.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + S.flash + ')'; g.fillRect(0, 0, w, h); }
    if (S.mode !== 'ready') drawHud();
  }
  function frame(t) { raf = requestAnimationFrame(frame); if (!S) return; const raw = (t - last) / 1000 || 0, dt = Math.min(0.05, raw); last = t; if (raw > 0) fpsA = fpsA * 0.95 + (1 / raw) * 0.05; if (R3 && S.mode === 'run' && S.t > 4 && fpsA < 34 && !S.ts && lowQ < 2) { lowQ++; fpsA = 45; if (lowQ === 1) R3.setBloom(false); else { GS.Store.set('dlvQ', 'baja'); size(); } }      /* si el equipo no da, primero se apaga el brillo y después baja la resolución */ if (!S.paused) for (let i = 0; i < (S.ts || 1); i++) step(dt); draw(); }

  /* ---------- pantallas ---------- */
  function showStart() {
    const st = GS.Store.get('dlv') || {}, I = TX.inicio; el('dlvOver').hidden = true; el('dlvStart').hidden = false;
    el('dlvStart').innerHTML = '<div class="dlv-card"><small>' + I.etiqueta + '</small><h2>' + I.titulo + '</h2><p>' + I.bajada + '</p><div class="dlv-how"><span>👈👉<b>' + I.carril + '</b></span><span>👆<b>' + I.saltar + '</b></span><span>👇<b>' + I.agacharse + '</b></span></div>' + (st.best ? '<p class="dlv-best">' + fill(I.record, { n: '<b>' + nf(st.best) + '</b>' }) + ' · <i class="gsc">GS</i> ' + nf(st.coins || 0) + '</p>' : '') + ((st.logros || {}).workaholic ? '<p class="dlv-logro">🏆 ' + TX.logro.titulo + '</p>' : '') + '<div class="dlv-wordbox">' + wordHtml(st.letras || 0) + '</div>' + misHtml(S.mis) + '<button class="btn" id="dlvGo">' + I.boton + '</button><button class="btn ghost" id="dlvShopB">🎨 ' + TX.tienda.boton + '</button><button class="btn ghost" id="dlvTutB">' + TX.tut.boton + '</button></div>';
    el('dlvGo').onclick = e => { e.stopPropagation(); act('go'); }; el('dlvShopB').onpointerdown = e => e.stopPropagation(); el('dlvShopB').onclick = e => { e.stopPropagation(); showShop(); }; el('dlvTutB').onpointerdown = e => e.stopPropagation(); el('dlvTutB').onclick = e => { e.stopPropagation(); forceTut = true; newGame(); act('go'); };
  }
  let shopTab = 'casco', shopSel = {};
  function showShop(msg) {      /* vestidor: arriba se ve al repartidor girando; abajo se elige, se prueba y recién después se compra */
    const st = store(), own = st.own || [], sk = st.skin || {}, X = TX.tienda, box = el('dlvShop'); el('dlvStart').hidden = true; box.hidden = false; S.shop = true;
    const cur = k => skinOf(k, sk).id, has = q => q.p === 0 || own.indexOf(q.id) >= 0, th = q => GS.THUMBS && GS.THUMBS[q.id] ? '<img src="' + GS.THUMBS[q.id] + '" alt="">' : q.sw ? '<i style="background:' + q.sw + '"></i>' : '<i class="cl">' + TAB_IC[shopTab] + '</i>';
    let body, act = '';
    if (shopTab === 'codigo') body = '<div class="dlv-code"><p>' + X.codigoTxt + '</p><input id="dlvCode" maxlength="14" placeholder="GS-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" id="dlvCodeB">' + X.canjear + '</button><small class="dlv-cred">' + X.creditos + '</small></div>';
    else { const list = SKINS[shopTab].filter(q => hasModel(q.id)), selId = shopSel[shopTab] || cur(shopTab), q = list.find(x => x.id === selId) || list[0];
      body = '<div class="dlv-sk">' + list.map(x => '<button data-id="' + x.id + '" class="' + (x.id === q.id ? 'sel ' : '') + (cur(shopTab) === x.id ? 'on' : has(x) ? 'has' : '') + '">' + th(x) + '<b>' + X.nombres[x.id] + '</b><span>' + (cur(shopTab) === x.id ? '✔ ' + X.puesto : has(x) ? X.tuyo : x.p < 0 ? '🎁 ' + X.conCodigo : '<i class="gsc">GS</i> ' + nf(x.p)) + '</span></button>').join('') + '</div>';
      const falta = q.p - (st.coins || 0);
      act = cur(shopTab) === q.id ? '<button class="btn ghost" disabled>✔ ' + X.puesto + '</button>' : has(q) ? '<button class="btn" id="dlvUse">' + X.usar + ' · ' + X.nombres[q.id] + '</button>' : q.p < 0 ? '<button class="btn ghost" id="dlvToCode">🎁 ' + X.soloCodigo + '</button>' : falta > 0 ? '<button class="btn ghost" disabled>' + fill(X.falta, { n: '<i class="gsc">GS</i> ' + nf(falta) }) + '</button>' : '<button class="btn buy" id="dlvBuy">' + X.comprar + ' · <i class="gsc">GS</i> ' + nf(q.p) + '</button>';
      if (shopTab === 'moto') { const cc = colOf(sk).id, own2 = st.own || []; body += '<h3 class="dlv-colh">' + X.color + '</h3><div class="dlv-cols">' + COLS.map(c => '<button data-c="' + c.id + '" class="' + (c.id === cc ? 'on' : '') + '" style="background:' + c.sw + '">' + (c.code && own2.indexOf(c.id) < 0 ? '🎁' : c.id === cc ? '✔' : '') + '</button>').join('') + '</div>'; }
      shopSel[shopTab] = q.id; const ov = {}; TABS.forEach(k => { if (shopSel[k]) ov[k] = shopSel[k]; }); applySkin(ov); }
    box.innerHTML = '<div class="dlv-vest"><div class="vh"><b>' + X.titulo + '</b><span><i class="gsc">GS</i> ' + nf(st.coins || 0) + '</span><button id="dlvShopX">' + X.volver + '</button></div>' + (msg ? '<p class="vm">' + msg + '</p>' : '') +
      '<div class="vt">' + TABS.concat(['codigo']).map(k => '<button data-t="' + k + '" class="' + (k === shopTab ? 'on' : '') + '">' + TAB_IC[k] + '<small>' + X[k] + '</small></button>').join('') + '</div><div class="vg">' + body + '</div><div class="va">' + act + '</div></div>';
    el('dlvShopX').onclick = () => { box.hidden = true; S.shop = false; shopSel = {}; applySkin(); showStart(); };
    box.querySelectorAll('.vt button').forEach(b => { b.onclick = () => { shopTab = b.dataset.t; GS.Audio.play('click'); showShop(); }; });
    box.querySelectorAll('.dlv-cols button').forEach(b => { b.onclick = () => { const c = COLS.find(x => x.id === b.dataset.c), s2 = store(); if (c.code && (s2.own || []).indexOf(c.id) < 0) { shopTab = 'codigo'; return showShop(X.soloCodigo); } s2.skin = s2.skin || {}; if (/^m[1-5x]$/.test(s2.skin.moto || '')) s2.skin.moto = 'm0'; s2.skin.col = c.id; GS.Store.set('dlv', s2); GS.Audio.play('click'); showShop(); }; });
    box.querySelectorAll('.dlv-sk button').forEach(b => { b.onclick = () => { shopSel[shopTab] = b.dataset.id; GS.Audio.play('click'); showShop(); }; });
    const put = (id, m) => { const s2 = store(); s2.skin = s2.skin || {}; s2.skin[shopTab] = id; GS.Store.set('dlv', s2); showShop(m); };
    if (el('dlvUse')) el('dlvUse').onclick = () => { GS.Audio.play('click'); put(shopSel[shopTab]); };
    if (el('dlvToCode')) el('dlvToCode').onclick = () => { shopTab = 'codigo'; showShop(); };
    if (el('dlvBuy')) el('dlvBuy').onclick = () => { const q = SKINS[shopTab].find(x => x.id === shopSel[shopTab]), s2 = store(); if (!q || (s2.coins || 0) < q.p) return; s2.coins -= q.p; s2.own = (s2.own || []).concat([q.id]); GS.Store.set('dlv', s2); GS.Audio.play('buy'); if (GS.track) GS.track('delivery_skin', { skin: q.id }); put(q.id, X.comprado); };
    if (el('dlvCodeB')) { el('dlvCodeB').onclick = () => { const m = redeem(el('dlvCode').value); showShop(m); }; el('dlvCode').onkeydown = e => { if (e.key === 'Enter') el('dlvCodeB').click(); }; }
  }
  function overLine() {      /* la frase depende de contra qué chocaste */
    const d = S.dead || {}, F = TX.fin.frases, k = d.k === 'bus' ? 'bus' : d.k === 'tope' ? 'tope' : d.k === 'perrox' ? 'perro' : d.k === 'car' || d.k === 'taxi' || d.k === 'van' ? 'auto' : d.k === 'cono' || d.k === 'valla' ? 'obra' : F[d.k] ? d.k : 'cualquiera';
    return fill(pick(Math.random() < 0.25 ? F.cualquiera : F[k]), { linea: d.line || '' });
  }
  function showGift() {      /* completaste GameShop: caja de regalo y a elegir una prenda que todavía no tenés */
    const X = TX.letras, box = el('dlvOver'), st = store(), own = st.own || [], pool = []; ['casco', 'arriba', 'pant'].forEach(k => SKINS[k].forEach(q => { if (q.p > 0 && own.indexOf(q.id) < 0 && hasModel(q.id)) pool.push({ k, q }); })); pool.sort(() => Math.random() - 0.5); const ops = pool.slice(0, 3);
    const fin = () => { const s2 = store(); s2.regalo = 0; s2.letras = 0; GS.Store.set('dlv', s2); S.letras = 0; showOver(); }; box.hidden = false; box.onpointerdown = null;
    box.innerHTML = '<div class="dlv-card dlv-gift"><small>' + X.titulo + '</small>' + wordHtml(8) + '<button id="dlvBox" class="gbox">🎁</button><p class="dlv-best">' + X.abrir + '</p></div>'; GS.Audio.play('fanfare');
    el('dlvBox').onclick = () => { GS.Audio.play('buy');
      if (!ops.length) { const s2 = store(); s2.coins = (s2.coins || 0) + 500; GS.Store.set('dlv', s2); box.innerHTML = '<div class="dlv-card dlv-gift"><small>' + X.titulo + '</small><h2>' + X.todo + '</h2><button class="btn big" id="dlvGiftOk">' + X.seguir + '</button></div>'; el('dlvGiftOk').onclick = fin; return; }
      box.innerHTML = '<div class="dlv-card dlv-gift"><small>' + X.titulo + '</small><h2>' + X.elegi + '</h2><div class="dlv-sk">' + ops.map((o, i) => '<button data-i="' + i + '" class="sel">' + (GS.THUMBS && GS.THUMBS[o.q.id] ? '<img src="' + GS.THUMBS[o.q.id] + '" alt="">' : '<i class="cl">' + TAB_IC[o.k] + '</i>') + '<b>' + TX.tienda.nombres[o.q.id] + '</b><span>' + X.gratis + '</span></button>').join('') + '</div></div>';
      box.querySelectorAll('.dlv-sk button').forEach(bt => { bt.onclick = () => { const o = ops[+bt.dataset.i], s2 = store(); s2.own = (s2.own || []).concat([o.q.id]); s2.skin = s2.skin || {}; s2.skin[o.k] = o.q.id; GS.Store.set('dlv', s2); applySkin(); GS.Audio.play('fanfare'); if (GS.track) GS.track('delivery_regalo', { skin: o.q.id }); fin(); }; }); };
  }
  function showOver() {
    if (store().regalo) return showGift();
    const sc = Math.floor(S.score), X = TX.fin; el('dlvOver').hidden = false;
    el('dlvOver').innerHTML = '<div class="dlv-card"><small>' + (S.isRec ? X.etiquetaRecord : X.etiqueta) + '</small><h2>' + overLine() + '</h2><div class="dlv-score">' + nf(sc) + '</div><p class="dlv-best">' + fill(X.record, { n: '<b>' + nf(Math.max(S.best, sc)) + '</b>' }) + '</p>' +
      '<div class="dlv-stats"><span>📏<b>' + Math.round(S.dist) + ' m</b></span><span><i class="gsc">GS</i><b>' + S.coins + '</b></span><span>📦<b>' + S.deliveries + '</b></span><span>🚌<b>' + S.buses + '</b></span></div><p class="dlv-tot">' + fill(X.acumulado, { n: '<i class="gsc">GS</i> ' + (S.totalCoins || 0) }) + '</p>' +
      '<div class="dlv-wordbox">' + wordHtml(store().letras || 0) + '<small>' + TX.letras.ayuda + '</small></div>' + misHtml(S.mis) + '<button class="btn big" id="dlvAgain">↻ ' + X.reintentar + '</button><p class="dlv-tap">' + X.tocar + '</p><button class="btn ghost" id="dlvOverShop">🛍️ ' + TX.tienda.boton + ' · <i class="gsc">GS</i> ' + nf(S.totalCoins || 0) + '</button><div class="row"><button class="btn ghost" id="dlvShare">' + X.compartir + '</button><button class="btn ghost" id="dlvOut">' + X.salir + '</button></div></div>';
    const again = () => { newGame(); el('dlvOver').hidden = true; S.mode = 'run'; }, t0 = performance.now(); el('dlvAgain').onclick = again; el('dlvOut').onclick = close; el('dlvOverShop').onclick = () => { newGame(); el('dlvOver').hidden = true; showShop(); }; el('dlvOver').onpointerdown = e => { if (e.target.closest('button') || performance.now() - t0 < 450) return; again(); };
    el('dlvShare').onclick = () => { const t = fill(X.compartirTexto, { n: nf(sc) }) + ' ' + location.origin + location.pathname; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => { el('dlvShare').textContent = X.copiado; }); };
  }
  function size() { if (!cv) return; const r = root.getBoundingClientRect(); w = Math.min(r.width, 560); h = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cx = w / 2; y0 = h * 0.36; yb = h * 0.8; LW = Math.min(w * 0.29, h * 0.2); if (R3) { el('dlvGl').style.width = w + 'px'; el('dlvGl').style.height = h + 'px'; R3.resize(w, h, Math.min(dpr, GS.Store.get('dlvQ') === 'baja' ? 1 : 1.5)); } }
  function build() {
    root = document.createElement('div'); root.id = 'dlv'; root.innerHTML = '<canvas id="dlvGl"></canvas><canvas id="dlvCv"></canvas><button class="chip" id="dlvX">✕</button><button class="chip" id="dlvSnd"></button><div id="dlvStart" class="dlv-ov"></div><div id="dlvShop" class="dlv-ov shop" hidden></div><div id="dlvOver" class="dlv-ov" hidden></div>'; document.body.appendChild(root);
    cv = el('dlvCv'); g = cv.getContext('2d'); el('dlvX').onclick = close; { const sb = el('dlvSnd'), put = () => { sb.textContent = GS.Store.get('mute') ? '🔇' : '🔊'; }; put(); sb.onclick = () => { GS.Audio.setMuted(!GS.Store.get('mute')); put(); }; }
    R3 = null; if (GS.Delivery3D && GS.Delivery3D.ok && !GS.Store.get('dlv2d')) { try { GS.Delivery3D.init(el('dlvGl')); R3 = GS.Delivery3D; } catch (e) { R3 = null; if (window.console) console.warn('Delivery 3D no disponible, sigo en 2D', e); } } el('dlvGl').hidden = !R3;
    PARTS.forEach(p => { if (IMG[p.id]) return; const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GS.ICONS[p.ic || p.id] || ''); IMG[p.id] = im; });
    cv.addEventListener('pointerdown', e => { touch = { x: e.clientX, y: e.clientY, done: false }; if (S && S.mode === 'ready') act('go'); });
    cv.addEventListener('pointermove', e => { if (!touch || touch.done) return; const dx = e.clientX - touch.x, dy = e.clientY - touch.y; if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return; touch.done = true; act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd')); });
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { touch = null; }));
    el('dlvStart').addEventListener('pointerdown', () => { if (S && S.mode === 'ready') act('go'); });
    if (!bound) { bound = true; const MAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ' ': 'u', ArrowDown: 'd', s: 'd', S: 'd' };
      document.addEventListener('keydown', e => { if (!S || root.hidden) return; if (e.target && e.target.tagName === 'INPUT') return; if (e.key === 'Escape') return close(); if (e.key === 'f' || e.key === 'F') { S.showFps = !S.showFps; return; } if ((e.key === ' ' || e.key.indexOf('Arrow') === 0) && S.mode === 'crash' && S.shown && !el('dlvOver').hidden) { e.preventDefault(); return el('dlvAgain').click(); } if (e.key === 'Enter' && S.mode === 'crash' && S.shown) return el('dlvAgain').click(); const k = MAP[e.key]; if (!k || e.repeat) return; e.preventDefault(); act(k); });
      window.addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (S) S.paused = document.hidden; if (document.hidden) GS.Audio.motor(false); }); }
  }
  function open() { { const hm = document.getElementById('home'); if (hm) hm.hidden = true; } if (!root) build(); root.hidden = false; size(); newGame(); el('dlvShop').hidden = true; shopSel = {}; { const back = migrar(); if (back) setTimeout(() => { if (S) S.banner = { t: 4, s: fill(TX.tienda.devuelto, { n: nf(back) }) }; }, 600); } applySkin(); prevMood = GS.Audio.mood(); GS.Audio.setMood('reparto'); showStart(); last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }
  function close() { if (GS.Home) GS.Home.show(); cancelAnimationFrame(raf); raf = 0; S = null; GS.Audio.motor(false); if (prevMood) GS.Audio.setMood(prevMood); if (root) root.hidden = true; }
  return { open, close, isOpen: () => !!S, debug: () => S, lines: BUS_LINES, fps: () => fpsA, debugSub: () => S && enterSub(), debugRoof: z => S && roofRun(z) };
})();
