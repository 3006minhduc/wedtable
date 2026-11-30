// 3D sculpted-paper renderer for the "Hoa rum dập nổi" invite.
// Builds real 3D geometry (rolled calla spathes, folded leaves, tube stems, buds, berries, rails),
// squashes depth like a bas-relief, lights it from the top left with soft shadows and renders the
// page in one colour of paper. Everything is modelled in code.
/* global THREE */
;(function () {
  "use strict"
  const PAGE_W = 390
  let PAGE_H = 844
  const DEPTH = 0.42 // bas-relief squash of the z axis

  function makeScene(opt = {}) {
    const W = opt.w || PAGE_W, H = opt.h || 844, dpr = opt.dpr || 2
    PAGE_H = H
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: !!opt.transparent })
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H)
    if (opt.transparent) renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.VSMShadowMap
    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.toneMapping = THREE.NoToneMapping
    const scene = new THREE.Scene()
    const cam = new THREE.OrthographicCamera(0, W, H, 0, -2000, 2000)
    cam.position.set(0, 0, 1000)
    const paperColor = new THREE.Color(opt.paper || "#ECE9E4")
    const mat = new THREE.MeshStandardMaterial({ color: opt.relief || "#F2EFEA", roughness: 0.62, metalness: 0 })
    const paperMat = new THREE.MeshStandardMaterial({ color: paperColor, roughness: 0.95, metalness: 0, normalMap: grainTexture(), normalScale: new THREE.Vector2(0.12, 0.12) })
    paperMat.normalMap.wrapS = paperMat.normalMap.wrapT = THREE.RepeatWrapping
    paperMat.normalMap.repeat.set(W / 128, H / 128)
    if (!opt.transparent) {
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, H * 1.2), paperMat)
      paper.position.set(W / 2, H / 2, 0)
      paper.receiveShadow = true
      scene.add(paper)
    } else {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.2, H * 1.2), new THREE.ShadowMaterial({ opacity: 0.22 }))
      sh.position.set(W / 2, H / 2, 0); sh.receiveShadow = true; scene.add(sh)
    }
    const hemi = new THREE.HemisphereLight(0xffffff, 0x958b7f, opt.ambient ?? 0.64)
    hemi.position.set(-0.35, 0.8, 0.45)
    scene.add(hemi)
    const sun = new THREE.DirectionalLight(0xffffff, opt.sun ?? 0.48)
    sun.position.set(W / 2 - 380, H / 2 + 480, 470)
    sun.target.position.set(W / 2, H / 2, 0)
    sun.castShadow = true
    sun.shadow.mapSize.set(4096, 4096)
    sun.shadow.radius = opt.shadowRadius ?? 26
    sun.shadow.blurSamples = 24
    sun.shadow.bias = -0.0004
    const sc = sun.shadow.camera
    sc.left = -W; sc.right = W; sc.top = H; sc.bottom = -H; sc.near = 1; sc.far = 3000
    scene.add(sun, sun.target)
    const fill = new THREE.DirectionalLight(0xffffff, opt.fill ?? 0.1)
    fill.position.set(W / 2 + 300, H / 2 - 200, 400)
    scene.add(fill)
    const root = new THREE.Group()
    scene.add(root)
    return {
      W, H, renderer, scene, cam, mat, root,
      add(mesh) { mesh.castShadow = true; mesh.receiveShadow = true; if (!mesh.material || mesh.material === THREE.Mesh.prototype.material) mesh.material = mat; root.add(mesh); return mesh },
      render() { renderer.render(scene, cam); return renderer.domElement },
      /** colour render darkened by ambient occlusion computed from a depth pass; returns a canvas */
      finish(o = {}) {
        const cw = renderer.domElement.width, ch = renderer.domElement.height
        renderer.render(scene, cam)
        const out = document.createElement("canvas"); out.width = cw; out.height = ch
        const ctx = out.getContext("2d"); ctx.drawImage(renderer.domElement, 0, 0)
        if (o.ao === 0) return out
        const n0 = cam.near, f0 = cam.far
        cam.near = 1000 - (o.top ?? 90); cam.far = 1003; cam.updateProjectionMatrix()
        const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.side = THREE.DoubleSide; dm.blending = THREE.NoBlending
        const keepBg = scene.background; scene.overrideMaterial = dm
        const keepShadow = renderer.shadowMap.enabled
        const rt = new THREE.WebGLRenderTarget(cw, ch)
        renderer.setRenderTarget(rt); renderer.render(scene, cam)
        const d = new Uint8Array(cw * ch * 4); renderer.readRenderTargetPixels(rt, 0, 0, cw, ch, d)
        renderer.setRenderTarget(null)
        scene.overrideMaterial = null; cam.near = n0; cam.far = f0; cam.updateProjectionMatrix()
        const Hh = new Float32Array(cw * ch)
        for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const i = yy * cw + xx, j = ((ch - 1 - yy) * cw + xx) * 4; const z = (d[j] / 255) / 16777216 + (d[j + 1] / 255) / 65536 + (d[j + 2] / 255) / 256 + d[j + 3] / 255; Hh[i] = (1 - z * 255 / 256) * 255 } // nearer = higher
        const k = o.strength ?? 1
        const b1 = boxBlur(Hh, cw, ch, Math.round(6 * dpr)), b2 = boxBlur(Hh, cw, ch, Math.round(22 * dpr))
        const img = ctx.getImageData(0, 0, cw, ch), p = img.data
        for (let i = 0; i < Hh.length; i++) {
          const ao = Math.min(1, Math.max(0, (b1[i] - Hh[i]) * 0.035 * k) + Math.max(0, (b2[i] - Hh[i]) * 0.005 * k))
          const f = 1 - 0.42 * ao
          p[i * 4] *= f; p[i * 4 + 1] *= f; p[i * 4 + 2] *= f * 0.995
        }
        ctx.putImageData(img, 0, 0)
        return out
      },
    }
  }

  /** 3-pass box blur (approximate gaussian), radius in px */
  function boxBlur(a, w, h, r) {
    let s = Float32Array.from(a), t = new Float32Array(a.length)
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = -r; x <= r; x++) acc += s[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = acc / (2 * r + 1); acc += s[o + Math.min(w - 1, x + r + 1)] - s[o + Math.max(0, x - r)] } }
      for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { s[y * w + x] = acc / (2 * r + 1); acc += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x] } }
    }
    return s
  }
  function grainTexture() {
    const s = 256, c = document.createElement("canvas"); c.width = c.height = s
    const x = c.getContext("2d"), img = x.createImageData(s, s)
    const h = new Float32Array(s * s)
    for (let i = 0; i < h.length; i++) h[i] = Math.random()
    // soften twice
    for (let p = 0; p < 2; p++) for (let i = 0; i < h.length; i++) { const a = i % s, b = (i / s) | 0; h[i] = (h[i] * 2 + h[((b + 1) % s) * s + a] + h[b * s + ((a + 1) % s)]) / 4 }
    for (let y = 0; y < s; y++) for (let xx = 0; xx < s; xx++) {
      const i = y * s + xx, dx = h[y * s + ((xx + 1) % s)] - h[i], dy = h[((y + 1) % s) * s + xx] - h[i]
      img.data[i * 4] = 128 + dx * 255; img.data[i * 4 + 1] = 128 + dy * 255; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = 255
    }
    x.putImageData(img, 0, 0)
    return new THREE.CanvasTexture(c)
  }

  // -------------------------------------------------------------- helpers
  /** page coords (css px, y down) -> world (y up) */
  const P = (x, y) => new THREE.Vector3(x, PAGE_H - y, 0)
  function squash(geo, z0 = 0) {
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, z0 + p.getZ(i) * DEPTH)
    geo.computeVertexNormals()
    return geo
  }
  function paramGeo(fn, nu, nv) {
    const pos = [], idx = []
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const v = fn(i / nu, j / nv); pos.push(v.x, v.y, v.z) }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, b = a + nv + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

  // -------------------------------------------------------------- calla
  /**
   * A calla spathe: a sheet rolled into a trumpet. Local frame: base at origin, axis +y, length L.
   * The sheet is closed (overlapping) at the base and opens towards +z (the viewer) at the top;
   * the outer rim flares back, and the tip at the right side points up and flicks back.
   */
  function callaGeo(L = 100, o = {}) { return paramGeo((s, t0) => callaPt(L, o, s, t0), 70, 90) }
  function callaPt(L, o, s, t0) {
    const open = o.open ?? 0.9, wid = o.wid ?? 1.12
    {
      const t = t0 * 2 - 1 // -1..1 across the sheet
      // top edge: higher on the right (tip), lower on the left lobe
      const top = o.spoon !== false ? 0.74 + 0.26 * Math.exp(-Math.pow((t - (o.tipT ?? 0.45)) / 0.32, 2)) : 0.82 + 0.18 * smooth(-0.2, 0.75, t) - 0.08 * smooth(0.75, 1, t)
      const u = s * top
      // flat half-width at this height
      const W = L * wid * (0.05 + (o.belly ?? 0.3) * Math.pow(Math.sin(Math.min(1, u / 0.9) * Math.PI * 0.62), 1.5))
      // half-angle the sheet wraps through: closed tube at the base, open cup at the top
      const Phi = Math.PI * (1.25 - (o.cup ?? 0.62) * open * smooth(0.12, 0.85, u))
      const phi = t * Phi
      const r = W / Phi * Math.PI * 0.5
      // flare: the rim curls back outwards near the top
      const flare = smooth(0.6, 1, u) * Math.pow(Math.abs(t), 1.4) * L * (o.flare ?? 0.3) * open
      // the rim rolls back on itself a little (a thick, curled lip) and faint veins run up the sheet
      const curl = Math.pow(smooth(0.86, 1, s), 2) * smooth(0.25, 0.8, Math.abs(t) + 0.3)
      const vein = Math.sin(t * Phi * 7) * 0.004 * L * smooth(0.2, 0.7, u)
      let x = (r + flare + curl * L * 0.05 + vein) * Math.sin(phi)
      let z = -(r + flare * 0.3 + curl * L * 0.05 + vein) * Math.cos(phi) - curl * L * 0.06
      let y = u * L
      // the tip flicks back at the right side
      const tip = smooth(0.4, 1, t) * smooth(0.85, 1, u)
      z -= tip * L * 0.12
      y += tip * L * 0.03
      // lean the whole mouth slightly to the left (the open lobe)
      x -= smooth(0.5, 1, u) * L * 0.08
      return new THREE.Vector3(x, y, z)
    }
  }
  function spadixGeo(L, o = {}) {
    // tapered club covered in tiny grains
    const R = L * (o.spR ?? 0.05), H = L * (o.spL ?? 0.36), prof = []
    for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push(new THREE.Vector2(Math.max(0.001, R * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) * 2, 8)))), -H / 2 + t * H)) }
    const g = new THREE.LatheGeometry(prof, 40)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x)
      const cu = ((a / (Math.PI * 2)) * 13 + 13) % 1, row = Math.floor(y / (R * 0.42)), cv = (y / (R * 0.42)) - row, cu2 = (cu * 13 + (row % 2) * 0.5) % 1, d = Math.hypot(cu2 - 0.5, cv - 0.5), n = 1 + 0.16 * Math.pow(Math.max(0, 1 - d * 2.1), 1.5)
      p.setX(i, x * n); p.setZ(i, z * n)
    }
    g.computeVertexNormals()
    return g
  }
  /**
   * place a calla on the page: (x,y) = base of the flower in page px, h = flower height px,
   * rot = degrees (0 = upright, positive = clockwise), tilt = how much the mouth faces the viewer
   */
  function calla(S, x, y, h, rot = 0, o = {}) {
    const g = new THREE.Group()
    const L = h
    const sp = new THREE.Mesh(callaGeo(L, o), S.mat)
    sp.material.side = THREE.DoubleSide
    g.add(sp)
    const sd = new THREE.Mesh(spadixGeo(L, o), S.mat)
    const a0 = callaPt(L, o, 0.42, 0.5), a1 = callaPt(L, o, 0.8, 0.5)
    sd.position.set((a0.x + a1.x) / 2, (a0.y + a1.y) / 2, (a0.z + a1.z) / 2 + L * 0.15)
    sd.rotation.z = -Math.atan2(a1.x - a0.x, a1.y - a0.y)
    sd.rotation.x = Math.atan2(a1.z - a0.z, a1.y - a0.y)
    g.add(sd)
    if (o.lip === true) {
      const pts = []
      for (let i = 0; i <= 40; i++) pts.push(callaPt(L, o, 0.995, 0.02 + (0.96 * i) / 40))
      const lip = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, L * (o.lipR ?? 0.018), 8), S.mat)
      g.add(lip)
    }
    // tube into a stem
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(L * 0.045, L * 0.03, L * 0.22, 14, 1, true), S.mat)
    tube.position.set(0, -L * 0.08, -L * 0.03)
    g.rotation.x = o.tilt ?? 0.42 // tip the mouth towards the viewer
    g.rotation.y = o.turn ?? 0.35
    const outer = new THREE.Group()
    outer.add(g)
    outer.rotation.z = (-rot * Math.PI) / 180
    if (o.flip) outer.scale.x = -1
    outer.position.copy(P(x, y))
    outer.scale.z = o.depth ?? 0.24
    outer.position.z = (o.z ?? 0) + L * 0.04
    outer.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    S.root.add(outer)
    return outer
  }

  // -------------------------------------------------------------- leaf
  /** a lanceolate leaf from base to tip, folded along the midrib, gently arched */
  function leaf(S, bx, by, tx, ty, wid, o = {}) {
    const a = P(bx, by), b = P(tx, ty), len = a.distanceTo(b)
    const bend = o.bend ?? 0.12, fold = o.fold ?? 0.35, arch = o.arch ?? 0.12, twist = o.twist ?? 0, veins = o.veins !== false && wid > 14
    const geo = paramGeo((s, t0) => {
      const t = t0 * 2 - 1
      const w = wid * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.01)), 0.55) * (1 - 0.32 * s * s) * (o.ovate ? 1.08 : 1)
      let x = t * w + bend * len * s * s
      let y = s * len
      // sculpted: a rounded rim (vertical at the edge), a soft crease towards the midrib, a groove down the middle
      const at = Math.abs(t), edge = Math.sqrt(Math.max(0, 1 - Math.pow(at, 2.4)))
      const thick = Math.min(w, 7) * 0.6 * edge
      let z = thick + (1 - at) * w * fold * 0.55 * edge + Math.sin(Math.PI * s) * len * arch + t * w * twist * s
      z -= Math.exp(-Math.pow(t * w / 1.1, 2)) * Math.min(1.4, w * 0.12) * Math.sin(Math.PI * Math.min(1, s * 1.1))
      const vein = Math.sin((s * 8 - Math.abs(t) * 1.6) * Math.PI)
      if (veins) z -= Math.pow(Math.max(0, vein), 10) * 0.45 * Math.min(1, Math.abs(t) * 3) * (1 - Math.abs(t) * 0.5)
      return new THREE.Vector3(x, y, z)
    }, 120, 48)
    const m = new THREE.Mesh(geo, S.mat)
    const gr = new THREE.Group(); gr.add(m)
    gr.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2
    if (o.flip) m.scale.x = -1
    gr.position.copy(a); gr.position.z = (o.z ?? 2)
    gr.scale.z = DEPTH
    m.castShadow = m.receiveShadow = true
    S.root.add(gr)
    return gr
  }

  // -------------------------------------------------------------- stems, buds, berries, rails
  function curve(pts) { return new THREE.CatmullRomCurve3(pts.map(([x, y, z = 3]) => { const v = P(x, y); v.z = z; return v })) }
  function stem(S, pts, r = 2, o = {}) {
    const c = curve(pts)
    const g = new THREE.TubeGeometry(c, Math.max(20, pts.length * 16), r, 10, false)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, (p.getZ(i) - (o.z ?? 3)) * DEPTH + (o.z ?? 3))
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, S.mat); m.castShadow = m.receiveShadow = true
    S.root.add(m)
    return c
  }
  function budGeo(sz) {
    const pts = []
    for (let i = 0; i <= 24; i++) { const t = i / 24; const r = sz * 0.6 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.06)), 0.7) * (1 - 0.45 * Math.pow(t, 3)) * (1 - 0.08 * Math.exp(-Math.pow((t - 0.15) / 0.06, 2))); pts.push(new THREE.Vector2(Math.max(0.01, r), t * sz * 1.45)) }
    return new THREE.LatheGeometry(pts, 24)
  }
  /** bud at (x,y) pointing at angle ang (deg, 0 = up) */
  function bud(S, x, y, ang, sz, o = {}) {
    const m = new THREE.Mesh(budGeo(sz), S.mat)
    const g = new THREE.Group(); g.add(m)
    m.rotation.x = -0.25
    g.rotation.z = (-ang * Math.PI) / 180
    g.position.copy(P(x, y)); g.position.z = o.z ?? 1.5
    g.scale.z = DEPTH
    m.castShadow = m.receiveShadow = true
    S.root.add(g)
  }
  function berry(S, x, y, r, o = {}) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), S.mat)
    m.position.copy(P(x, y)); m.position.z = (o.z ?? 4) + r * 0.3
    m.scale.z = DEPTH * 1.2
    m.castShadow = m.receiveShadow = true
    S.root.add(m)
  }
  /** sprig: a stalk (list of points) and buds on short pedicels [x0,y0,x,y,ang,sz] */
  function sprig(S, pts, buds, r = 1.1) {
    stem(S, pts, r)
    for (const [x0, y0, x, y, ang, sz] of buds) {
      stem(S, [[x0, y0], [(x0 + x) / 2, Math.min(y0, y) - 2], [x, y]], 0.6)
      bud(S, x, y, ang, sz)
    }
  }
  /** raised rail along a list of points (frame lines) */
  function rail(S, pts, r = 1.4, closed = false, sharp = false) {
    let c
    if (sharp) { c = new THREE.CurvePath(); const V = pts.map(([x, y]) => { const v = P(x, y); v.z = 1; return v }); if (closed) V.push(V[0]); for (let i = 1; i < V.length; i++) c.add(new THREE.LineCurve3(V[i - 1], V[i])) }
    else c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => { const v = P(x, y); v.z = 1; return v }), closed)
    const g = new THREE.TubeGeometry(c, sharp ? pts.length * 4 : pts.length * 30, r, 8, closed && !sharp)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(0, p.getZ(i)) * 0.8)
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, S.mat); m.castShadow = m.receiveShadow = true
    S.root.add(m)
  }

  /** a slim vine along points with small leaves alternating on both sides */
  function vine(S, pts, o = {}) {
    const c = stem(S, pts, o.r ?? 1.3)
    const n = o.leaves ?? 10, sz = o.size ?? 12
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), p = c.getPointAt(t), d = c.getTangentAt(t)
      const sd = (i + (o.seed || 0)) % 2 ? 1 : -1
      const ang = Math.atan2(d.y, d.x) + sd * 0.9
      const L = sz * (0.8 + 0.4 * ((i * 37) % 10) / 10)
      const bx = p.x, by = PAGE_H - p.y
      leaf(S, bx, by, bx + Math.cos(ang) * L, by - Math.sin(ang) * L, L * 0.5, { z: 2, fold: 0.3, veins: false })
    }
    return c
  }
  /** a fan of leaves from one point: angles in degrees (0 = up, clockwise), lengths in px */
  function fan(S, x, y, list, o = {}) {
    for (const [ang, len, wid, bend] of list) {
      const a = (ang * Math.PI) / 180
      leaf(S, x, y, x + Math.sin(a) * len, y - Math.cos(a) * len, wid ?? len * 0.32, { bend: bend ?? 0.06 * Math.sign(ang || 1), flip: ang < 0, z: o.z ?? 2 })
    }
  }
  /** ivory wax seal with a pressed sprig; (x,y) centre, d diameter */
  function seal(S, x, y, d) {
    const R = d / 2, wax = new THREE.MeshStandardMaterial({ color: "#F1ECE3", roughness: 0.42, metalness: 0 })
    // body: a puddle of wax with a wobbly edge and a raised lip around the stamp
    const geo = paramGeo((u, v) => {
      const a = v * Math.PI * 2, wob = 1 + 0.022 * Math.sin(a * 5 + 0.4) + 0.014 * Math.sin(a * 11 + 1) + 0.018 * Math.sin(a * 3 + 2)
      const r = u * R * wob
      const q = u
      let z = R * 0.2 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (q - 0.78) / 0.22), 2)))
      z += R * 0.07 * Math.exp(-Math.pow((q - 0.74) / 0.07, 2)) // lip
      if (q < 0.68) z -= R * 0.045 * smooth(0.6, 0.68, 0.68 - q + 0.6) // stamp face pressed down
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z)
    }, 60, 120)
    const m = new THREE.Mesh(geo, wax); m.castShadow = m.receiveShadow = true
    const g = new THREE.Group(); g.add(m)
    // inner ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.6, R * 0.018, 8, 80), wax); ring.position.z = R * 0.165; g.add(ring)
    // the sprig: a stem with five pairs of leaves
    const stemC = new THREE.CatmullRomCurve3([new THREE.Vector3(R * 0.04, -R * 0.44, 0), new THREE.Vector3(0, -R * 0.05, 0), new THREE.Vector3(-R * 0.02, R * 0.26, 0)])
    const sm = new THREE.Mesh(new THREE.TubeGeometry(stemC, 30, R * 0.03, 8), wax); sm.position.z = R * 0.17; g.add(sm)
    const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(R * 0.13, R * 0.06, R * 0.1, R * 0.2, 0, R * 0.27); leafShape.bezierCurveTo(-R * 0.1, R * 0.2, -R * 0.13, R * 0.06, 0, 0)
    const lg = new THREE.ExtrudeGeometry(leafShape, { depth: R * 0.03, bevelEnabled: true, bevelThickness: R * 0.03, bevelSize: R * 0.018, bevelSegments: 4 })
    for (let i = 0; i < 7; i++) {
      const pair = Math.floor(i / 2), yy = -R * 0.3 + pair * R * 0.19 + (i % 2) * R * 0.05, sd = i === 6 ? 0 : i % 2 ? 1 : -1
      const l = new THREE.Mesh(lg, wax); l.position.set(sd * R * 0.025 - pair * R * 0.01, i === 6 ? R * 0.2 : yy, R * 0.15); l.rotation.z = sd * (1.2 - pair * 0.18); l.scale.setScalar((i === 6 ? 0.62 : 0.78 - pair * 0.08))
      g.add(l)
    }
    g.position.copy(P(x, y)); g.position.z = 2
    g.scale.z = 0.7
    g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true } })
    S.root.add(g)
  }
  function group(S, at, fn) {
    const outer = new THREE.Group(), inner = new THREE.Group()
    outer.add(inner); inner.position.set(0, -PAGE_H, 0)
    const p = P(at.x, at.y); outer.position.set(p.x, p.y, 0)
    outer.rotation.z = (-(at.rot || 0) * Math.PI) / 180
    outer.scale.set((at.mirror ? -1 : 1) * (at.s || 1), at.s || 1, at.zs || 1)
    const keep = S.root; S.root = inner; fn(); S.root = keep
    S.root.add(outer)
  }
  window.Sculpt = { seal, group, fan, vine, makeScene, calla, leaf, stem, bud, berry, sprig, rail, PAGE_W }
})()
