/* ============ Delivery Gamer BA: dibujo en 3D real con Three.js (Fase 1: formas simples).
   Recibe el estado del juego (GS.Delivery) y lo dibuja: cámara baja detrás del repartidor, cielo en degradado, niebla de color,
   luces cálidas, sombras blandas, horizonte curvo por shader y brillo leve. La lógica del juego no vive acá.
   Unidades: 1 = un carril. El juego mide la distancia hacia adelante en z positivo; en la escena eso es -z. ============ */
GS.Delivery3D = (() => {
  const T = window.THREE; if (!T) return { ok: false };
  const FAR = 95, U = { curve: { value: 0.0016 }, bend: { value: 0 } }, hexN = s => parseInt(s.slice(1), 16);
  let rd, scene, cam, hemi, sun, W = 1, H = 1, ready = false, frame = 0, live = new Map(), pools = {}, MAT = {}, TEX = {}, GEO = {}, P = {}, bloom = null, useBloom = true, skyTex, skyCv, skyKey = '';

  /* ---------- materiales y texturas compartidos ---------- */
  function curved(m) { m.onBeforeCompile = sh => { sh.uniforms.uCurve = U.curve; sh.uniforms.uBend = U.bend; sh.vertexShader = 'uniform float uCurve;\nuniform float uBend;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  mvPosition.y -= mvPosition.z * mvPosition.z * uCurve; mvPosition.x += mvPosition.z * mvPosition.z * uBend; gl_Position = projectionMatrix * mvPosition;'); }; return m; }
  const kOf = o => o ? Object.keys(o).map(k => k + ':' + ((o[k] && o[k].uuid) || o[k])).join(',') : '';
  const mat = (col, o) => { const k = col + kOf(o); return MAT[k] || (MAT[k] = curved(new T.MeshLambertMaterial(Object.assign({ color: col }, o || {})))); };
  const glow = (col, o) => { const k = 'g' + col + kOf(o); return MAT[k] || (MAT[k] = curved(new T.MeshBasicMaterial(Object.assign({ color: col }, o || {})))); };
  function canvasTex(key, w, h, fn) { if (TEX[key]) return TEX[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return (TEX[key] = t); }
  const label = (txt, bg, fg, w, h, font) => canvasTex('L' + txt + bg + fg + w, w || 256, h || 64, (g, cw, ch) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); } g.fillStyle = fg || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = ch * 0.72; g.font = '900 ' + fs + 'px ' + (font || 'system-ui, sans-serif'); const m = g.measureText(txt).width; if (m > cw * 0.9) { fs *= cw * 0.9 / m; g.font = '900 ' + fs + 'px ' + (font || 'system-ui, sans-serif'); } g.fillText(txt, cw / 2, ch / 2 + fs * 0.06); });
  const box = (w, h, d) => { const k = 'b' + w + '_' + h + '_' + d; return GEO[k] || (GEO[k] = new T.BoxGeometry(w, h, d, 1, 1, d > 20 ? 60 : d > 4 ? 4 : 1)); };
  const cyl = (r, h, n) => { const k = 'c' + r + '_' + h + '_' + (n || 14); return GEO[k] || (GEO[k] = new T.CylinderGeometry(r, r, h, n || 14)); };
  const sph = (r) => { const k = 's' + r; return GEO[k] || (GEO[k] = new T.SphereGeometry(r, 14, 10)); };
  const plane = (w, h) => { const k = 'p' + w + '_' + h; return GEO[k] || (GEO[k] = new T.PlaneGeometry(w, h, 1, h > 20 ? 70 : 1)); };      /* los planos largos van partidos en tramos para que sigan la curva del horizonte */
  function M(geo, m, x, y, z, parent) { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(o); return o; }
  function blob(parent, w, d, a) { const t = canvasTex('blob', 64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.3)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const m = M(plane(1, 1), MAT.blob || (MAT.blob = curved(new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.9 }))), 0, 0.02, 0, parent); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.renderOrder = 1; return m; }
  function wheels(g, hw, zs, r) { zs.forEach(z => [-hw, hw].forEach(x => { const w = M(cyl(r, 0.14), mat(0x17171c), x, r, z, g); w.rotation.z = Math.PI / 2; })); }

  /* ---------- lector de modelos .glb (los que salen de Blender): mallas, materiales de color liso, jerarquía y anclas ---------- */
  const toS = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  const TPL = {};
  function model(name) { if (!(name in TPL)) TPL[name] = loadGLB(name); const t = TPL[name]; if (!t) return null; const c = t.clone(true), by = {}; c.traverse(n => { if (n.name) by[n.name] = n; }); c.userData.by = by; return c; }
  /* copia de una sola pieza de un archivo (no del archivo entero): es lo que se usa para la gente, los autos y los bichos, que aparecen todo el tiempo */
  function sub(file, name) { if (!(file in TPL)) TPL[file] = loadGLB(file); const t = TPL[file], n = t && t.userData.by[name]; return n ? n.clone(true) : null; }
  function loadGLB(name) {
    const b64 = GS.MODELS && GS.MODELS[name]; if (!b64) return null;
    const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const dv = new DataView(u8.buffer); if (dv.getUint32(0, true) !== 0x46546c67) return null;
    const jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(u8.subarray(20, 20 + jl))), b0 = 20 + jl + 8, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }, AT = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array, 5122: Int16Array };
    const acc = i => { const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = NC[a.type] * a.count, C = AT[a.componentType]; return { arr: new C(u8.buffer.slice(b0 + (bv.byteOffset || 0) + (a.byteOffset || 0), b0 + (bv.byteOffset || 0) + (a.byteOffset || 0) + n * C.BYTES_PER_ELEMENT)), size: NC[a.type] }; };
    const mats = (json.materials || []).map(m => { const pb = m.pbrMetallicRoughness || {}, c = pb.baseColorFactor || [1, 1, 1, 1], e = m.emissiveFactor, lit = e && (e[0] + e[1] + e[2]) > 0.01, col = new T.Color(toS(c[0]), toS(c[1]), toS(c[2])); const mm = curved(lit ? new T.MeshBasicMaterial({ color: col }) : new T.MeshLambertMaterial({ color: col })); mm.name = m.name || ''; return mm; });
    const nodes = json.nodes.map(n => { let o; if (n.mesh != null) { const prims = json.meshes[n.mesh].primitives.map(pr => { const g = new T.BufferGeometry(), po = acc(pr.attributes.POSITION); g.setAttribute('position', new T.BufferAttribute(po.arr, 3)); if (pr.indices != null) g.setIndex(new T.BufferAttribute(acc(pr.indices).arr, 1)); if (pr.attributes.NORMAL != null) g.setAttribute('normal', new T.BufferAttribute(acc(pr.attributes.NORMAL).arr, 3)); else g.computeVertexNormals(); if (pr.attributes.COLOR_0 != null) { g.setAttribute('color', new T.BufferAttribute(acc(pr.attributes.COLOR_0).arr, 3, true)); return new T.Mesh(g, P.vc || (P.vc = curved(new T.MeshLambertMaterial({ vertexColors: true })))); } return new T.Mesh(g, mats[pr.material] || mat(0xffffff)); }); if (prims.length === 1) o = prims[0]; else { o = new T.Group(); prims.forEach(p => o.add(p)); } } else o = new T.Group();
      o.name = n.name || ''; if (n.translation) o.position.fromArray(n.translation); if (n.rotation) o.quaternion.fromArray(n.rotation); if (n.scale) o.scale.fromArray(n.scale); return o; });
    json.nodes.forEach((n, i) => (n.children || []).forEach(c => nodes[i].add(nodes[c])));
    const root = new T.Group(), by = {}; ((json.scenes && json.scenes[json.scene || 0]) || { nodes: [] }).nodes.forEach(i => root.add(nodes[i])); nodes.forEach(n => { by[n.name] = n; }); root.userData.by = by; return root;
  }

  /* ---------- fábricas por tipo de objeto ---------- */
  const KCAR = {};
  const KCARS = [0x4a78c8, 0xc84a4a, 0x8a94a2, 0xeeeeee, 0x3f9a84, 0x2f3542, 0xe07a2a, 0x7a1f2a, 0xd8c8a0];
  const CARS = [0x4a78c8, 0xc84a4a, 0x8a94a2, 0xeeeeee, 0x3f9a84], TRUCKS = [0xf2f2f2, 0x2e90d8, 0xf0a020, 0x3bb54a], SHIRT = [0xe10600, 0x2e90d8, 0xf5c518, 0x3bb54a, 0xf2f2f2, 0x8a3fc0], SKINC = [0xe0ac7e, 0xc68a5c, 0xf0c8a0], HAIR = [0x2a1c12, 0x4a3424, 0x15151a, 0xb08040];
  const NPC_ROPA = [0xe10600, 0x2e90d8, 0xf5c518, 0x3bb54a, 0xf2f2f2, 0x8a3fc0, 0xf07020, 0x23232b], NPC_PANT = [0x2f3d5c, 0x3a3a42, 0x6a5a48, 0x1f2a44, 0x8a8e98], NPC_PELO = [0x2a1c12, 0x4a3424, 0x15151a, 0xb08040, 0xc8c8cc, 0x7a3a1c];
  /* junta en una sola malla (con el color en cada vértice) todas las partes opacas de una pieza: muchas menos órdenes de dibujo por persona o por auto */
  function bake(node) {
    const ms = []; node.traverse(x => { if (x.isMesh && x !== node && x.material.isMeshLambertMaterial && x.visible) ms.push(x); }); if (ms.length < 2) return;
    const inv = new T.Matrix4().copy(node.matrixWorld).invert(), v = new T.Vector3(), nm = new T.Matrix3(), mx = new T.Matrix4(); let nv = 0, ni = 0; ms.forEach(m => { nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni); let vo = 0, io = 0;
    ms.forEach(m => { const g = m.geometry, pa = g.attributes.position, na = g.attributes.normal, c = m.material.color; mx.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mx);
      for (let i = 0; i < pa.count; i++) { const q = (vo + i) * 3; v.fromBufferAttribute(pa, i).applyMatrix4(mx); pos[q] = v.x; pos[q + 1] = v.y; pos[q + 2] = v.z; if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor[q] = v.x; nor[q + 1] = v.y; nor[q + 2] = v.z; } col[q] = c.r; col[q + 1] = c.g; col[q + 2] = c.b; }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[io++] = g.index.getX(i) + vo; else for (let i = 0; i < pa.count; i++) idx[io++] = vo + i; vo += pa.count; });
    ms.forEach(m => m.parent.remove(m)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(idx, 1));
    node.add(new T.Mesh(g, P.vc || (P.vc = curved(new T.MeshLambertMaterial({ vertexColors: true })))));
  }
  /* pieza de la librería libre (perros, reno, árboles): nodo con sus poses en userData.frames; queda visible la primera */
  function kb(name) { if (!(GS.MODELS && GS.MODELS.kbichos)) return null; const root = sub('kbichos', name); if (!root) return null; const fr = root.children.slice(); fr.forEach((m, i) => { m.visible = !i; }); root.position.set(0, 0, 0); root.userData.frames = fr; return root; }
  const kframe = (fr, f) => { for (let i = 0; i < fr.length; i++) fr[i].visible = i === f; };
  function person(v, ci) {      /* peatón de Blender (gente_a..d) con la ropa, el pantalón, el pelo y la piel de color según ci; null si todavía no está el modelo */
    if (GS.MODELS && GS.MODELS.kgente) {      /* gente de la librería libre de RG Poly (CC0): 8 vecinos, cada uno con una pose quieta y tres del paso, que se van alternando */
      const i = (((v | 0) + (ci | 0) * 3) % 8 + 8) % 8, root = sub('kgente', 'kg' + i), fr = root ? root.children.slice() : [];
      if (root && fr[3]) { fr.forEach((m, f) => { m.visible = !f; }); root.position.set(0, 0, 0); const g = new T.Group(); g.add(root); g.userData = { legs: [], arms: [new T.Object3D()], frames: fr, rot: true }; return g; } }
    if (!(GS.MODELS && GS.MODELS.gente)) return null; const all = model('gente'), k = 'abcd'[v % 4], root = all.userData.by['gente_' + k]; if (!root) return null;
    const C = { npc_ropa: NPC_ROPA[ci % 8], npc_pant: NPC_PANT[(ci * 3 + v) % 5], npc_pelo: k === 'd' ? 0xc8c8cc : NPC_PELO[(ci + v) % 6], npc_piel: SKINC[ci % 3], npc_detalle: NPC_ROPA[(ci + 3) % 8] };
    const u = { legs: [], arms: [] }; root.traverse(x => { if (x.isMesh && C[x.material.name] != null) x.material = mat(C[x.material.name]); if (x.name.indexOf(k + '_pierna') === 0) u.legs.push(x); if (x.name.indexOf(k + '_brazo') === 0) u.arms.push(x); });
    all.updateMatrixWorld(true); root.children.slice().forEach(bake); const g = new T.Group(); g.add(root); root.position.set(0, 0, 0); g.userData = u; g.userData.rot = true; return g; }
  const wheel = (g, x, z, r) => { const w = M(cyl(r, 0.16, 12), mat(0x16161a), x, r, z, g); w.rotation.z = Math.PI / 2; return w; };
  function vehicle(k, o) {
    const g = new T.Group();
    if (k === 'bus' && GS.MODELS && (GS.MODELS.colectivo || GS.MODELS['bus_' + o.line.n])) {      /* colectivo de Blender: un solo modelo, con los colores y las franjas de cada línea; el número lo pone el juego sobre las anclas */
      const uni = !!GS.MODELS.colectivo, m = model(uni ? 'colectivo' : 'bus_' + o.line.n), by = m.userData.by, n = o.line.n, L = o.line; g.add(m);
      if (uni) { const C = { bus_c1: L.c1, bus_c2: L.c2, bus_c3: L.c3, bus_panel: L.rb, bus_parag: L.pb || L.c2, bus_techo: L.tc || L.c1 }; const dim = h => { const v = hexN(h); return (Math.round((v >> 16) * 0.74) << 16) | (Math.round(((v >> 8) & 255) * 0.74) << 8) | Math.round((v & 255) * 0.76); }; m.traverse(x => { if (x.isMesh && C[x.material.name]) x.material = mat(x.material.name === 'bus_techo' ? dim(C[x.material.name]) : hexN(C[x.material.name])); if (x.name && x.name.indexOf('diag_') === 0) x.visible = x.name === 'diag_' + n; }); m.updateMatrixWorld(true); bake(m); }      /* toda la carrocería en una sola malla */
      const put = (an, w, h, tex, ry) => { if (!by[an]) return null; const mt = curved(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 })), pl = M(plane(w, h), mt, 0, 0, 0, by[an]); pl.renderOrder = 2; if (ry) pl.rotation.y = ry; pl.translateZ(0.012); return pl; };
      put('ancla_num_tras', 0.62, 0.36, label(n, null, L.rf, 256, 150, 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif')); put('ancla_cartel_tras', 0.34, 0.15, label(n, null, '#ffb020', 256, 110));
      put('ancla_num_izq', 0.8, 0.4, label(n, null, L.sf, 256, 128, 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif'), -Math.PI / 2); put('ancla_num_der', 0.8, 0.4, label(n, null, L.sf, 256, 128, 'Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif'), Math.PI / 2); put('ancla_cartel', 0.5, 0.17, label(n, null, '#ffb020', 256, 90), Math.PI);
      [-1, 1].forEach(sd => { const an = by[sd < 0 ? 'ancla_giro_izq' : 'ancla_giro_der']; if (an) { const bl = M(box(0.11, 0.13, 0.04), glow(0xffd040), 0, 0, 0.01, an); bl.visible = false; g.userData['bl' + sd] = bl; } });
      m.scale.set(1.03, 1.337, 1.13); blob(g, 1.5, 6.8); return g;
    }
    if (k === 'tren' && GS.MODELS && GS.MODELS.subte) {      /* dos coches amarillos; el tren viene de frente */
      [4.0, -4.0].forEach((z, i) => { const c = model('subte'); c.rotation.y = Math.PI; c.position.z = z; g.add(c); if (!i && c.userData.by.ancla_cartel) M(plane(0.42, 0.13), glow(0xffffff, { map: label('J. M. de Rosas', null, '#222', 256, 80), transparent: true }), 0, 0, 0, c.userData.by.ancla_cartel); });
      blob(g, 1.5, 17); return g;
    }
    if ((k === 'car' || k === 'taxi' || k === 'van') && GS.MODELS && GS.MODELS.kautos) {      /* autos de la librería libre de Kenney (CC0), repintados: taxi negro y amarillo, utilitarios y autos de varios modelos */
      const taxi = k === 'taxi', van = k === 'van', ci = o._ci != null ? o._ci : (o._ci = Math.floor(Math.random() * CARS.length)), vi = o._vi != null ? o._vi : (o._vi = Math.floor(Math.random() * 6)),
        nm = 'k_' + (taxi ? 'taxi' : van ? (ci % 2 ? 'delivery' : 'van') : ['sedan', 'suv', 'hatchback-sports', 'suv-luxury', 'sedan-sports', 'truck'][vi]), c = taxi ? 0x1c1c20 : van ? [0xf0f0f2, 0xd8dce4, 0x4a78c8, 0xc84a4a, 0xf0f0f2][ci] : KCARS[(ci + vi * 2) % KCARS.length], key = nm + c;
      let h = KCAR[key];      /* cada combinación de modelo y color se arma una sola vez (una malla, un solo dibujo) y después se copia */
      if (!h) { const node = sub('kautos', nm); if (node) { const C = { auto_carro: c, auto_techo: taxi ? 0xf5c518 : c }; node.traverse(x => { if (x.isMesh && C[x.material.name] != null) x.material = mat(C[x.material.name]); }); h = new T.Group(); h.add(node); h.updateMatrixWorld(true); bake(h); h.rotation.y = Math.PI; KCAR[key] = h; } }
      if (h) { g.add(h.clone(true)); const big = van && ci % 2; blob(g, 1.12, big ? 3.0 : 2.5); g.scale.set(0.7, big ? 0.9 : van ? 1.1 : 0.8, 0.86); return g; } }
    if (k === 'bus' || k === 'tren') {
      const tren = k === 'tren', L = tren ? 16 : 5.2, hw = 0.45, H0 = tren ? 1.75 : 1.5, c1 = tren ? 0xe6c020 : hexN(o.line.c1), c2 = tren ? 0x2a2a30 : hexN(o.line.c2), y0 = tren ? 0.22 : 0.2;
      M(box(hw * 2, H0, L), mat(c1), 0, y0 + H0 / 2, 0, g); M(box(hw * 2 + 0.02, H0 * (tren ? 0.06 : 0.3), L + 0.02), mat(c2), 0, y0 + H0 * (tren ? 0.5 : 0.15), 0, g);
      M(box(hw * 2 + 0.03, H0 * 0.3, L * 0.9), mat(0x24324a), 0, y0 + H0 * 0.72, 0, g);
      if (!tren && o.line.c3) M(box(hw * 2 + 0.035, H0 * 0.05, L + 0.03), mat(hexN(o.line.c3)), 0, y0 + H0 * 0.32, 0, g);
      /* cara que ve el jugador (la trasera, hacia +z): luneta, número grande y luces */
      const zb = L / 2 + 0.012; M(plane(hw * 1.6, H0 * 0.34), glow(0x1a2434), 0, y0 + H0 * 0.72, zb, g);
      if (tren) { M(plane(0.5, 0.2), glow(0xffffff, { map: label('J. M. de Rosas', '#f4f0e0', '#222', 256, 96) }), 0, y0 + H0 * 0.95, zb, g); [-0.28, 0.28].forEach(x => M(sph(0.07), glow(0xfff2c0), x, y0 + 0.3, zb, g)); }
      else { const n = o.line.n; M(plane(hw * 1.3, H0 * 0.3), glow(0xffffff, { map: label(n, o.line.rb || o.line.c1, o.line.rf || '#17171c', 256, 128) }), 0, y0 + H0 * 0.36, zb, g);
        M(plane(hw * 1.3, H0 * 0.13), glow(0xffffff, { map: label(n, '#0c0c10', '#ffb020', 256, 64) }), 0, y0 + H0 * 0.93, zb, g);
        [-1, 1].forEach(s => { const sn = M(plane(0.9, 0.42), glow(0xffffff, { map: label(n, null, o.line.sf || '#17171c', 256, 128), transparent: true }), s * (hw + 0.02), y0 + H0 * 0.46, L * 0.28, g); sn.rotation.y = s * Math.PI / 2; });
        [-1, 1].forEach(s => { M(box(0.1, 0.12, 0.03), glow(0xff3a30), s * (hw - 0.09), y0 + H0 * 0.42, zb, g); const bl = M(box(0.1, 0.1, 0.03), glow(0xffb020), s * (hw - 0.09), y0 + H0 * 0.55, zb, g); bl.visible = false; bl.userData.blink = s; g.userData['bl' + s] = bl; }); }
      wheels(g, hw - 0.04, tren ? [-6, -2, 2, 6] : [-1.6, 1.7], 0.22); blob(g, hw * 3, L * 1.15);
    } else {
      const van = k === 'van', taxi = k === 'taxi', hw = van ? 0.4 : 0.36, L = van ? 2.8 : 2.1, c = taxi ? 0x1c1c20 : van ? 0xf0f0f2 : CARS[o._ci != null ? o._ci : (o._ci = Math.floor(Math.random() * CARS.length))];
      M(box(hw * 2, van ? 1.0 : 0.42, L), mat(c), 0, 0.16 + (van ? 0.5 : 0.21), 0, g);
      if (!van) { M(box(hw * 1.8, 0.34, L * 0.52), mat(taxi ? 0xf5c518 : c), 0, 0.75, -L * 0.04, g); M(box(hw * 1.82, 0.22, L * 0.5), mat(0x24324a), 0, 0.74, -L * 0.04 + 0.03, g); if (taxi) M(box(0.22, 0.1, 0.12), glow(0xf5c518), 0, 0.98, 0, g); }
      else M(plane(hw * 1.5, 0.36), glow(0x24324a), 0, 0.95, L / 2 + 0.012, g);
      [-1, 1].forEach(s => M(box(0.13, 0.09, 0.03), glow(0xff3a30), s * (hw - 0.1), van ? 0.45 : 0.46, L / 2 + 0.012, g)); wheels(g, hw - 0.03, [-L * 0.3, L * 0.3], 0.17); blob(g, hw * 3, L * 1.2); g.scale.set(1.18, 1.25, 1.12);
    }
    return g;
  }
  function stripes(key, a, b) { return canvasTex('st' + key, 128, 32, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 32); g.fillStyle = b; for (let i = -1; i < 6; i++) { g.beginPath(); g.moveTo(i * 28, 32); g.lineTo(i * 28 + 14, 32); g.lineTo(i * 28 + 30, 0); g.lineTo(i * 28 + 16, 0); g.fill(); } }); }
  function prop(k, o) {
    const g = new T.Group();
    if (k === 'rampa') {      /* camión con rampa (modelo de Blender); si no está, una rampa simple */
      const cm = GS.MODELS && GS.MODELS.camion ? model('camion') : null; if (cm) { g.add(cm); blob(g, 1.5, 4.6); return g; }
      const hh = 2.3, LL = 4.2, an = Math.atan2(hh, LL), ln = Math.hypot(hh, LL), pk = M(box(0.94, 0.07, ln), mat(0x8a8e98), 0, hh / 2, 0, g); pk.rotation.x = an; [-0.47, 0.47].forEach(x => { const ed = M(box(0.06, 0.1, ln), glow(0xf5c518), x, hh / 2 + 0.02, 0, g); ed.rotation.x = an; });
      [[-0.9, 1.5], [-1.8, 1.98]].forEach(q => [-0.4, 0.4].forEach(x => M(box(0.07, q[1], 0.07), mat(0x55555c), x, q[1] / 2 - 0.04, q[0], g))); blob(g, 1.2, 4.4); return g; }
    if (k === 'rama' && GS.MODELS && GS.MODELS.kbichos) {      /* el mismo árbol de la vereda, más grande, con una rama que cruza y una copa baja sobre el carril: hay que agacharse */
      const sd = o.sd, far = sd * (1.95 - sd * o.x), wood = mat(0x74563c), t = kb('arbol' + (o.lane % 3)); t.position.set(far, 0, 0); t.scale.set(1.15, 1.2, 1.15); g.add(t);
      const ln = Math.hypot(far, 0.5), br = M(cyl(0.06, ln, 6), wood, far / 2, 2.2, 0, g); br.rotation.z = Math.PI / 2 - (far > 0 ? 1 : -1) * Math.atan2(0.5, Math.abs(far));
      const c = kb('copa'); c.position.set(0, 1.28, 0); c.scale.set(0.82, 0.9, 0.62); g.add(c); blob(g, 1.3, 1.2); return g; }
    if (k === 'rama') { const sd = o.sd, far = sd * (1.95 - sd * o.x), wood = mat(0x6a5038);      /* far = dónde queda el tronco respecto del carril */
      M(cyl(0.11, 3.0, 10), wood, far, 1.5, 0, g); const dx = far, ln = Math.hypot(dx, 0.75), br = M(box(ln, 0.13, 0.13), wood, dx / 2, 2.3, 0, g); br.rotation.z = Math.atan2(0.75 * (dx > 0 ? 1 : -1), Math.abs(dx)) * (dx > 0 ? 1 : 1) * (dx > 0 ? 1 : -1) * -1 + 0; br.rotation.z = (dx > 0 ? 1 : -1) * Math.atan2(0.75, Math.abs(dx));
      M(sph(0.62), P.leaf, far, 3.1, 0, g); M(sph(0.5), P.leaf, far * 0.55, 2.75, 0.1, g); const c = P.leaf; M(sph(0.5), c, 0, 1.62, 0, g).scale.set(1.05, 0.8, 1.2); M(sph(0.36), c, -0.3, 1.5, 0.12, g); M(sph(0.36), c, 0.3, 1.52, -0.1, g); M(sph(0.3), c, 0.05, 1.32, 0.25, g); blob(g, 1.3, 1.2); return g; }
    if (k === 'bici' && GS.MODELS && GS.MODELS.gente && model('gente').userData.by.ciclista) {      /* ciclista de Blender; pedalea */
      const all = model('gente'), root = all.userData.by.ciclista, ci = o._ci || 0, C = { npc_ropa: NPC_ROPA[ci + 1], npc_pant: NPC_PANT[ci], bici_cuadro: CARS[ci], npc_piel: SKINC[ci % 3], bici_casco: NPC_ROPA[(ci + 4) % 8] }; g.userData.legs = [];
      root.traverse(x => { if (x.isMesh && C[x.material.name] != null) x.material = mat(C[x.material.name]); if (x.name.indexOf('ciclista_pierna') === 0) { x.userData.y0 = x.position.y; g.userData.legs.push(x); } }); all.updateMatrixWorld(true); root.children.slice().forEach(bake); root.position.set(0, 0, 0); g.add(root); g.userData.pedal = true; blob(g, 0.6, 1.5); return g; }
    if (k === 'bici') {      /* ciclista: va por el carril, no se lo puede saltar */
      const fr = mat(CARS[o._ci || 0]), dk = mat(0x1a1a20); [-0.42, 0.42].forEach(z => { const w = M(cyl(0.27, 0.05, 14), dk, 0, 0.27, z, g); w.rotation.z = Math.PI / 2; const r = M(cyl(0.18, 0.055, 12), mat(0xb8bcc6), 0, 0.27, z, g); r.rotation.z = Math.PI / 2; });
      M(box(0.05, 0.05, 0.84), fr, 0, 0.52, 0, g); M(box(0.05, 0.4, 0.05), fr, 0, 0.66, 0.14, g); M(box(0.05, 0.42, 0.05), fr, 0, 0.68, -0.38, g); M(box(0.4, 0.04, 0.04), dk, 0, 0.9, -0.38, g); M(box(0.16, 0.05, 0.22), dk, 0, 0.88, 0.16, g);
      g.userData.legs = [-0.1, 0.1].map(x => M(box(0.09, 0.46, 0.11), mat(0x2f3d5c), x, 0.64, 0.1, g)); const tr = M(box(0.3, 0.46, 0.2), mat(SHIRT[(o._ci || 0) + 1]), 0, 1.16, 0, g); tr.rotation.x = -0.4; M(box(0.26, 0.3, 0.16), mat(0x23232b), 0, 1.2, 0.14, g).rotation.x = -0.4;
      M(sph(0.14), mat(0xe0ac7e), 0, 1.48, -0.16, g); M(sph(0.155), mat(0xf5c518), 0, 1.53, -0.14, g).scale.set(1, 0.7, 1.15); [-0.19, 0.19].forEach(x => M(box(0.07, 0.07, 0.36), mat(SHIRT[(o._ci || 0) + 1]), x, 1.12, -0.24, g)); M(box(0.06, 0.04, 0.03), glow(0xff3a30), 0, 0.72, 0.5, g); blob(g, 0.6, 1.5); return g; }
    if (k === 'camionr') {   /* camión de reparto con caja cerrada: liso, sin marcas */
      const col = TRUCKS[o._ci || 0]; M(box(0.94, 1.55, 2.7), mat(col), 0, 1.33, 0.55, g); M(box(0.96, 0.1, 2.72), mat(0x30303a), 0, 0.5, 0.55, g); M(box(0.96, 0.05, 2.72), mat(0xd8dce4), 0, 1.5, 0.55, g);
      M(box(0.9, 1.0, 0.95), mat(0xe8e8ee), 0, 0.95, -1.4, g); M(box(0.82, 0.4, 0.04), mat(0x22304a), 0, 1.15, -1.88, g); M(box(0.02, 1.4, 0.02), mat(0x55555c), 0, 1.3, 1.91, g); [-0.38, 0.38].forEach(x => { M(box(0.03, 1.2, 0.03), mat(0x8a8e98), x, 1.3, 1.91, g); M(box(0.12, 0.12, 0.04), glow(0xff3a30), x, 0.66, 1.9, g); M(box(0.08, 0.06, 0.04), glow(0xffb020), x, 0.8, 1.9, g); });
      M(box(0.9, 0.1, 0.1), mat(0x9a9aa6), 0, 0.36, 1.92, g); M(box(0.26, 0.11, 0.02), mat(0xf6f6f6), 0, 0.52, 1.92, g); [[-0.4, -1.35], [0.4, -1.35], [-0.4, 1.2], [0.4, 1.2]].forEach(q => wheel(g, q[0], q[1], 0.25)); blob(g, 1.35, 4.5); return g; }
    if (k === 'tope') {      /* fin de las vías: paragolpes a rayas, luces rojas y pared */
      const st = glow(0xffffff, { map: stripes('tp', '#f6f6f6', '#e10600') }); M(box(3.1, 0.34, 0.2), st, 0, 0.75, 0, g); M(box(3.1, 0.34, 0.2), st, 0, 0.3, 0, g); [-1.4, -0.5, 0.5, 1.4].forEach(x => { M(box(0.14, 1.1, 0.3), mat(0x3a3a44), x, 0.55, -0.1, g); M(sph(0.09), glow(0xff3a30), x, 1.18, 0, g); });
      M(box(3.2, 4, 0.5), mat(0x55505e), 0, 2, -1.6, g); M(box(3.2, 0.3, 0.52), glow(0xe10600), 0, 1.6, -1.59, g); return g; }
    if (k === 'viga') {      /* viga baja que cuelga del techo del túnel: hay que agacharse */
      const st = glow(0xffffff, { map: stripes('vg', '#f5c518', '#17171c') }); M(box(0.96, 0.3, 0.14), st, 0, 1.42, 0, g); [-0.4, 0.4].forEach(x => M(box(0.05, 2.4, 0.05), mat(0x3a3a44), x, 2.75, 0, g)); M(box(0.2, 0.12, 0.16), glow(0xff3a30), 0, 1.2, 0, g); blob(g, 0.9, 0.3); return g; }
    if (k === 'cajon') { const wd = mat(0xb08850); M(box(0.62, 0.34, 0.46), wd, 0, 0.19, 0, g); [-0.1, 0.1].forEach(y => M(box(0.64, 0.05, 0.48), mat(0x8a6638), 0, 0.19 + y, 0, g)); [[-0.18, 0xe10600], [0, 0xf5a020], [0.18, 0x3bb54a], [-0.09, 0xf5c518], [0.1, 0xe10600]].forEach((q, i) => M(sph(0.085), mat(q[1]), q[0], 0.4 + (i > 2 ? 0.05 : 0), i > 2 ? 0.1 : -0.06, g)); blob(g, 0.7, 0.55); return g; }
    if (k === 'piquete') {      /* corte de calle: gente con una bandera lisa, bombo y gomas humeando; ocupa los tres carriles */
      for (let i = 0; i < 7; i++) { const x = -1.5 + i * 0.5, pp = person(i, (i * 3 + 1) % 8); if (pp) { pp.position.set(x, 0, (i % 2) * 0.35); pp.rotation.y = Math.PI; pp.scale.set(0.9, 0.9, 0.9); g.add(pp); } else { M(box(0.3, 0.9, 0.2), mat(SHIRT[i % 6]), x, 0.5, (i % 2) * 0.35, g); M(sph(0.14), mat(0xe0ac7e), x, 1.1, (i % 2) * 0.35, g); } }
      [-1.55, 1.55].forEach(x => M(cyl(0.03, 2.3, 6), mat(0x6a4a30), x, 1.15, 0.75, g)); M(box(3.1, 0.6, 0.03), glow(0xffffff, { map: stripes('pq', '#f4f4f2', '#2e90d8') }), 0, 1.95, 0.75, g);
      M(cyl(0.2, 0.28, 12), mat(0xe10600), 0.25, 0.75, 0.75, g).rotation.x = Math.PI / 2; g.userData.fl = [];
      [-1.15, 1.2].forEach(x => { [0.07, 0.2, 0.33].forEach(y => { const t2 = M(new T.TorusGeometry(0.2, 0.075, 6, 12), mat(0x17171c), x, y, 1.5, g); t2.rotation.x = Math.PI / 2; }); const f = M(new T.ConeGeometry(0.17, 0.55, 8), glow(0xff8a20), x, 0.68, 1.5, g); g.userData.fl.push(f); M(sph(0.2), curved(new T.MeshBasicMaterial({ color: 0x55555c, transparent: true, opacity: 0.5, depthWrite: false })), x + 0.05, 1.25, 1.5, g); M(sph(0.28), curved(new T.MeshBasicMaterial({ color: 0x6a6a72, transparent: true, opacity: 0.35, depthWrite: false })), x - 0.05, 1.75, 1.45, g); });
      return g; }
    if (k === 'cono') { [-0.24, 0.24].forEach(x => { const c = M(new T.ConeGeometry(0.13, 0.44, 12), mat(0xf07020), x, 0.22, 0, g); M(cyl(0.1, 0.07, 12), mat(0xffffff), x, 0.22, 0, g); M(box(0.3, 0.04, 0.3), mat(0xf07020), x, 0.02, 0, g); }); blob(g, 1, 0.6); }
    else if (k === 'pozo') {      /* bache: el asfalto roto alrededor, el hueco negro, grietas, cascotes y un cono con baliza al lado */
      const rim = M(new T.CircleGeometry(0.48, 9), mat(0x7a746c), 0, 0.02, 0, g); rim.rotation.x = -Math.PI / 2; rim.rotation.z = 0.4; rim.scale.y = 0.72;
      const d = M(new T.CircleGeometry(0.36, 7), glow(0x040406), 0.02, 0.026, 0.01, g); d.rotation.x = -Math.PI / 2; d.rotation.z = 1.1; d.scale.y = 0.66; const d2 = M(new T.CircleGeometry(0.2, 6), glow(0x040406), -0.22, 0.027, 0.1, g); d2.rotation.x = -Math.PI / 2; d2.scale.y = 0.7;
      [[0.52, 0.12, 0.5], [-0.56, -0.08, 2.4], [0.1, 0.4, 1.4], [-0.15, -0.38, -1.2], [0.4, -0.3, -0.6]].forEach(q => { const c = M(box(0.36, 0.012, 0.03), glow(0x0a0a0c), q[0], 0.022, q[1], g); c.rotation.y = q[2]; });
      [[0.3, 0.26, 0.1], [-0.36, 0.22, 0.07], [0.42, -0.14, 0.08], [-0.1, -0.3, 0.06], [0.08, 0.3, 0.05]].forEach((q, i2) => { const c = M(box(q[2] * 1.4, q[2], q[2] * 1.1), mat(i2 % 2 ? 0x8e8a84 : 0x5e5a56), q[0], q[2] / 2 + 0.02, q[1], g); c.rotation.y = i2 * 1.3; });
      M(new T.ConeGeometry(0.1, 0.3, 10), mat(0xf07020), -0.5, 0.17, -0.1, g); M(box(0.24, 0.03, 0.24), mat(0xf07020), -0.5, 0.03, -0.1, g); g.userData.lamp = M(sph(0.05), glow(0xffb020), -0.5, 0.35, -0.1, g); }
    else if (k === 'valla') { const st = glow(0xffffff, { map: stripes('v', '#f6f6f6', '#f07020') }); M(box(0.94, 0.17, 0.05), st, 0, 0.56, 0, g); M(box(0.94, 0.17, 0.05), st, 0, 0.3, 0, g); [-0.4, 0.4].forEach(x => { M(box(0.05, 0.7, 0.05), mat(0x8a8e98), x, 0.35, 0, g); M(box(0.05, 0.05, 0.42), mat(0x8a8e98), x, 0.03, 0, g); }); M(cyl(0.04, 0.08, 8), mat(0x23232b), 0.34, 0.7, 0, g); g.userData.lamp = M(sph(0.075), glow(0xffb020), 0.34, 0.79, 0, g); blob(g, 1.05, 0.5); }
    else if ((k === 'perro' || k === 'perrox') && GS.MODELS && GS.MODELS.kbichos) { const d = kb('perro' + (o._dv != null ? o._dv : (o._dv = Math.random() < 0.5 ? 0 : 1))); g.add(d); g.userData.tail = new T.Object3D(); g.userData.paws = []; g.userData.frames = d.userData.frames; blob(g, 0.4, 0.8); }
    else if (k === 'perro' || k === 'perrox') {      /* perro blanco y negro, de formas redondas: cuerpo, cabeza con hocico, orejas caídas, cola y collar */
      const wh = mat(0xf4f4f2), bk = mat(0x1c1c22), S2 = (r, m, x, y, z, sx, sy, sz) => { const q = M(sph(r), m, x, y, z, g); q.scale.set(sx || 1, sy || 1, sz || 1); return q; };
      S2(0.16, wh, 0, 0.29, 0.02, 0.85, 0.8, 1.5); S2(0.11, bk, 0.04, 0.36, 0.1, 1.05, 0.62, 1.1); S2(0.08, bk, -0.07, 0.3, -0.08, 0.8, 0.9, 0.9); S2(0.125, wh, 0, 0.43, -0.27); S2(0.065, wh, 0, 0.39, -0.39, 0.95, 0.85, 1.3); S2(0.028, bk, 0, 0.41, -0.47);
      S2(0.07, bk, 0.06, 0.47, -0.3, 0.9, 0.9, 0.7); [-1, 1].forEach(sx => { S2(0.065, bk, sx * 0.115, 0.45, -0.23, 0.45, 1.15, 0.8); S2(0.02, sx > 0 ? wh : bk, sx * 0.055, 0.475, -0.375); });
      const cl = M(cyl(0.09, 0.035, 12), mat(0xe10600), 0, 0.37, -0.17, g); cl.rotation.x = 1.1; const tl = M(cyl(0.022, 0.2, 6), wh, 0, 0.44, 0.27, g); tl.rotation.x = -0.7; S2(0.035, bk, 0, 0.52, 0.34); g.userData.tail = tl;
      g.userData.paws = [[-0.08, -0.13], [0.08, -0.13], [-0.08, 0.16], [0.08, 0.16]].map((q, i2) => { const lg = M(cyl(0.036, 0.2, 8), i2 === 2 ? bk : wh, q[0], 0.1, q[1], g); S2(0.045, wh, q[0], 0.025, q[1] - 0.02, 1, 0.55, 1.2); return lg; }); blob(g, 0.5, 0.75); }
    else if (k === 'barrera') { [-0.44, 0.44].forEach(x => M(box(0.07, 1.5, 0.07), mat(0x55555c), x, 0.75, 0, g)); M(box(0.96, 0.56, 0.06), glow(0xffffff, { map: stripes('b', '#f5c518', '#17171c') }), 0, 1.22, 0, g); }
    if (k === 'paloma') {      /* bandada de tres, claras para que se vean de lejos; aletean y suben y bajan */
      g.userData.wings = []; g.userData.birds = [[0, 1.32, 0], [-0.3, 1.5, -0.35], [0.3, 1.46, -0.3]].map((q, i) => { const b = new T.Group(); b.position.set(q[0], q[1], q[2]); const k2 = i ? 0.95 : 1.2; b.scale.set(k2, k2, k2); b.userData.y0 = q[1]; g.add(b);
        M(sph(0.11), mat(0xe8e8f2), 0, 0, 0, b).scale.set(1, 0.75, 1.5); M(sph(0.065), mat(0xc8c8d8), 0, 0.07, 0.15, b); M(new T.ConeGeometry(0.02, 0.07, 6), mat(0xf0a020), 0, 0.06, 0.23, b).rotation.x = Math.PI / 2; M(box(0.1, 0.02, 0.14), mat(0x8a8aa0), 0, 0.0, -0.2, b);
        [-1, 1].forEach(sd => { const w = new T.Group(); w.position.set(sd * 0.06, 0.02, 0); M(box(0.36, 0.025, 0.2), mat(0xf4f4fa), sd * 0.18, 0, 0, w); M(box(0.12, 0.026, 0.2), mat(0x6a6a80), sd * 0.38, 0, 0, w); w.userData.sd = sd; w.userData.ph = i * 1.3; b.add(w); g.userData.wings.push(w); }); return b; }); blob(g, 0.9, 0.9); }
    return g;
  }
  function item(k, it) {
    const g = new T.Group();
    if (k === 'part' && it.part.id.indexOf('coin') === 0) { const big = it.part.id === 'coin10', r = big ? 0.36 : 0.25, c = M(cyl(r, 0.07, 26), mat(0xe0a000), 0, 0, 0, g); c.rotation.x = Math.PI / 2; [1, -1].forEach(sd => { const f = M(new T.CircleGeometry(r * 0.93, 26), P.coinFace, 0, 0, sd * 0.037, g); if (sd < 0) f.rotation.y = Math.PI; }); g.userData.coin = true; return g; }
    const icoMat = (id) => { const ky = 'ico' + id; if (MAT[ky]) return MAT[ky]; const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128; const img = new Image(), tx = new T.CanvasTexture(cv2); img.onload = () => { cv2.getContext('2d').drawImage(img, 0, 0, 128, 128); tx.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GS.ICONS[id] || ''); return (MAT[ky] = curved(new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.08 }))); };
    if (k === 'part') { const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 128; const img = new Image(), tx = new T.CanvasTexture(cv2); img.onload = () => { cv2.getContext('2d').drawImage(img, 0, 0, 128, 128); tx.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GS.ICONS[it.part.ic || it.part.id] || ''); const ky = 'part' + it.part.id; g.userData.face = M(plane(0.62, 0.62), MAT[ky] || (MAT[ky] = curved(new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.08 }))), 0, 0, 0, g); g.userData.ring = M(new T.RingGeometry(0.42, 0.49, 28), glow(0xf5c518, { transparent: true, opacity: 0.95 }), 0, 0, -0.01, g); g.userData.arrow = M(plane(0.5, 0.5), glow(0xffffff, { map: label('⬇', null, '#f5c518', 128, 128), transparent: true }), 0, 1.0, 0, g); P.wantBeam = P.wantBeam || M(new T.CylinderGeometry(0.34, 0.34, 6, 16, 1, true), curved(new T.MeshBasicMaterial({ color: 0xf5c518, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), 0, 0, 0, scene); }
    else if (k === 'pow') { const c = hexN(it.col || '#5dff9b'); M(sph(0.34), curved(new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.3, depthWrite: false })), 0, 0, 0, g); M(new T.TorusGeometry(0.36, 0.04, 8, 28), glow(c), 0, 0, 0, g); M(new T.CircleGeometry(0.27, 24), glow(0x14141a), 0, 0, 0.02, g); g.userData.face = M(plane(0.4, 0.4), glow(0xffffff, { map: label(it.ic || '?', null, it.col || '#fff', 128, 128), transparent: true }), 0, 0, 0.04, g); }
    else if (k === 'letra') {      /* letra del logo: se recorta de la imagen real, sobre una ficha negra con aro dorado */
      const b = [[17, 95], [103, 174], [183, 295], [304, 376], [382, 455], [463, 536], [545, 619], [628, 702]][it.i], cv = document.createElement('canvas'); cv.width = cv.height = 160; const tx = new T.CanvasTexture(cv), im = new Image(); im.onload = () => { const x = cv.getContext('2d'), wd = b[1] - b[0] + 5, sc = Math.min(120 / wd, 120 / 150); x.fillStyle = '#000'; x.fillRect(0, 0, 160, 160); x.drawImage(im, b[0] - 2, 15, wd, 150, 80 - wd * sc / 2, 80 - 150 * sc / 2, wd * sc, 150 * sc); tx.needsUpdate = true; }; im.src = GS.LOGO;
      [1, -1].forEach(sd => { const f = M(new T.CircleGeometry(0.4, 28), curved(new T.MeshBasicMaterial({ map: tx })), 0, 0, sd * 0.03, g); if (sd < 0) f.rotation.y = Math.PI; }); const rim = M(cyl(0.43, 0.055, 28), glow(0xf5c518), 0, 0, 0, g); rim.rotation.x = Math.PI / 2; g.userData.letra = true;
      g.userData.beam = M(new T.CylinderGeometry(0.3, 0.3, 5, 16, 1, true), curved(new T.MeshBasicMaterial({ color: 0xf5c518, transparent: true, opacity: 0.14, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), 0, 2, 0, g); }
    else if (k === 'subte') { const d = M(cyl(0.34, 0.08, 24), glow(0xe10600), 0, 0.5, 0, g); d.rotation.x = Math.PI / 2; M(plane(0.5, 0.5), glow(0xffffff, { map: label('B', null, '#fff', 128, 128), transparent: true }), 0, 0.5, 0.05, g); M(plane(0.7, 0.2), glow(0xffffff, { map: label('BONUS', null, '#fff', 256, 64), transparent: true }), 0, 1.05, 0, g); blob(g, 0.9, 0.5); }
    else if (k === 'entrega') {
      const p = M(new T.CircleGeometry(0.5, 28), glow(0x5dff9b, { transparent: true, opacity: 0.4, depthWrite: false }), 0, 0.035, 0, g); p.rotation.x = -Math.PI / 2; g.userData.pad = p;
      const rg = M(new T.RingGeometry(0.5, 0.6, 32), glow(0xffffff, { transparent: true, opacity: 0.9, depthWrite: false }), 0, 0.04, 0, g); rg.rotation.x = -Math.PI / 2; g.userData.ring = rg;
      g.userData.beam = M(new T.CylinderGeometry(0.5, 0.5, 3.4, 24, 1, true), curved(new T.MeshBasicMaterial({ color: 0x5dff9b, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), 0, 1.7, 0, g);
      const pin = new T.Group(); pin.position.y = 2.75; g.add(pin); g.userData.pin = pin; M(sph(0.34), glow(0x3bb54a), 0, 0.3, 0, pin); const tip = M(new T.ConeGeometry(0.25, 0.5, 16), glow(0x3bb54a), 0, -0.14, 0, pin); tip.rotation.x = Math.PI; M(plane(0.4, 0.4), glow(0xffffff, { map: label('📦', null, '#fff', 128, 128), transparent: true }), 0, 0.3, 0.345, pin);
      /* el cliente esperando en la vereda de ese lado, saludando */
      const cl = new T.Group(); cl.position.set(0.78, 0, 0); g.add(cl); const pc = person(1 + (Math.random() * 3 | 0), Math.random() * 8 | 0); if (pc) { pc.rotation.y = Math.PI * 0.8; cl.add(pc); g.userData.arm = pc.userData.arms[0]; g.userData.armR = true; blob(cl, 0.6, 0.6); } else {
       M(box(0.3, 0.42, 0.2), mat(0x23232b), 0, 0.21, 0, cl); M(box(0.34, 0.5, 0.24), mat(0x2d6cdf), 0, 0.67, 0, cl); M(sph(0.2), mat(0xe0ac7e), 0, 1.1, 0, cl); M(sph(0.21), mat(0x4a3424), 0, 1.16, -0.03, cl).scale.set(1, 0.8, 1); const arm = M(box(0.09, 0.4, 0.09), mat(0x2d6cdf), -0.2, 1.05, 0, cl); arm.rotation.z = -0.5; g.userData.arm = arm; blob(cl, 0.6, 0.6); } }
    return g;
  }
  function facadeTex() { return canvasTex('fac', 128, 128, (g) => { g.clearRect(0, 0, 128, 128); const gr = g.createLinearGradient(0, 26, 0, 102); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#aab2c6'); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(26, 22, 76, 84); g.fillStyle = gr; g.fillRect(31, 27, 66, 74); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(62, 27, 4, 74); g.fillRect(31, 60, 66, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(36, 56); g.lineTo(56, 30); g.lineTo(60, 30); g.lineTo(40, 56); g.fill(); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(20, 106, 88, 7); }); }
  function subTex(name) { return canvasTex('sb' + name, 384, 128, (g) => { g.fillStyle = '#1b2240'; g.fillRect(0, 0, 384, 128); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.fillStyle = '#1b2240'; g.font = '900 60px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', 64, 68); g.fillStyle = '#fff'; g.textAlign = 'left'; let fs = 46; g.font = '800 ' + fs + 'px system-ui, sans-serif'; while (g.measureText(name).width > 240 && fs > 20) { fs -= 2; g.font = '800 ' + fs + 'px system-ui, sans-serif'; } g.fillText(name, 128, 66); }); }
  function vidTex() { return canvasTex('vid', 256, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#31466a'); gr.addColorStop(1, '#16203a'); g.fillStyle = '#1a1a20'; g.fillRect(0, 0, 256, 128); g.fillStyle = gr; g.fillRect(8, 8, 240, 104); g.fillStyle = 'rgba(255,220,150,.22)'; g.fillRect(8, 8, 240, 30);
      ['#f5c518', '#e10600', '#37e0ff', '#f4f4f2', '#5dff9b', '#f07020', '#c9a0ff'].forEach((c, i) => { g.fillStyle = c; g.globalAlpha = 0.85; g.fillRect(22 + i * 32, 74 - (i % 3) * 8, 20, 30 + (i % 3) * 8); }); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(8, 104, 240, 8); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(40, 112); g.lineTo(110, 8); g.lineTo(140, 8); g.lineTo(70, 112); g.fill(); g.fillStyle = '#1a1a20'; g.fillRect(126, 8, 5, 104); }); }
  function scen(k, o) {
    const g = new T.Group();
    if (k === 'b') { const wall = M(box(1, 1, 1), mat(0xffffff), 0, 0, 0, g); g.userData.wall = wall; g.userData.base = M(box(1, 1, 1), mat(0x30303a), 0, 0, 0, g); const t = facadeTex(); t.wrapS = t.wrapT = T.RepeatWrapping;
      g.userData.win = M(new T.PlaneGeometry(1, 1), P.win, 0, 0, 0, g); g.userData.awn = M(box(1, 1, 1), mat(0xe10600), 0, 0, 0, g); g.userData.sign = M(new T.PlaneGeometry(1, 1), glow(0xffffff), 0, 0, 0, g); g.userData.corn = M(box(1, 1, 1), mat(0xffffff), 0, 0, 0, g);
      /* frente con más vida: vidriera y puerta, pilares, balcones corridos, y en la terraza tanque de agua y aire acondicionado */
      const u = g.userData; u.vid = M(new T.PlaneGeometry(1, 1), glow(0xffffff, { map: vidTex() }), 0, 0, 0, g); u.door = M(box(1, 1, 1), mat(0x4a3424), 0, 0, 0, g); u.knob = M(sph(0.03), mat(0xd8b060), 0, 0, 0, g); u.pil = [0, 1].map(() => M(box(1, 1, 1), mat(0xffffff), 0, 0, 0, g));
      const det = new T.Group(); g.add(det); u.det = det; u.balc = [0, 1, 2, 3].map(() => { const b = new T.Group(); b.userData.slab = M(box(0.34, 0.06, 1), mat(0xdcd6c8), 0, 0, 0, b); b.userData.rail = M(box(0.03, 0.2, 1), mat(0x30303a), 0, 0.13, 0, b); b.userData.top = M(box(0.05, 0.03, 1), mat(0x8a8e98), 0, 0.24, 0, b); det.add(b); return b; });
      const tk = new T.Group(); M(cyl(0.24, 0.42, 10), mat(0xcfc8b4), 0, 0.5, 0, tk); M(box(0.34, 0.3, 0.34), mat(0x55555c), 0, 0.15, 0, tk); det.add(tk); u.tank = tk;
      const ac = new T.Group(); M(box(0.5, 0.3, 0.36), mat(0xd8dce4), 0, 0.15, 0, ac); det.add(ac); u.ac = ac; u.ant = M(cyl(0.012, 0.9, 5), mat(0x30303a), 0, 0, 0, det); det.add(u.knob); det.add(u.vid); det.add(u.door); u.pil.forEach(q => det.add(q)); }
    else if (k === 'arbol' && GS.MODELS && GS.MODELS.kbichos) { const t = kb('arbol' + (o._tv != null ? o._tv : (o._tv = Math.random() * 3 | 0))); const e = 0.9 + ((o._tv * 7 + (o.z | 0)) % 5) * 0.05; t.scale.set(e, e, e); g.add(t); blob(g, 1.2, 1.6); }      /* la copa va angosta y a lo largo de la vereda: no se mete en los edificios */
    else if (k === 'arbol') { M(cyl(0.07, 1.5, 8), mat(0x6a5038), 0, 0.75, 0, g); const c = P.leaf; M(sph(0.5), c, 0, 1.85, 0, g); M(sph(0.36), c, -0.3, 1.62, 0.1, g); M(sph(0.37), c, 0.32, 1.64, -0.08, g); blob(g, 1.4, 1.4); }
    else if (k === 'farol') { M(cyl(0.03, 2.5, 8), mat(0x2a2a30), 0, 1.25, 0, g); const arm = M(box(0.5, 0.05, 0.05), mat(0x2a2a30), 0, 2.5, 0, g); g.userData.arm = arm; g.userData.bulb = M(sph(0.08), glow(0xfff0c0), 0, 2.44, 0, g); g.userData.halo = M(plane(1.6, 1.6), P.halo, 0, 2.44, 0, g); }
    else if (k === 'gente' && person(0, 0)) { const pg = person(o.ci + (o.ph * 10 | 0), o.ci); pg.scale.set(0.84, 0.84, 0.84); g.add(pg); g.userData = pg.userData; blob(g, 0.42, 0.42); }
    else if (k === 'gente') { g.userData.legs = [-0.07, 0.07].map(x => M(box(0.1, 0.42, 0.12), mat(o.ci % 2 ? 0x2f3d5c : 0x3a3a42), x, 0.21, 0, g)); M(box(0.3, 0.42, 0.18), mat(SHIRT[o.ci]), 0, 0.63, 0, g); g.userData.arms = [-0.19, 0.19].map(x => M(box(0.08, 0.38, 0.1), mat(SHIRT[o.ci]), x, 0.63, 0, g)); M(sph(0.13), mat(SKINC[o.ci % 3]), 0, 0.98, 0, g); M(sph(0.136), mat(HAIR[o.ci % 4]), 0, 1.03, 0.025, g).scale.set(1, 0.78, 1); blob(g, 0.42, 0.42); }
    else if (k === 'kiosco') { const cc = [0x2e90d8, 0x3bb54a, 0xf0a020, 0xe10600][o.ci]; M(box(0.62, 1.25, 1.3), mat(0xe8e2d0), 0, 0.63, 0, g); M(box(0.66, 0.2, 1.36), mat(cc), 0, 1.35, 0, g); const aw = M(box(0.5, 0.04, 1.34), glow(0xffffff, { map: stripes('k' + o.ci, '#ffffff', '#' + cc.toString(16).padStart(6, '0')) }), -o.sd * 0.42, 1.2, 0, g); aw.rotation.z = -o.sd * 0.35; M(box(0.05, 0.5, 1.1), glow(0x2a2018), -o.sd * 0.3, 0.85, 0, g); M(box(0.1, 0.06, 1.2), mat(0x8a6a48), -o.sd * 0.34, 0.58, 0, g); [-0.35, 0, 0.35].forEach((z, i) => M(box(0.08, 0.16, 0.2), mat(SHIRT[(i + o.ci) % 6]), -o.sd * 0.33, 0.7, z, g)); }
    else if (k === 'banco') { M(box(0.3, 0.06, 0.95), mat(0x8a6a48), 0, 0.3, 0, g); M(box(0.05, 0.36, 0.95), mat(0x8a6a48), o.sd * 0.15, 0.5, 0, g); [-0.38, 0.38].forEach(z => M(box(0.28, 0.3, 0.05), mat(0x2a2a30), 0, 0.15, z, g)); }
    else if (k === 'cesto') { M(cyl(0.13, 0.5, 10), mat(0x2f8a4a), 0, 0.38, 0, g); M(cyl(0.02, 0.2, 6), mat(0x2a2a30), 0, 0.1, 0, g); M(cyl(0.14, 0.04, 10), mat(0x1f5a30), 0, 0.64, 0, g); }
    else if (k === 'gslocal') {      /* fachada mirando a la calle (hacia +x): frente negro, marquesina roja con el logo, vidriera iluminada y puerta */
      const lg = document.createElement('canvas'); lg.width = 720; lg.height = 180; const lt = new T.CanvasTexture(lg), im = new Image(); im.onload = () => { lg.getContext('2d').drawImage(im, 0, 0, 720, 180); lt.needsUpdate = true; }; im.src = GS.LOGO;
      M(box(2.2, 3.4, 6.4), mat(0x1c1c22), 0, 1.7, -3.2, g); M(box(2.3, 0.16, 6.5), mat(0xe10600), 0, 3.46, -3.2, g); M(box(0.5, 0.06, 6.2), mat(0xe10600), 1.3, 1.92, -3.2, g);
      const sg = M(new T.PlaneGeometry(3.8, 0.95), curved(new T.MeshBasicMaterial({ map: lt })), 1.135, 2.62, -3.2, g); sg.rotation.y = Math.PI / 2; M(box(0.04, 1.15, 4.1), mat(0x0c0c10), 1.1, 2.62, -3.2, g);
      const vd = M(new T.PlaneGeometry(3.3, 1.35), glow(0xffffff, { map: vidTex() }), 1.108, 0.95, -2.5, g); vd.rotation.y = Math.PI / 2; M(box(0.03, 1.7, 1.24), glow(0xffdfa8), 1.06, 0.86, -5.2, g); M(box(0.03, 0.5, 1.0), glow(0xe8b878), 1.065, 0.3, -5.2, g);
      [-0.66, 0.66].forEach(dz => M(box(0.1, 1.86, 0.09), mat(0xe10600), 1.12, 0.93, -5.2 + dz, g)); M(box(0.1, 0.1, 1.42), mat(0xe10600), 1.12, 1.83, -5.2, g); M(box(0.5, 0.03, 1.5), mat(0x55555c), 1.3, 0.085, -5.2, g);
      g.userData.doors = [-1, 1].map(sd => { const d = new T.Group(); d.position.set(1.12, 0, -5.2 + sd * 0.31); d.userData.z0 = d.position.z; d.userData.sd = sd; M(box(0.035, 1.64, 0.6), curved(new T.MeshBasicMaterial({ color: 0x7fb6e8, transparent: true, opacity: 0.42 })), 0, 0.9, 0, d); M(box(0.05, 0.07, 0.62), mat(0x23232b), 0, 0.1, 0, d); M(box(0.05, 0.05, 0.62), mat(0x23232b), 0, 1.72, 0, d); M(box(0.05, 1.64, 0.04), mat(0x23232b), 0, 0.9, -sd * 0.3, d); M(cyl(0.016, 0.5, 6), mat(0xd8dce4), 0.05, 0.95, -sd * 0.22, d); g.add(d); return d; }); }
    else if (k === 'anden') {      /* 12 m de estación: andén de cada lado con borde amarillo, pared con guarda de color, cartel con el nombre y luces */
      [-1, 1].forEach(sd => { M(box(1.5, 0.3, 12), mat(0xb9b3a6), sd * 2.36, 0.15, -6, g); M(box(0.26, 0.012, 12), glow(0xf2c230), sd * 1.76, 0.306, -6, g); M(box(0.06, 0.3, 12), mat(0x55505e), sd * 1.6, 0.15, -6, g);
        M(box(0.06, 3.6, 12), mat(0xe8e4da), sd * 3.02, 2.1, -6, g); M(box(0.07, 0.34, 12), glow(0x2f9a6a), sd * 3.0, 2.25, -6, g); M(box(0.07, 0.9, 12), mat(0x8a8494), sd * 3.0, 0.75, -6, g);
        const sg = M(new T.PlaneGeometry(1.5, 0.5), glow(0xffffff, { map: subTex(o.name) }), sd * 2.96, 1.55, -3, g); sg.rotation.y = -sd * Math.PI / 2; const sv = M(new T.PlaneGeometry(1.0, 0.36), glow(0xffffff, { map: label('Salida ↗', '#f4f4f4', '#1b2240', 320, 112) }), sd * 2.3, 3.0, -9, g); M(box(0.03, 0.5, 0.03), mat(0x30303a), sd * 2.3, 3.4, -9, g);
        M(box(0.12, 0.05, 3), glow(0xfff2c8), sd * 2.3, 3.7, -4, g); M(box(0.12, 0.05, 3), glow(0xfff2c8), sd * 2.3, 3.7, -10, g); }); }
    else if (k === 'tunelw') {      /* 12 m de túnel cerrado: paredes pegadas a las vías, con cables, una luz y un nicho */
      [-1, 1].forEach(sd => { M(box(0.3, 4, 12), mat(0x3e3a46), sd * 1.78, 2, -6, g); M(box(0.04, 0.06, 12), mat(0x1a1a20), sd * 1.62, 2.6, -6, g); M(box(0.04, 0.05, 12), mat(0xe10600), sd * 1.62, 2.45, -6, g); M(box(0.04, 0.05, 12), mat(0x1a1a20), sd * 1.62, 1.1, -6, g);
        M(box(0.06, 0.16, 0.3), glow(0xfff0c0), sd * 1.61, 3.0, -3, g); M(box(0.05, 1.5, 0.9), mat(0x26232c), sd * 1.62, 0.9, -9, g); }); M(box(3.4, 0.2, 0.4), mat(0x2a2730), 0, 3.75, -0.2, g); }
    else if (k === 'kdiario') {      /* kiosco de diarios y revistas, de espaldas a la pared */
      M(box(0.5, 1.5, 1.5), mat(0x2f6a4a), 0, 0.75, 0, g); M(box(0.62, 0.1, 1.62), mat(0x1f4a34), 0, 1.55, 0, g); M(box(0.05, 0.8, 1.3), glow(0xfff2c8), -o.sd * 0.26, 0.95, 0, g); const cs = [0xe10600, 0xf5c518, 0x37e0ff, 0xf4f4f2, 0x8a3fc0, 0x3bb54a];
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) M(box(0.03, 0.26, 0.2), mat(cs[(r * 3 + c) % 6]), -o.sd * 0.29, 0.75 + r * 0.36, -0.5 + c * 0.25, g); M(box(0.3, 0.5, 1.3), mat(0x8a6a48), -o.sd * 0.38, 0.25, 0, g); [-0.4, 0, 0.4].forEach((z2, i2) => M(box(0.26, 0.04, 0.3), mat(i2 % 2 ? 0xf4f4f2 : 0xd8d0c0), -o.sd * 0.38, 0.52, z2, g)); }
    else if (k === 'portal') {      /* salida en la pared: arco, escalera que sube y cartel verde */
      M(box(0.1, 2.3, 1.7), mat(0x55505e), 0, 1.15, 0, g); M(box(0.06, 1.9, 1.3), glow(0xffe8b8), -o.sd * 0.04, 0.95, 0, g); [0, 1, 2, 3, 4].forEach(i2 => M(box(0.08, 0.05, 1.3 - i2 * 0.12), mat(0x9a9484), -o.sd * 0.07, 0.2 + i2 * 0.32, 0, g)); const sg = M(new T.PlaneGeometry(1.2, 0.34), glow(0xffffff, { map: label('SALIDA', '#1f8a3a', '#fff', 320, 96) }), -o.sd * 0.07, 2.1, 0, g); sg.rotation.y = -o.sd * Math.PI / 2; }
    else if (k === 'puesto') {      /* puesto de feria: mesa con cajones de fruta y verdura bajo un toldo a rayas */
      const cc = ['#e10600', '#2e90d8', '#3bb54a', '#f0a020', '#8a3fc0'][o.ci]; M(box(0.7, 0.08, 2.3), mat(0x8a6638), 0, 0.72, 0, g); [[-0.3, -1.05], [0.3, -1.05], [-0.3, 1.05], [0.3, 1.05]].forEach(q => M(box(0.05, 1.9, 0.05), mat(0x55555c), q[0], 0.95, q[1], g)); M(box(0.7, 0.5, 2.2), mat(0xe8e2d0), 0, 0.42, 0, g);
      const aw = M(box(1.0, 0.05, 2.5), glow(0xffffff, { map: stripes('pu' + o.ci, '#ffffff', cc) }), -o.sd * 0.1, 1.92, 0, g); aw.rotation.z = -o.sd * 0.16; [0xe10600, 0xf5a020, 0x3bb54a, 0xf5c518, 0x8a3fc0].forEach((c, i) => { const zz = -0.9 + i * 0.45; M(box(0.5, 0.14, 0.36), mat(0xb08850), 0, 0.83, zz, g); for (let j = 0; j < 3; j++) M(sph(0.075), mat(c), -0.14 + j * 0.14, 0.94, zz, g); }); }
    else if (k === 'plazap') {      /* un tramo de plaza: pasto, sendero, árboles y cada tanto un farol o un mástil */
      M(box(5.4, 0.06, 6.02), mat(0x5fae5a), 0, 0.0, -3, g); M(box(0.9, 0.065, 6.02), mat(0xd9c9a0), -o.sd * 1.2, 0.002, -3, g); M(box(0.16, 0.14, 6.02), mat(0xb8b2a6), -o.sd * 2.62, 0.05, -3, g);
      [[0.6, -1.2, 1.25], [1.9, -4.2, 1.0], [-0.4, -4.9, 0.85]].forEach((q, i) => { if ((i + o.ci) % 3 === 0 && i) return; M(cyl(0.11, 1.5 * q[2], 8), mat(0x6a4a30), o.sd * q[0], 0.75 * q[2], q[1], g); M(sph(0.75 * q[2]), mat(i % 2 ? 0x3f9a4a : 0x2f8a44), o.sd * q[0], 1.9 * q[2], q[1], g); M(sph(0.5 * q[2]), mat(0x4aa856), o.sd * q[0] + 0.4, 1.6 * q[2], q[1] + 0.3, g); });
      if (o.ci === 0) { M(cyl(0.05, 2.6, 8), mat(0x2f4a3a), -o.sd * 1.9, 1.3, -3, g); M(sph(0.14), glow(0xfff0c0), -o.sd * 1.9, 2.66, -3, g); } else if (o.ci === 1) { [0xe10600, 0xf5c518, 0xff8ac0, 0xf4f4f2].forEach((c, i) => M(sph(0.16), mat(c), -o.sd * (0.2 + (i % 2) * 0.4), 0.16, -2.2 - i * 0.5, g)); } }
    else if (k === 'andamio') {      /* andamio de obra contra la fachada, con media sombra verde */
      [-2.6, 0, 2.6].forEach(z => [-0.3, 0.3].forEach(x => M(box(0.05, 3.4, 0.05), mat(0x8a8e98), x, 1.7, z, g))); [1.1, 2.2, 3.3].forEach(y => { M(box(0.7, 0.05, 5.3), mat(0xb08850), 0, y, 0, g); M(box(0.04, 0.04, 5.3), mat(0x8a8e98), -o.sd * 0.32, y + 0.5, 0, g); });
      M(box(0.02, 2.3, 5.3), curved(new T.MeshBasicMaterial({ color: 0x2f8a4a, transparent: true, opacity: 0.45, depthWrite: false })), -o.sd * 0.34, 2.25, 0, g); M(box(0.5, 0.3, 0.5), mat(0xf07020), 0, 1.28, 1.2, g); }
    else if (k === 'volquete') { M(box(0.9, 0.7, 2.2), mat(0xf0b020), 0, 0.5, 0, g); M(box(0.94, 0.08, 2.24), mat(0xc88a10), 0, 0.86, 0, g); M(box(0.7, 0.2, 1.8), mat(0x8a8478), 0, 0.92, 0, g); [[-0.2, 0.5, 0xb0a998], [0.15, -0.4, 0x6a6a72], [0, 0, 0x9a8a70]].forEach(q => M(box(0.3, 0.2, 0.3), mat(q[2]), q[0], 1.05, q[1], g).rotation.y = q[1]); [-0.9, 0.9].forEach(z => M(box(0.94, 0.14, 0.06), glow(0xffffff, { map: stripes('vq', '#f6f6f6', '#e10600') }), 0, 0.3, z * 1.23, g)); }
    else if (k === 'cruce') {      /* esquina: la calle que cruza, la senda peatonal y los semáforos */
      [-1, 1].forEach(sd => { M(box(7, 0.03, 4.6), mat(0x3a3a42), sd * 5.0, 0.07, 0, g); M(box(7, 0.035, 0.1), mat(0xe8e8ee), sd * 5.0, 0.072, 0, g); M(cyl(0.035, 2.3, 8), mat(0x2a2a30), sd * 1.72, 1.15, 2.5, g); M(box(0.16, 0.44, 0.14), mat(0x23232b), sd * 1.72, 2.2, 2.5, g); [0xff3a30, 0xffb020, 0x3bdc6a].forEach((c, i) => M(sph(0.045), i === 2 ? glow(c) : mat(c === 0xff3a30 ? 0x5a1a16 : 0x5a4210), sd * 1.72, 2.33 - i * 0.13, 2.58, g)); });
      for (let i = 0; i < 7; i++) M(box(0.26, 0.012, 1.3), mat(0xf2f2f2), -1.26 + i * 0.42, 0.012, 2.9, g); }
    else if (k === 'parada') { M(cyl(0.025, 1.7, 8), mat(0x44444a), 0, 0.85, 0, g); M(box(0.42, 0.42, 0.04), glow(0xffffff, { map: label(o.n, '#183c96', '#fff', 128, 128) }), 0, 1.75, 0, g); }
    else if (k === 'boca') {      /* boca de subte: reja de hierro, escalera que baja y un cartel bien alto para verla de lejos y pasar por debajo */
      const fe = mat(0x1f3328), st = [0x8a8a92, 0x6e6e78, 0x54545e, 0x3a3a44, 0x24242c, 0x121218];
      st.forEach((c, i2) => M(box(0.84, 0.02, 0.72), i2 > 3 ? glow(c) : mat(c), 0, 0.012 - i2 * 0.001, -0.5 - i2 * 0.72, g)); M(box(0.84, 0.5, 0.05), glow(0x0a0a0e), 0, 0.26, -4.5, g);
      [-1, 1].forEach(sx => { M(box(0.05, 0.6, 4.5), fe, sx * 0.46, 0.3, -2.3, g); M(box(0.08, 0.05, 4.6), mat(0x2f4a3a), sx * 0.46, 0.62, -2.3, g); for (let i2 = 0; i2 < 6; i2++) M(box(0.07, 0.72, 0.07), fe, sx * 0.46, 0.36, -0.1 - i2 * 0.88, g);
        M(cyl(0.055, 3.0, 8), fe, sx * 0.52, 1.5, 0, g); M(sph(0.1), glow(0xfff0c0), sx * 0.52, 3.08, 0, g); M(box(0.16, 0.16, 0.16), fe, sx * 0.52, 0.08, 0, g); });
      M(box(0.94, 0.6, 0.05), fe, 0, 0.3, -4.56, g); M(box(1.14, 0.07, 0.1), fe, 0, 2.9, 0, g); M(box(1.14, 0.07, 0.1), fe, 0, 2.42, 0, g);
      M(box(1.0, 0.42, 0.07), glow(0xffffff, { map: subTex(o.name) }), 0, 2.66, 0, g); M(cyl(0.05, 1.4, 8), fe, 0, 3.6, 0, g); const dc = M(cyl(0.42, 0.08, 24), glow(0xf5c518), 0, 4.5, 0, g); dc.rotation.x = Math.PI / 2; M(plane(0.5, 0.5), glow(0xffffff, { map: label('B', null, '#1b2240', 128, 128), transparent: true }), 0, 4.5, 0.05, g);
      M(box(0.9, 0.012, 24), mat(0xe9dcc0), 0, 0.008, 12.5, g); for (let i2 = 0; i2 < 8; i2++) M(box(0.5, 0.014, 0.22), glow(0xf5c518), 0, 0.012, 2 + i2 * 3, g);
      const ar = M(plane(0.5, 0.5), glow(0xffffff, { map: label('⬇', null, '#f5c518', 128, 128), transparent: true }), 0, 1.75, 0.02, g); g.userData.arrow = ar; }
    else if (k === 'salida') {      /* salida del subte: un hueco de escalera cerrado (paredes, techo y fondo) que sube hacia la luz de la calle; el andén termina ahí */
      const y0 = 0.3, tile = mat(0xd9d4c8), dark = mat(0x4a4654), N2 = 12, LN = 7.2, HT = 2.6;
      for (let i2 = 0; i2 < N2; i2++) M(box(1.0, 0.2, LN / N2 + 0.02), mat(i2 % 2 ? 0x9a9484 : 0xb0a998), 0, y0 + (i2 + 0.5) * HT / N2, -0.6 - (i2 + 0.5) * LN / N2, g);      /* escalones */
      for (let i2 = 0; i2 < N2; i2++) M(box(1.0, 0.03, 0.05), glow(0xf2c230), 0, y0 + (i2 + 1) * HT / N2 + 0.005, -0.6 - (i2 + 0.05) * LN / N2, g);
      [-1, 1].forEach(sx => { M(box(0.14, 5.4, LN + 0.8), tile, sx * 0.6, y0 + 2.7, -0.4 - LN / 2, g); M(box(0.15, 0.3, LN + 0.8), glow(0x2f9a6a), sx * 0.595, y0 + 2.0, -0.4 - LN / 2, g); const hr = M(box(0.05, 0.05, LN + 0.4), mat(0x37a0c8), sx * 0.5, y0 + 2.1, -0.6 - LN / 2, g); hr.rotation.x = Math.atan2(HT, LN); M(box(0.2, 5.4, 0.2), dark, sx * 0.62, y0 + 2.7, 0, g); });
      M(box(1.4, 0.2, LN + 0.8), dark, 0, y0 + 5.4, -0.4 - LN / 2, g); M(box(1.4, 2.6, 0.2), dark, 0, y0 + 4.2, 0, g);                                                  /* techo y dintel */
      M(box(1.34, 3.2, 0.1), glow(0xfff6dc), 0, y0 + HT + 1.5, -0.7 - LN, g); M(box(1.6, 6, 0.3), dark, 0, 3, -1.0 - LN, g);
      M(box(1.0, 0.4, 0.07), glow(0xffffff, { map: label('SALIDA', '#1f8a3a', '#fff', 320, 128) }), 0, y0 + 2.62, 0.12, g); g.userData.arrow = M(plane(0.5, 0.5), glow(0xffffff, { map: label('⬆', null, '#5dff9b', 128, 128), transparent: true }), 0, y0 + 1.8, 0.02, g); }
    return g;
  }
  function keyOf(o, grp) { if (grp === 'obs') return o.k === 'rama' ? 'rama' + o.lane + o.sd : o.k === 'bici' || o.k === 'camionr' ? o.k + o._ci : o.k === 'bus' ? 'bus' + o.line.n : o.k === 'car' ? 'car' + (o._ci != null ? o._ci : (o._ci = Math.floor(Math.random() * CARS.length))) : o.k; if (grp === 'item') return o.k === 'part' ? 'part_' + o.part.id : o.k === 'pow' ? 'pow_' + o.pw : o.k === 'letra' ? 'letra' + o.i : o.k; return o.k === 'parada' ? 'parada' + o.n : o.k === 'boca' ? 'boca' + o.name : o.k === 'gente' ? 'gente' + o.ci + '_' + ((o.ph * 10 | 0) % 4) : o.k === 'kiosco' ? o.k + o.ci : o.k === 'anden' ? 'anden' + o.name : o.k === 'puesto' ? 'puesto' + o.ci : o.k === 'plazap' ? 'plazap' + o.sd + o.ci : o.k === 'andamio' || o.k === 'volquete' ? o.k + o.sd : o.k; }
  function acquire(o, grp) { const key = keyOf(o, grp); let m = pools[key] && pools[key].pop(); if (!m) { m = grp === 'obs' ? ((o.k === 'car' || o.k === 'taxi' || o.k === 'van' || o.k === 'bus' || o.k === 'tren') ? vehicle(o.k, o) : prop(o.k, o)) : grp === 'item' ? item(o.k, o) : scen(o.k, o); m.userData.key = key; scene.add(m); } m.visible = true; if (grp === 'scen' && o.k === 'b') setupBuilding(m, o); return m; }
  function setupBuilding(g, o) {
    const u = g.userData, D = 3, sd = o.sd, x = sd * (2.55 + D / 2), fx = -sd * (D / 2 + 0.012); g.position.x = x;
    u.wall.scale.set(D, o.h, o.dep - 0.25); u.wall.position.set(0, o.h / 2, 0); u.wall.material = mat((o.col[0] << 16) | (o.col[1] << 8) | (o.col[2] | 0));
    u.corn.scale.set(D + 0.2, 0.16, o.dep - 0.1); u.corn.position.set(0, o.h + 0.08, 0); u.corn.material = mat(((Math.min(255, o.col[0] + 40)) << 16) | ((Math.min(255, o.col[1] + 40)) << 8) | Math.min(255, (o.col[2] | 0) + 40));
    u.base.scale.set(D + 0.03, 1.2, o.dep - 0.22); u.base.position.set(0, 0.6, 0);
    const rows = Math.max(0, Math.floor((o.h - 1.6) / 1.05)), cols = Math.max(1, Math.floor((o.dep - 0.6) / 1.3)); u.win.visible = rows > 0;
    if (rows) { u.win.scale.set(cols * 1.3, rows * 1.05, 1); u.win.position.set(fx, 1.55 + rows * 1.05 / 2, 0); u.win.rotation.y = -sd * Math.PI / 2; const uv = u.win.geometry.attributes.uv; uv.setXY(0, 0, rows); uv.setXY(1, cols, rows); uv.setXY(2, 0, 0); uv.setXY(3, cols, 0); uv.needsUpdate = true; }
    const has = !!o.sign; u.awn.visible = u.sign.visible = has; const zl = o.dep - 0.25, q = o.lit || 0, lc = u.corn.material;
    /* planta baja: con cartel es un local con vidriera; sin cartel, una entrada con puerta */
    u.vid.visible = has; if (has) { u.vid.scale.set(zl * 0.6, 0.98, 1); u.vid.position.set(fx - sd * 0.006, 0.62, sd * zl * 0.14); u.vid.rotation.y = -sd * Math.PI / 2; }
    const dz = has ? -sd * zl * 0.34 : (q - 0.5) * zl * 0.5; u.door.scale.set(0.05, 1.02, has ? zl * 0.18 : 0.62); u.door.position.set(fx, 0.58, dz); u.knob.position.set(fx - sd * 0.04, 0.56, dz + 0.2 * (has ? zl * 0.3 : 1));
    u.pil.forEach((pl, i) => { pl.material = lc; pl.scale.set(0.1, o.h, 0.16); pl.position.set(fx + sd * 0.02, o.h / 2, (i ? 1 : -1) * (zl / 2 - 0.08)); });
    const nb = q > 0.42 ? Math.min(rows, 4) : 0; u.balc.forEach((b, i) => { b.visible = i < nb; if (i < nb) { b.position.set(fx - sd * 0.16, 1.5 + i * 1.05, 0); b.scale.z = cols * 1.3 * 0.94; b.userData.rail.position.x = b.userData.top.position.x = -sd * 0.155; } });
    u.tank.visible = q * 7 % 1 > 0.45 && o.h > 2.6; u.tank.position.set(sd * 0.5, o.h + 0.16, (q * 3 % 1 - 0.5) * zl * 0.5); u.ac.visible = q * 5 % 1 > 0.5; u.ac.position.set(-sd * 0.4, o.h + 0.16, (q * 11 % 1 - 0.5) * zl * 0.6); u.ant.visible = q * 13 % 1 > 0.6; u.ant.position.set(sd * 0.9, o.h + 0.6, (q * 17 % 1 - 0.5) * zl * 0.5);
    if (has) { const L = o.dep - 0.9; u.awn.scale.set(0.5, 0.06, L); u.awn.position.set(fx - sd * 0.25, 1.32, 0); u.awn.rotation.z = sd * 0.35; u.awn.material = mat(hexN(o.sc));
      u.sign.scale.set(L, 0.5, 1); u.sign.position.set(fx - sd * 0.015, 1.72, 0); u.sign.rotation.y = -sd * Math.PI / 2; u.sign.material = glow(0xffffff, { map: label(o.sign, o.neon ? '#16121c' : '#f8f4e8', o.neon ? '#ffd9a0' : o.sc, 512, 96) }); }
    /* edificios de la librería libre: reemplazan el cuerpo armado con cajas; quedan el cartel y el toldo del comercio */
    if (GS.KEDIF && GS.MODELS && GS.MODELS.kedif) {
      if (o._ke == null) { const want = o.h / o.dep, L = GS.KEDIF.map((e, i) => [Math.abs(Math.log((e[2] / e[1]) / want)), i]).sort((a, b) => a[0] - b[0]); o._ke = L[Math.floor(q * 97) % 3][1]; }
      u.ke = u.ke || {}; let n = u.ke[o._ke]; if (!n) { const id = GS.KEDIF[o._ke][0], hi = sub('kedif', 'ke_' + id + '_a'), lo = sub('kedif', 'ke_' + id + '_b'), vi = sub('kedif', 'ke_' + id + '_v'); n = new T.Group(); [hi, lo, vi].forEach(x => { if (x) n.add(x); }); n.userData.hi = hi; n.userData.lo = lo; n.userData.vi = vi;
        if (vi) vi.traverse(x => { if (x.isMesh) x.material = P.glass || (P.glass = curved(new T.MeshBasicMaterial({ color: 0x39445e }))); }); g.add(n); u.ke[o._ke] = n; }      /* los vidrios van aparte: de noche se encienden */
      Object.keys(u.ke).forEach(k => { u.ke[k].visible = u.ke[k] === n; }); u.keN = n; n.rotation.y = -sd * Math.PI / 2; n.scale.set(o.dep - 0.25, o.h, D); n.position.set(0, 0, 0);
      const key = (o.col[0] << 16) | (o.col[1] << 8) | (o.col[2] | 0), tm = KEM[key] || (KEM[key] = curved(new T.MeshLambertMaterial({ vertexColors: true, color: new T.Color(0.62 + 0.38 * o.col[0] / 255, 0.62 + 0.38 * o.col[1] / 255, 0.62 + 0.38 * o.col[2] / 255) }))); [n.userData.hi, n.userData.lo].forEach(r => { if (r) r.traverse(x => { if (x.isMesh) x.material = tm; }); });
      u.wall.visible = u.base.visible = u.corn.visible = u.win.visible = u.vid.visible = u.door.visible = u.knob.visible = u.det.visible = false; u.pil.forEach(x => { x.visible = false; });
    }
  }
  const KEM = {};

  /* ---------- escena fija: piso, calle, veredas, cielo, sol, túnel y repartidor ---------- */
  function build(canvas) {
    rd = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); rd.setClearColor(0x000000, 1);
    scene = new T.Scene(); scene.fog = new T.Fog(0xffd6aa, 16, 86); cam = new T.PerspectiveCamera(66, 1, 0.1, 400);
    hemi = new T.HemisphereLight(0xfff0dc, 0x8a7a70, 0.95); scene.add(hemi); sun = new T.DirectionalLight(0xffd0a0, 0.75); sun.position.set(6, 10, 4); scene.add(sun);
    skyCv = document.createElement('canvas'); skyCv.width = 4; skyCv.height = 256; skyTex = new T.CanvasTexture(skyCv); scene.background = skyTex;
    P.win = curved(new T.MeshBasicMaterial({ map: facadeTex(), transparent: true, alphaTest: 0.3, color: 0x39445e })); P.win.map.wrapS = P.win.map.wrapT = T.RepeatWrapping;
    /* cara de la moneda: dorada, con las letras G y S recortadas del logo real (así la tipografía es la del logo) */
    const coinT = canvasTex('coin', 128, 128, (g) => { const r = g.createRadialGradient(46, 40, 6, 64, 64, 64); r.addColorStop(0, '#fff0a0'); r.addColorStop(0.55, '#f5c518'); r.addColorStop(1, '#d09a00'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill(); g.strokeStyle = '#b97f00'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke(); });
    P.coinFace = curved(new T.MeshBasicMaterial({ map: coinT }));
    if (GS.LOGO) { const li = new Image(); li.onload = () => { try { const c = document.createElement('canvas'); c.width = li.naturalWidth; c.height = li.naturalHeight; const x = c.getContext('2d'); x.drawImage(li, 0, 0); const k = li.naturalWidth / 720, g = coinT.image.getContext('2d');
        const glyph = (x0, x1, dx) => { const sw = Math.round((x1 - x0 + 4) * k), sh = Math.round(150 * k), d = x.getImageData(Math.round((x0 - 2) * k), Math.round(15 * k), sw, sh), q = d.data; for (let i = 0; i < q.length; i += 4) { const a = Math.max(q[i], q[i + 1], q[i + 2]); q[i] = 96; q[i + 1] = 52; q[i + 2] = 0; q[i + 3] = a; } const t = document.createElement('canvas'); t.width = sw; t.height = sh; t.getContext('2d').putImageData(d, 0, 0); const hh = 70, ww = hh * sw / sh; g.drawImage(t, dx - ww / 2, 64 - hh / 2, ww, hh); };
        glyph(18, 94, 44); glyph(382, 455, 86); coinT.needsUpdate = true; } catch (e) {} }; li.src = GS.LOGO; }
    P.leaf = mat(0x5c9654); P.halo = curved(new T.MeshBasicMaterial({ map: canvasTex('halo', 64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,236,170,1)'); r.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
    /* calle con líneas pintadas en la textura: se "mueve" corriendo la textura, no la malla */
    const L = 150, road = canvasTex('road2', 256, 256, (g) => { g.fillStyle = '#46464f'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '255,255,255' : '0,0,0') + ',.05)'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } g.fillStyle = '#f2f2f2'; [85, 171].forEach(x => g.fillRect(x - 3, 0, 6, 110)); g.fillRect(4, 0, 6, 256); g.fillRect(246, 0, 6, 256); });
    road.wrapT = T.RepeatWrapping; road.repeat.set(1, L / 4); P.roadT = road; P.road = M(plane(3.12, L), curved(new T.MeshLambertMaterial({ map: road })), 0, 0, -L / 2 + 12, scene); P.road.rotation.x = -Math.PI / 2;
    const walk = canvasTex('walk', 128, 128, (g) => { g.fillStyle = '#c8bca6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); } g.fillStyle = '#9a9086'; g.fillRect(0, 0, 10, 128); });
    walk.wrapS = walk.wrapT = T.RepeatWrapping; P.walkT = [];
    [-1, 1].forEach(s => { const t = walk.clone(); t.needsUpdate = true; t.repeat.set(s, L / 1.1); P.walkT.push(t); const w = M(plane(1.1, L), curved(new T.MeshLambertMaterial({ map: t })), s * 2.11, 0.07, -L / 2 + 12, scene); w.rotation.x = -Math.PI / 2; const cb = M(box(0.06, 0.07, L), mat(0x8a8078), s * 1.59, 0.035, -L / 2 + 12, scene); });
    P.ground = M(plane(80, L), curved(new T.MeshLambertMaterial({ color: 0xb8ac98 })), 0, -0.02, -L / 2 + 12, scene); P.ground.rotation.x = -Math.PI / 2;
    P.sun = M(plane(34, 34), new T.MeshBasicMaterial({ map: canvasTex('sun', 128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,248,220,1)'); r.addColorStop(0.14, 'rgba(255,226,150,.7)'); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }), 20, 13, -150, scene);
    /* Obelisco al fondo: apoyado en el horizonte (sigue la curva del camino) y con la base que se pierde en la bruma, en vez de quedar flotando y cortado */
    P.obel = new T.Group(); { const om = curved(new T.MeshLambertMaterial({ color: 0xf2ece0, fog: false })); M(new T.CylinderGeometry(0.62, 1.0, 15, 4, 6), om, 0, 7.5, 0, P.obel).rotation.y = Math.PI / 4; M(new T.ConeGeometry(0.62, 1.7, 4), om, 0, 15.85, 0, P.obel).rotation.y = Math.PI / 4;
      P.obelHaze = curved(new T.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, map: canvasTex('ohz', 8, 128, g => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); }) })); const hz = M(new T.PlaneGeometry(30, 9, 8, 1), P.obelHaze, 0, 4.2, 0.6, P.obel); hz.renderOrder = 3; }
    P.obel.position.set(0, 0, -93); scene.add(P.obel);
    /* túnel del subte */
    P.tun = new T.Group(); [-1, 1].forEach(s => { M(box(0.4, 4, L), mat(0x8a8494), s * 3.2, 2, -L / 2 + 12, P.tun); M(box(0.42, 0.26, L), glow(0xe10600), s * 3.19, 1.9, -L / 2 + 12, P.tun);
});
    P.railT = canvasTex('rail', 256, 256, (g) => { g.fillStyle = '#2b2824'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '150,140,125' : '0,0,0') + ',.25)'; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); }
      [43, 128, 213].forEach(cx => { [10, 74, 138, 202].forEach(y => { g.fillStyle = '#6a4a30'; g.fillRect(cx - 36, y, 72, 24); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(cx - 36, y + 20, 72, 4); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(cx - 36, y, 72, 3); }); [-21, 21].forEach(d => { g.fillStyle = '#7d828c'; g.fillRect(cx + d - 4, 0, 8, 256); g.fillStyle = '#d8dce4'; g.fillRect(cx + d - 1.5, 0, 3, 256); }); }); });
    P.railT.wrapT = T.RepeatWrapping; P.railT.repeat.set(1, L / 4);
    M(box(7, 0.3, L), mat(0x6a6474), 0, 4, -L / 2 + 12, P.tun); P.tunL = []; for (let i = 0; i < 14; i++) P.tunL.push(M(box(0.22, 0.05, 2.4), glow(0xfff2c8), 0, 3.82, 0, P.tun)); P.tun.visible = false; scene.add(P.tun);
    /* repartidor y moto, con formas simples (se reemplazan por los modelos de Blender en las fases 2 y 4) */
    const pl = new T.Group(), body = new T.Group(); pl.add(body); body.scale.set(0.72, 0.72, 0.72); P.pl = pl; P.body = body; scene.add(pl);
    if (GS.MODELS && GS.MODELS.krider && GS.KRIDER) krBuild(body); else {
    const moto = model('moto');
    if (moto) { body.add(moto); const by = moto.userData.by; P.wh = [by.rueda_del, by.rueda_tra].filter(Boolean); P.bar = by.moto_manubrio || null; P.moto0 = moto; P.wh0 = P.wh; P.bar0 = P.bar; P.seat = by.ancla_asiento ? by.ancla_asiento.position.clone() : null; }
    else { const w1 = M(cyl(0.2, 0.13, 16), mat(0x141418), 0, 0.2, 0.42, body); w1.rotation.z = Math.PI / 2; const w2 = M(cyl(0.2, 0.13, 16), mat(0x141418), 0, 0.2, -0.5, body); w2.rotation.z = Math.PI / 2; P.wh = [w1, w2]; P.whZ = true;
      M(box(0.3, 0.26, 0.9), mat(0xd8d8de), 0, 0.42, 0, body); M(box(0.34, 0.1, 0.5), mat(0x23232b), 0, 0.6, 0.12, body); M(box(0.08, 0.5, 0.08), mat(0x8a8a92), 0, 0.72, -0.44, body); M(box(0.6, 0.05, 0.05), mat(0x23232b), 0, 0.98, -0.44, body); M(box(0.12, 0.06, 0.03), glow(0xff3a30), 0, 0.46, 0.46, body); }
    const rep = model('repartidor');
    if (rep) {      /* repartidor de Blender: se apoya en el asiento; "rep_arriba" gira para agacharse y el logo va sobre la placa de la mochila */
      if (P.seat) rep.position.copy(P.seat); else rep.position.set(0, 0.62, 0.2); body.add(rep); P.rep = rep; P.rider = null; P.up = rep.userData.by.rep_arriba || null;
      const an = rep.userData.by.ancla_logo; if (an && GS.LOGO) { const img = new Image(), tx = new T.Texture(img); img.onload = () => { tx.needsUpdate = true; }; img.src = GS.LOGO; tx.anisotropy = 4; const lg = M(plane(0.35, 0.0875), curved(new T.MeshBasicMaterial({ map: tx, transparent: true })), 0, 0, 0.004, an); P.logo = lg; }
    } else {
    const rider = new T.Group(); rider.position.set(0, P.seat ? P.seat.y - 0.04 : 0.62, P.seat ? P.seat.z - 0.06 : 0); body.add(rider); P.rider = rider; P.riderZ = rider.position.z;
      [-0.13, 0.13].forEach(x => M(box(0.12, 0.3, 0.36), mat(0x2a3550), x, 0.02, -0.06, rider)); M(box(0.4, 0.5, 0.26), mat(0x23232b), 0, 0.38, 0.02, rider); [-0.25, 0.25].forEach(x => { const a = M(box(0.1, 0.1, 0.44), mat(0x23232b), x, 0.5, -0.22, rider); a.rotation.x = 0.35; });
      M(box(0.46, 0.46, 0.3), mat(0xe10600), 0, 0.42, 0.3, rider); M(box(0.47, 0.08, 0.31), mat(0xb00500), 0, 0.63, 0.3, rider); M(plane(0.26, 0.2), glow(0xffffff), 0, 0.42, 0.455, rider); M(plane(0.18, 0.12), glow(0x0a0a0a), 0, 0.42, 0.458, rider);
      M(sph(0.17), mat(0xf2f2f4), 0, 0.82, 0, rider); M(box(0.345, 0.06, 0.345), mat(0xe10600), 0, 0.84, 0, rider); M(box(0.26, 0.08, 0.06), mat(0x23232b), 0, 0.8, -0.15, rider);
    }
    }
    P.shadow = blob(scene, 0.6, 1.0); P.aura = M(sph(0.75), glow(0x5dff9b, { transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.62, 0, pl); P.aura.scale.set(0.8, 0.8, 0.8); P.turbo = M(sph(0.8), glow(0xf5c518, { transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.62, 0, pl); P.turbo.scale.set(0.8, 0.8, 0.8);
    P.beam = M(plane(3.4, 7), curved(new T.MeshBasicMaterial({ map: canvasTex('beam3', 128, 128, g => { g.clearRect(0, 0, 128, 128); const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,240,190,0)'); r.addColorStop(0.5, 'rgba(255,240,190,.13)'); r.addColorStop(1, 'rgba(255,240,190,.3)'); g.fillStyle = r; for (let i = 0; i < 6; i++) { const wd = 64 - i * 8; g.beginPath(); g.moveTo(64 - 3, 128); g.lineTo(64 + 3, 128); g.lineTo(64 + wd, 0); g.lineTo(64 - wd, 0); g.closePath(); g.fill(); } }),      /* cono de luz: nace angosto en el farol y se abre hacia adelante, con los bordes suaves */ transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })), 0, 0.04, -4.95, scene); P.beam.rotation.x = -Math.PI / 2;
    P.fx = []; for (let i = 0; i < 40; i++) { const f = M(sph(0.05), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), 0, -5, 0, scene); f.visible = false; P.fx.push(f); }
    try { initBloom(); } catch (e) { useBloom = false; }
    ready = true;
  }

  /* ---------- brillo leve (bloom) hecho a mano: escena a una textura, se extrae lo más claro, se desenfoca y se suma ---------- */
  function initBloom() {
    const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sq = new T.Scene(), qm = new T.Mesh(new T.PlaneGeometry(2, 2), null); sq.add(qm);
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const mk = (fs, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false });
    const bright = mk('uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.93, 1.0, l), 1.0); }', { t: { value: null } });
    const blur = mk('uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.070; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new T.Vector2() } });
    const mixm = mk('uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 vUv; void main(){ vec3 c = texture2D(a, vUv).rgb + texture2D(b, vUv).rgb * k; vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.35; gl_FragColor = vec4(c, 1.0); }', { a: { value: null }, b: { value: null }, k: { value: 0.28 } });
    bloom = { oc, sq, qm, bright, blur, mixm, rt: null, a: null, b: null };
  }
  function sizeBloom() { if (!bloom) return; ['rt', 'a', 'b'].forEach(k => { if (bloom[k]) bloom[k].dispose(); }); const pw = Math.round(W * rd.getPixelRatio()), ph = Math.round(H * rd.getPixelRatio()); bloom.rt = new T.WebGLRenderTarget(pw, ph, { depthBuffer: true }); bloom.a = new T.WebGLRenderTarget(pw >> 2, ph >> 2, { depthBuffer: false }); bloom.b = new T.WebGLRenderTarget(pw >> 2, ph >> 2, { depthBuffer: false }); }
  function present() {
    if (!bloom || !useBloom || !bloom.rt) { rd.setRenderTarget(null); rd.render(scene, cam); return; }
    const b = bloom, pass = (m, target) => { b.qm.material = m; rd.setRenderTarget(target); rd.render(b.sq, b.oc); };
    rd.setRenderTarget(b.rt); rd.render(scene, cam); b.bright.uniforms.t.value = b.rt.texture; pass(b.bright, b.a);
    b.blur.uniforms.t.value = b.a.texture; b.blur.uniforms.d.value.set(1 / b.a.width, 0); pass(b.blur, b.b); b.blur.uniforms.t.value = b.b.texture; b.blur.uniforms.d.value.set(0, 1 / b.a.height); pass(b.blur, b.a);
    b.mixm.uniforms.a.value = b.rt.texture; b.mixm.uniforms.b.value = b.a.texture; pass(b.mixm, null);
  }

  function resize(w, h, dpr) { W = w; H = h; rd.setPixelRatio(dpr); rd.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.62 ? 68 : 58; cam.updateProjectionMatrix(); sizeBloom(); }
  function sync(list, grp, S) { for (const o of list) { if (grp === 'item' && o.got) continue; let m = live.get(o); if (!m) { m = acquire(o, grp); live.set(o, m); } m.userData.f = frame; place(o, m, grp, S); } }
  function place(o, m, grp, S) {
    if (grp === 'obs') { m.position.set(o.x, 0, -o.z); const u = m.userData;
      if (o.k === 'bus') { const on = o.sw && o.sw.t < 1 && Math.floor(S.t * 7) % 2 === 0, side = o.sw ? (o.sw.to < o.lane ? -1 : 1) : 0; if (u['bl-1']) { u['bl-1'].visible = on && side < 0; u.bl1.visible = on && side > 0; } m.rotation.y = o.sw && o.sw.t < 1 ? -(o.sw.to < o.lane ? -1 : 1) * Math.sin(o.sw.t * Math.PI) * 0.12 : 0; }
      if (o.k === 'paloma') { u.wings.forEach(w => { w.rotation.z = -w.userData.sd * Math.sin(S.t * 16 + o.z + w.userData.ph) * 0.8; }); u.birds.forEach((bd, i) => { bd.position.y = bd.userData.y0 + Math.sin(S.t * 6 + o.z + i) * 0.06; }); }
      else if (o.k === 'piquete') u.fl.forEach((f, i) => { f.scale.set(1 + Math.sin(S.t * 17 + i) * 0.15, 1 + Math.sin(S.t * 23 + i * 2) * 0.25, 1); });
      else if (o.k === 'pozo' || o.k === 'valla') u.lamp.visible = Math.floor(S.t * 4) % 2 === 0;
      else if (o.k === 'perrox' && u.frames) { m.rotation.y = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; kframe(u.frames, 1 + Math.floor(S.t * 11) % 3); }
      else if (o.k === 'perrox') { m.rotation.y = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; m.position.y = Math.abs(Math.sin(S.t * 14)) * 0.09; u.paws.forEach((l, i2) => { l.rotation.x = Math.sin(S.t * 14 + (i2 % 2 ? 0 : Math.PI)) * 0.7; }); u.tail.rotation.z = Math.sin(S.t * 18) * 0.5; }
      else if (o.k === 'perro') u.tail.rotation.z = Math.sin(S.t * 12 + o.z) * 0.6;
      else if (o.k === 'bici') u.legs.forEach((l, i) => { l.position.y = (u.pedal ? l.userData.y0 : 0.64) + Math.sin(S.t * 9 + i * Math.PI) * (u.pedal ? 0.05 : 0.07); }); }
    else if (grp === 'item') { const u = m.userData;
      if (o.k === 'part' && u.coin) { const hop = Math.max(0, Math.sin(S.t * 3.2 - o.z * 0.55)); m.position.set(o.x, o.yh + hop * hop * 0.26, -o.z); m.rotation.y = -S.t * 1.7; }
      else if (o.k === 'part') { m.position.set(o.x, o.yh + Math.sin(S.t * 5 + o.z) * 0.06, -o.z); m.quaternion.copy(cam.quaternion); u.ring.visible = !!o.want; const s = o.want ? 1.5 + Math.sin(S.t * 7) * 0.12 : 1; m.scale.set(s, s, s); u.arrow.position.y = 0.95 + Math.sin(S.t * 6) * 0.12; if (P.wantBeam) { P.wantBeam.visible = true; P.wantBeam.position.set(o.x, 3, -o.z); } }
      else if (o.k === 'letra') { m.position.set(o.x, o.yh + Math.sin(S.t * 3 + o.z) * 0.1, -o.z); m.rotation.y = S.t * 2.2; u.beam.rotation.y = -S.t * 2.2; }
      else if (o.k === 'pow') { m.position.set(o.x, o.yh, -o.z); m.quaternion.copy(cam.quaternion); const s = 1 + Math.sin(S.t * 7) * 0.06; m.scale.set(s, s, s); }
      else if (o.k === 'subte') { m.position.set(o.x, o.yh, -o.z); m.rotation.y = Math.sin(S.t * 2) * 0.3; }
      else { m.position.set(o.x, 0, -o.z); const pu = 0.5 + 0.5 * Math.sin(S.t * 6); u.pad.material.opacity = 0.25 + 0.25 * pu; u.ring.scale.set(1 + pu * 0.18, 1 + pu * 0.18, 1); if (u.armR) { u.arm.rotation.z = -2.6 + Math.sin(S.t * 9) * 0.3; } else u.arm.rotation.z = -0.5 + Math.sin(S.t * 9) * 0.35; u.pin.position.y = 2.75 + Math.sin(S.t * 4) * 0.15; u.pin.rotation.y = S.t * 2; } }
    else { if (o.k === 'b') { m.position.z = -(o.z + o.dep / 2 - 0.12); { const u = m.userData, mid = o.z < 62; if (u.keN) { const near = o.z < 18, d = u.keN.userData; if (d.hi) d.hi.visible = near || !d.lo; if (d.lo) d.lo.visible = !near; if (d.vi) d.vi.visible = o.z < 45; if (!mid) u.awn.visible = false; } else { u.det.visible = o.z < 34; u.base.visible = u.corn.visible = mid; if (!mid) u.awn.visible = false; } } } else if (o.k === 'cruce' || o.k === 'anden' || o.k === 'tunelw') m.position.set(0, 0, -o.z); else if (o.k === 'gslocal') { m.position.set(o.sd * o.off, 0.07, -o.z); const op = S.mode === 'intro' ? Math.min(1, Math.max(0, S.intro < 0.25 ? S.intro / 0.25 : 1.9 - S.intro)) : 0; m.userData.doors.forEach(d => { d.position.z = d.userData.z0 + d.userData.sd * op * 0.56; }); } else if (o.off) { m.position.set(o.sd * o.off, o.y0 != null ? o.y0 : 0.07, -o.z); if (o.k !== 'boca' && o.k !== 'salida' && o.k !== 'plazap') m.visible = o.z < (o.k === 'gente' ? 34 : 46); if (m.userData.arrow) m.userData.arrow.position.y += Math.sin(S.t * 6) * 0.004; if (o.k === 'gente') { m.rotation.y = o.v > 0 ? 0 : o.v < 0 ? Math.PI : -o.sd * Math.PI / 2; const sw = o.v ? Math.sin(S.t * 9 + o.ph) : 0, u = m.userData; if (u.frames) { const f = o.v ? [1, 2, 3, 2][Math.floor(S.t * 7 + o.ph * 3) % 4] : 0; u.frames.forEach((x, i) => { x.visible = i === f; }); } if (u.rot) { u.legs.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * sw * 0.6; }); u.arms.forEach((l, i) => { l.rotation.x = (i ? 1 : -1) * sw * 0.5; }); } else { u.legs.forEach((l, i) => { l.position.z = (i ? -1 : 1) * sw * 0.09; }); u.arms.forEach((l, i) => { l.position.z = (i ? 1 : -1) * sw * 0.07; }); } } } else { m.position.set(o.sd * 1.95, 0.07, -o.z); if (o.k === 'farol') { m.userData.arm.position.x = -o.sd * 0.25; m.userData.bulb.position.x = m.userData.halo.position.x = -o.sd * 0.5; m.userData.halo.quaternion.copy(cam.quaternion); } else if (o.k === 'parada' || o.k.indexOf('boca') === 0) m.rotation.y = 0; } }
  }
  function sky(p) { const k = p.sky[0] + p.sky[1]; if (k === skyKey) return; skyKey = k; const g = skyCv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, p.sky[0]); gr.addColorStop(0.5, p.sky[1]); gr.addColorStop(1, p.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true; }
  const C1 = new T.Color(), C2 = new T.Color();
  function render(S, p, zoneId, stations) {
    frame++; const sub = !!S.sub, n = p.night; { const d = S.dist, tg = S.mode === 'intro' || S.shop || S.mode === 'ready' ? 0 : 0.0021 * Math.sin(d * 0.0095) * (0.55 + 0.45 * Math.sin(d * 0.0037 + 1)) * (sub ? 0.6 : 1); U.bend.value += (tg - U.bend.value) * 0.05; }      /* el camino dobla de a ratos: la curva se ve hacia el horizonte */
    /* ambiente: cielo, niebla y luces según la zona */
    sky(p); C1.setRGB(p.fog[0] / 255, p.fog[1] / 255, p.fog[2] / 255); scene.fog.color.copy(C1); scene.fog.near = sub ? 14 : 18; scene.fog.far = sub ? 80 : 88;
    const wm = p.warm || 0; hemi.intensity = sub ? 1.0 : 0.94 - wm * 0.08 - n * 0.2; hemi.color.setHex(0xffffff).lerp(C2.setHex(0xfff0dc), wm).lerp(C2.setHex(0xa8b4ff), n); sun.intensity = sub ? 0.3 : 0.5 - n * 0.3; sun.color.setHex(0xffffff).lerp(C2.setHex(0xffd0a0), wm).lerp(C2.setHex(0x8090ff), n);
    P.road.material.color.setRGB(p.road[0] / 70, p.road[1] / 70, p.road[2] / 80).multiplyScalar(sub ? 0.8 : 1); P.ground.material.color.setRGB(p.walk[0] / 255, p.walk[1] / 255, p.walk[2] / 255);
    P.roadT.offset.y = P.railT.offset.y = (S.dist % 4) / 4; { const mp = sub ? P.railT : P.roadT; if (P.road.material.map !== mp) { P.road.material.map = mp; P.road.material.needsUpdate = true; } } P.walkT.forEach(t => { t.offset.y = (S.dist % 1.1) / 1.1; });
    P.win.color.setHex(0x39445e).lerp(C2.setHex(0xffd27a), Math.min(1, n * 1.4)); if (P.glass) P.glass.color.setHex(0x39445e).lerp(C2.setHex(0xffd27a), Math.min(1, n * 1.4)); P.leaf.color.setHex(0x5c9654).lerp(C2.setHex(0x23463c), n); P.halo.opacity = Math.max(0, n - 0.2) * 0.9;
    P.sun.visible = !sub && n < 0.6; P.sun.material.opacity = 0.8 - n * 1.2; P.obel.visible = !sub && (zoneId === 'corrientes' || (zoneId === 'subte' && S.dist % 420 < 150)); P.obel.children[0].material.color.setHex(0xf2ece0).lerp(C1, 0.35); P.obelHaze.color.copy(C1);
    P.tun.visible = sub; if (sub) { P.tunL.forEach((l, i) => { l.position.z = -(i * 6 - (S.dist % 6)) + 6; }); }
    /* objetos del juego */
    sync(S.obs, 'obs', S); sync(S.items, 'item', S); sync(S.scen, 'scen', S);
    live.forEach((m, o) => { if (m.userData.f !== frame) { m.visible = false; (pools[m.userData.key] || (pools[m.userData.key] = [])).push(m); live.delete(o); } });
    /* repartidor */
    const pl = P.pl, crash = S.mode === 'crash' ? 1 - Math.max(0, S.crashT) / 0.9 : 0, wob = S.stumble > 2.3 ? Math.sin(S.t * 34) * 0.3 * (S.stumble - 2.3) / 0.7 : 0; pl.position.set(S.px, S.y + (S.dip || 0) * (S.dip > 0 ? 2.0 : 1.5) + Math.min(1, Math.max(0, (Math.abs(S.px) - 1.5) / 0.3)) * (sub ? 0.3 : 0.07), 0); P.body.rotation.z = -S.lean * 0.34 - crash * 1.3 + wob; P.body.rotation.y = -S.lean * 0.18; P.body.rotation.x = S.onG ? (S.gnd > 0.05 && S.gnd < 1.7 ? 0.5 : 0) : -Math.max(-0.25, Math.min(0.25, S.vy * 0.03));
    if (P.kr) krAnim(S);
    if (P.rider) { P.rider.scale.y = S.slide > 0 ? 0.55 : 1; P.rider.position.z = P.riderZ + (S.slide > 0 ? -0.12 : 0); } if (P.up) P.up.rotation.x += ((S.slide > 0 ? -0.95 : S.y > 0 ? 0.12 : 0) - P.up.rotation.x) * 0.3; P.wh.forEach(w => { w.rotation.x -= S.sp * 0.08; }); if (P.bar) P.bar.rotation.y = -S.lean * 0.35;
    pl.visible = !(S.inv > 0 && !S.tut && !S.tr && Math.floor(S.t * 14) % 2); P.shadow.position.set(S.px, (S.gnd || 0) + 0.03, 0); const sh = 1 - Math.min(0.6, (S.y - (S.gnd || 0)) * 0.5); P.shadow.scale.set(0.6 * sh, 1.0 * sh, 1);
    P.aura.visible = !!S.pow.escudo; P.turbo.visible = S.pow.turbo > 0; P.beam.position.x = S.px; P.beam.material.opacity = sub ? 0.5 : Math.max(0, n - 0.3) * 0.8;
    P.fx.forEach((f, i) => { const s = S.fx[i]; f.visible = !!s; if (s) { f.position.set(s.x, s.y, 0.5 + (0.6 - s.t) * 1.2); f.material.color.set(s.c.indexOf('rgba') === 0 ? '#ffffff' : s.c); f.material.opacity = Math.min(1, s.t * 2.5) * (s.c.indexOf('rgba') === 0 ? 0.4 : 1); const k = s.r / 4; f.scale.set(k, k, k); } });
    /* cámara baja detrás del repartidor; se abre un poco con la velocidad */
    const k = Math.min(1, Math.max(0, (S.sp - 9.5) / 12)), shx = S.shake > 0 ? (Math.random() - 0.5) * S.shake * 0.25 : 0, shy = S.shake > 0 ? (Math.random() - 0.5) * S.shake * 0.25 : 0;
    if (S.mode === 'intro') {      /* sale del local ya arriba de la moto, dobla hacia la calle y la cámara gira hasta quedar atrás */
      const t = S.intro, e = x => x * x * (3 - 2 * x), u = e(Math.min(1, Math.max(0, (t - 0.25) / 1.55))), k2 = e(Math.min(1, Math.max(0, (t - 1.7) / 1.5))), q = 1 - u;
      const A = [-3.0, 1.4], B = [-0.2, 1.4], x = q * q * A[0] + 2 * q * u * B[0], z = q * q * A[1] + 2 * q * u * B[1], dx = 2 * q * (B[0] - A[0]) + 2 * u * (0 - B[0]), dz = 2 * q * (B[1] - A[1]) + 2 * u * (0 - B[1]);
      pl.position.set(x, x < -1.6 ? 0.07 : 0, z); pl.rotation.y = u >= 1 ? 0 : Math.atan2(-dx, -dz); P.body.rotation.set(t > 1.8 ? -Math.sin(k2 * Math.PI) * 0.26 : 0, 0, u < 1 ? -Math.sin(u * Math.PI) * 0.22 : 0); P.body.position.y = Math.abs(Math.sin(t * 40)) * 0.008;
      P.shadow.position.set(x, 0.02, z);
      const ax = 2.4 + (3.2 - 2.4) * u + (0 - 3.2) * k2, ay = 1.0 + (1.6 - 1.0) * u + (2.75 - 1.6) * k2, az = -2.4 + (1.0 + 2.4) * u + (3.75 - 1.0) * k2;
      cam.position.set(ax, ay, az); cam.lookAt(x * (1 - k2) - 0.3 * (1 - u), 0.85 - 0.3 * k2, z * (1 - k2) - 7 * k2); return present(); }
    if (P.wantBeam && !S.items.some(i => i.want && !i.got)) P.wantBeam.visible = false;
    if (!P.boom) { P.boom = M(new T.RingGeometry(0.8, 1, 40), curved(new T.MeshBasicMaterial({ color: 0x5dff9b, transparent: true, depthWrite: false, side: T.DoubleSide })), 0, 0.06, 0, scene); P.boom.rotation.x = -Math.PI / 2; P.boomB = M(new T.CylinderGeometry(0.7, 0.7, 7, 20, 1, true), curved(new T.MeshBasicMaterial({ color: 0x5dff9b, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })), 0, 3.5, 0, scene);
      P.carry = M(plane(0.5, 0.5), glow(0xffffff), 0, 1.75, 0.1, pl); P.carryR = M(new T.RingGeometry(0.3, 0.35, 24), glow(0x5dff9b, { transparent: true }), 0, 1.75, 0.09, pl); }
    { const b = S.boom; P.boom.visible = P.boomB.visible = !!b; if (b) { const sc = 0.5 + b.t * 5; P.boom.scale.set(sc, sc, 1); P.boom.material.opacity = 1 - b.t; P.boom.position.x = P.boomB.position.x = b.x; P.boomB.material.opacity = 0.28 * (1 - b.t); P.boomB.scale.set(1 + b.t, 1, 1 + b.t); }
      const cr = S.order && S.order.got; P.carry.visible = P.carryR.visible = !!cr; if (cr) { const id = S.order.part.ic || S.order.part.id; if (P.carryId !== id) { P.carryId = id; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tx = new T.CanvasTexture(cv), im = new Image(); im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, 128, 128); tx.needsUpdate = true; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(GS.ICONS[id] || ''); P.carry.material = curved(new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.08 })); } /* recién agarrado: aparece con un zoom sobre la cabeza, se queda un instante y se mete en la mochila */
        const ag = S.t - (S.order.gotT || 0), e = x => x * x * (3 - 2 * x), zin = e(Math.min(1, ag / 0.25)), go = e(Math.min(1, Math.max(0, (ag - 0.7) / 0.45))), sc = (0.3 + zin * 0.9 + Math.sin(Math.min(1, ag / 0.4) * Math.PI) * 0.35) * (1 - go * 0.85);
        P.carry.visible = ag < 1.15; P.carryR.visible = ag < 0.7; P.carry.scale.set(sc, sc, sc); P.carryR.scale.set(sc, sc, sc); P.carry.position.set(0, 1.9 + (0.98 - 1.9) * go, 0.1 + 0.26 * go); P.carryR.position.copy(P.carry.position); P.carryR.position.z -= 0.01;
        const bump = ag > 1.05 && ag < 1.35 ? Math.sin((ag - 1.05) / 0.3 * Math.PI) * 0.08 : 0; P.body.scale.set(0.72 + bump, 0.72 + bump, 0.72 + bump); } }
    if (P.reno) { P.gal = (P.gal || 0) + (S.mode === 'run' || S.mode === 'intro' ? Math.max(0.25, S.sp / 12) : 0.12) * 0.42; const g = P.gal, amp = S.mode === 'run' ? 0.85 : 0.3; P.patas.forEach((l, i) => { l.rotation.x = Math.sin(g + (i < 2 ? 0 : Math.PI * 0.85) + (i % 2) * 0.5) * amp; }); P.reno.position.y = P.renoY + Math.abs(Math.sin(g)) * 0.06 * amp; P.reno.rotation.x = Math.sin(g * 2) * 0.06 * amp; if (P.reno.userData.frames) { kframe(P.reno.userData.frames, S.mode === 'run' || S.mode === 'intro' ? 1 + Math.floor(g / (Math.PI * 2) * 4) % 4 : 0); P.reno.rotation.x = 0; } }      /* el reno galopa más rápido cuanto más rápido vas */
    if (P.flop && P.flop.length) { const run = S.mode === 'run' ? Math.min(1, S.sp / 14) : 0.25, air = S.y > (S.gnd || 0) + 0.05 ? -0.35 : 0; P.flop.forEach((x, i) => { const r0 = x.userData.r0, k = (i + 1) * 0.5; x.rotation.x = r0.x + (Math.sin(S.t * 9 - i * 0.9) * 0.16 * run + run * 0.22 + air) * k; x.rotation.z = r0.z + (Math.sin(S.t * 5.3 - i * 0.7) * 0.1 * run - S.lean * 0.45) * k; }); }      /* la punta del gorro flamea con la velocidad, se va para atrás al acelerar, acompaña las curvas y se levanta en los saltos */
    pl.rotation.y = S.shop ? S.t * 0.9 + 2.6 : 0; if (S.shop) { cam.position.set(0, 1.25, 4.3); cam.lookAt(0, -1.05, 0); return present(); }
    P.camY = (P.camY || 0) + ((S.y > 1 ? S.y : S.y * 0.3) + (S.dip || 0) * (S.dip > 0 ? 1.1 : 1.6) - (P.camY || 0)) * 0.2; cam.position.set(S.px * 0.62 + shx, 2.75 + P.camY * 0.8 + shy, 3.75 + k * 0.5); cam.lookAt(S.px * 0.45, 0.55 + P.camY * 0.75, -7);
    present();
  }
  const SKM = {}, WORN = {};
  /* ---------- repartidor nuevo: personaje por piezas (cabeza, torso, piernas) ya posado para cada moto, sobre motos de la librería libre ---------- */
  const KR = { head: null, tor: null, pie: null, idx: 0, tint: null, ids: {}, duck: 0, air: 0 };
  function krBuild(body) {
    P.wh = []; P.bar = null; P.rep = null; P.up = null; P.moto0 = null; P.kr = KR; body.scale.set(0.82, 0.82, 0.82); KR.moto = new T.Group(); body.add(KR.moto);
    /* rider gira sobre el asiento; "arriba" (torso, cabeza y mochila) se mueve aparte de las piernas para el salto */
    const rider = new T.Group(), inner = new T.Group(), up = new T.Group(); rider.add(inner); inner.add(up); body.add(rider); P.rider = null; KR.rider = rider; KR.inner = inner; KR.up = up;
    const bag = new T.Group(); up.add(bag); KR.bag = bag; const mo = sub('krider', 'kr_mochila');
    if (mo) { bag.add(mo); const B = GS.KRIDER.motos._mochila;
      if (GS.LOGO && B) {      /* el logo va estampado en el bolsillo trasero: una sola etiqueta (fondo oscuro de puntas redondas + logo) apoyada sobre la tela, con su misma inclinación */
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 176; const tx = new T.CanvasTexture(cv), g2 = cv.getContext('2d'), img = new Image(); tx.anisotropy = 4;
        const paint = () => { g2.clearRect(0, 0, 512, 176); g2.fillStyle = '#17171c'; const r = 34; g2.beginPath(); g2.moveTo(r, 0); g2.arcTo(512, 0, 512, 176, r); g2.arcTo(512, 176, 0, 176, r); g2.arcTo(0, 176, 0, 0, r); g2.arcTo(0, 0, 512, 0, r); g2.fill(); g2.strokeStyle = 'rgba(255,255,255,.28)'; g2.lineWidth = 4; g2.setLineDash([10, 8]); g2.strokeRect(14, 14, 484, 148); if (img.complete && img.naturalWidth) g2.drawImage(img, 36, 34, 440, 110); tx.needsUpdate = true; };
        img.onload = paint; img.src = GS.LOGO; paint(); const w = B.w * 0.9, h = w * 176 / 512, n = new T.Vector3(B.n[0], B.n[1], B.n[2]).normalize();
        const lg = M(plane(w, h), curved(new T.MeshLambertMaterial({ map: tx, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })), B.c[0] + n.x * 0.004, (B.y[0] + B.y[1]) / 2 + n.y * 0.004, B.c[2] + n.z * 0.004, bag); lg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); P.logo = lg; } }
    krMoto('k_scooter'); krWear({});
  }
  function krPose() {      /* acomoda todo a la moto elegida y a si va agachado: cuadro de cada pieza, cabeza, mochila */
    const O = GS.KRIDER.orden, d = GS.KRIDER.motos[O[KR.idx]], dk = KR.duck > 0.5, sy = d.seat[0], sz = d.seat[1]; KR.rider.position.set(0, sy, sz); KR.inner.position.set(0, -sy, -sz);
    if (KR.tor) kframe(KR.tor.userData.frames, KR.idx + (dk ? O.length : 0)); if (KR.pie) kframe(KR.pie.userData.frames, KR.idx);
    if (KR.head) { KR.head.matrixAutoUpdate = false; KR.head.matrix.fromArray(dk ? d.cab2 : d.cab).transpose(); }
    const pc = dk ? d.pecho2 : d.pecho; KR.bag.position.set(pc[0], pc[1], pc[2]); KR.bag.rotation.x = -(dk ? d.lean2 : d.lean) * Math.PI / 180;
  }
  function krAnim(S) {      /* agacharse: pose propia (pecho al tanque, codos afuera). Salto: se para en los apoyos, el cuerpo sube y se echa atrás, las piernas se estiran */
    const dk = S.slide > 0 ? 1 : 0, air = S.y > (S.gnd || 0) + 0.06 && !dk ? 1 : 0; if (dk !== (KR.duck > 0.5 ? 1 : 0)) { KR.duck = dk; krPose(); }
    KR.air += (air - KR.air) * 0.25; const a = KR.air, d = GS.KRIDER.motos[GS.KRIDER.orden[KR.idx]], up = KR.up, sy = d.seat[0], sz = d.seat[1];
    up.position.set(0, a * 0.17, a * 0.05); up.rotation.x = 0; if (a > 0.01) { /* gira un poco hacia atrás alrededor del asiento */ const r = a * 0.16; up.rotation.x = r; up.position.y += sy - (sy * Math.cos(r) - sz * Math.sin(r)); up.position.z += sz - (sy * Math.sin(r) + sz * Math.cos(r)); }
    if (KR.pie) { const k = 1 + a * 0.2, fy = d.pie || 0.3; KR.pie.scale.y = k; KR.pie.position.y = fy * (1 - k); }
  }
  function krMoto(id) {
    const O = GS.KRIDER.orden, idx = Math.max(0, O.indexOf(id)); id = O[idx]; if (KR.motoId === id) return; KR.motoId = id; KR.idx = idx; while (KR.moto.children.length) KR.moto.remove(KR.moto.children[0]); P.wh = []; P.reno = null; P.patas = []; KR.pint = null;
    const a = sub('krider', id), b = sub('krider', id + '_pint'); if (a) KR.moto.add(a); if (b) { KR.moto.add(b); b.traverse(x => { if (x.isMesh) { x.material = curved(new T.MeshLambertMaterial({ vertexColors: true })); KR.pint = x.material; } }); }
    (GS.KRIDER.motos[id].ru || []).forEach((q, i) => { const w = sub('krider', id + (i ? '_rt' : '_rd')); if (w) { w.position.set(0, q[0], q[1]); KR.moto.add(w); P.wh.push(w); } });      /* ruedas redondas, sueltas: giran con la velocidad */
    if (id === 'moto_trineo') { const st = kb('reno'); if (st) { st.position.set(0, 0, -1.75); KR.moto.add(st); P.reno = st; P.renoY = 0; } }
    krTint(KR.tint); krPose();
  }
  function krTint(hex) { KR.tint = hex || null; if (KR.pint) KR.pint.color.set(hexN(hex || GS.KRIDER.motos[KR.motoId].col || '#ffffff')); }
  function krWear(w) {      /* cabeza (c0 = casco GameShop, cab_*), torso (a0 = buzo rojo, tor_*) y piernas (p0, pie_*) */
    const want = { head: w.casco && w.casco.indexOf('cab_') === 0 ? w.casco.slice(4) : 'GS', tor: w.arriba && w.arriba.indexOf('tor_') === 0 ? w.arriba.slice(4) : 'Rojo', pie: w.pant && w.pant.indexOf('pie_') === 0 ? w.pant.slice(4) : 'Casual_2' };
    ['tor', 'pie'].forEach(k => { if (KR.ids[k] === want[k]) return; if (KR[k]) KR[k].parent.remove(KR[k]); const r = sub('krider', 'kr_' + k + '_' + want[k]); KR[k] = r; KR.ids[k] = want[k]; if (r) { r.userData.frames = r.children.slice(); (k === 'tor' ? KR.up : KR.inner).add(r); } });
    if (KR.ids.head !== want.head) { if (KR.head) KR.up.remove(KR.head); KR.head = sub('krider', 'kr_cab_' + want.head); KR.ids.head = want.head; if (KR.head) KR.up.add(KR.head); }
    P.flop = []; krPose();
  }
  function setMoto(id) {      /* cambia el modelo de moto: el scooter clásico o uno de los de motos.glb (todos comparten asiento y manubrio, así el repartidor no se mueve) */
    if (P.kr) return krMoto(id);
    if (!P.moto0 || P.motoId === id) return; const ok = id !== 'm0' && GS.MODELS && GS.MODELS.motos; if (!P.motos && ok) { P.motos = model('motos'); if (P.motos) P.motos.updateMatrixWorld(true); }
    const node = ok && P.motos ? P.motos.userData.by[id] : null; if (P.motoX) { P.body.remove(P.motoX); P.motoX = null; } P.moto0.visible = !node; P.motoId = id;
    if (node) { node.position.set(0, 0, 0); P.body.add(node); P.motoX = node; const by = P.motos.userData.by; P.wh = [by[id + '_rueda_del'], by[id + '_rueda_tra']].filter(Boolean); P.bar = null; P.reno = by[id + '_reno'] || null; P.patas = [0, 1, 2, 3].map(i => by[id + '_pata_' + i]).filter(Boolean); if (P.reno) { const st = kb('reno'); if (st) { P.reno.visible = false; P.patas.forEach(x => { x.visible = false; }); st.position.set(0, 0, -1.5); P.reno.parent.add(st); P.reno = st; P.patas = []; } P.renoY = P.reno.position.y; } } else { P.wh = P.wh0; P.bar = P.bar0; P.reno = null; P.patas = []; }
  }
  function wear(w) {      /* cambia el casco, la parte de arriba o el pantalón por una pieza del vestuario (null = la original) */
    if (P.kr) return krWear(w);
    if (!P.rep) return; const by = P.rep.userData.by, ORIG = { casco: ['rep_cabeza'], arriba: ['rep_torso', 'rep_brazos'], pant: ['rep_piernas'] }, ok = GS.MODELS && GS.MODELS.vestuario;
    Object.keys(ORIG).forEach(sl => { const id = ok ? w[sl] : null; if (WORN[sl] && WORN[sl].name === id) return; if (WORN[sl]) { WORN[sl].parent.remove(WORN[sl]); WORN[sl] = null; }
      let pc = null; if (id) { pc = model('vestuario').userData.by[id] || null; if (pc) { (sl === 'pant' ? P.rep : (by.rep_arriba || P.rep)).add(pc); WORN[sl] = pc; } }
      if (sl === 'casco') { P.flop = []; if (pc) pc.traverse(x => { if (/^nav_[abc]$/.test(x.name)) { x.userData.r0 = x.userData.r0 || x.rotation.clone(); P.flop.push(x); } }); }
      ORIG[sl].forEach(n => { if (by[n]) by[n].visible = !pc; }); });
  }
  function setSkin(list) {      /* pinta moto, casco y traje según lo elegido en el vestidor; sin nada elegido quedan los colores de Blender */
    if (P.kr) return;
    if (!P.body) return; P.body.traverse(x => { if (!x.isMesh) return; if (!x.userData.m0) x.userData.m0 = x.material; const nm = x.userData.m0.name; let col = null;
      list.forEach(sk => { if (!sk.c[nm]) return; if (sk.scope) { let a = x, ok = false; while (a) { if (sk.scope.indexOf(a.name) >= 0) ok = true; a = a.parent; } if (!ok) return; } col = sk.c[nm]; });
      x.material = col ? (SKM[col] || (SKM[col] = mat(hexN(col)))) : x.userData.m0; });
  }
  function init(canvas) { if (!ready) { build(canvas); ['kautos', 'kgente', 'kbichos', 'kedif'].forEach(n => { if (GS.MODELS && GS.MODELS[n] && !(n in TPL)) TPL[n] = loadGLB(n); }); } return true; }      /* los modelos que más aparecen se leen al abrir, no en medio de la partida */
  return { ok: true, init, resize, render, setSkin, setMoto, wear, setTint: h => { if (P.kr) krTint(h); }, kr: () => !!P.kr, setBloom: v => { useBloom = v; }, info: () => rd ? rd.info.render : null, stats: () => { const c = {}; scene.children.forEach(ch => { if (!ch.visible) return; let n = 0, t = 0; ch.traverseVisible(x => { if (x.isMesh) { n++; t += (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3; } }); const k = (ch.userData.key || 'fijo').replace(/[0-9_]+$/, ''); c[k] = c[k] || [0, 0, 0]; c[k][0]++; c[k][1] += n; c[k][2] += Math.round(t); }); return c; } };
})();
