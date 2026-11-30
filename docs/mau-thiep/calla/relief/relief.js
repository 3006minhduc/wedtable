// Relief engine for the "Hoa rum dập nổi" invite.
// Draws a height map from vector shapes, then lights it pixel by pixel (light from the top left,
// soft cast shadows to the bottom right, ambient occlusion in creases, satin sheen, paper grain)
// to get white-on-white sculpted paper. Everything is drawn in code; nothing is traced from the
// reference video.
;(function () {
  "use strict"

  // ------------------------------------------------------------------ numeric helpers
  function boxBlurH(src, dst, w, h, r) {
    const iarr = 1 / (r + r + 1)
    for (let i = 0; i < h; i++) {
      let ti = i * w, li = ti, ri = ti + r
      const fv = src[ti], lv = src[ti + w - 1]
      let val = (r + 1) * fv
      for (let j = 0; j < r; j++) val += src[ti + Math.min(j, w - 1)]
      for (let j = 0; j <= r; j++) { val += src[Math.min(ri++, ti + w - 1)] - fv; dst[ti++] = val * iarr }
      for (let j = r + 1; j < w - r; j++) { val += src[ri++] - src[li++]; dst[ti++] = val * iarr }
      for (let j = w - r; j < w; j++) { val += lv - src[li++]; dst[ti++] = val * iarr }
    }
  }
  function boxBlurV(src, dst, w, h, r) {
    const iarr = 1 / (r + r + 1)
    for (let i = 0; i < w; i++) {
      let ti = i, li = ti, ri = ti + r * w
      const fv = src[ti], lv = src[ti + w * (h - 1)]
      let val = (r + 1) * fv
      for (let j = 0; j < r; j++) val += src[ti + Math.min(j, h - 1) * w]
      for (let j = 0; j <= r; j++) { val += src[Math.min(ri, ti + w * (h - 1))] - fv; dst[ti] = val * iarr; ri += w; ti += w }
      for (let j = r + 1; j < h - r; j++) { val += src[ri] - src[li]; dst[ti] = val * iarr; li += w; ri += w; ti += w }
      for (let j = h - r; j < h; j++) { val += lv - src[li]; dst[ti] = val * iarr; li += w; ti += w }
    }
  }
  /** approximate gaussian blur (3 box passes) */
  function blur(a, w, h, sigma) {
    if (sigma <= 0.3) return Float32Array.from(a)
    const n = 3
    const wIdeal = Math.sqrt((12 * sigma * sigma) / n + 1)
    let wl = Math.floor(wIdeal); if (wl % 2 === 0) wl--
    const wu = wl + 2
    const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4))
    let s = Float32Array.from(a), t = new Float32Array(a.length)
    for (let i = 0; i < n; i++) {
      const r = ((i < m ? wl : wu) - 1) / 2
      if (r < 1) continue
      boxBlurH(s, t, w, h, r); boxBlurV(t, s, w, h, r)
    }
    return s
  }
  // exact euclidean distance transform (Felzenszwalb & Huttenlocher)
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]) }
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20
    }
    k = 0
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]] }
  }
  /** distance (px) from each inside pixel to the shape edge */
  function edt(m, w, h) {
    const INF = 1e20, g = new Float32Array(w * h)
    for (let i = 0; i < g.length; i++) g[i] = m[i] > 0.5 ? INF : 0
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y] }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]) }
    return g
  }
  function hash(x, y, s) { let n = x * 374761393 + y * 668265263 + s * 2147483647; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967295 }

  // ------------------------------------------------------------------ the relief
  class Relief {
    constructor(w, h, opt = {}) {
      this.w = w; this.h = h
      this.H = new Float32Array(w * h)
      this.k = opt.scale || 1 // geometry scale (device pixel ratio)
      this.cv = document.createElement("canvas"); this.cv.width = w; this.cv.height = h
      this.ctx = this.cv.getContext("2d", { willReadFrequently: true })
    }
    /** rasterise a drawing into a 0..1 mask. draw(ctx) must fill/stroke itself */
    mask(draw) {
      const c = this.ctx
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.w, this.h)
      c.save(); c.scale(this.k, this.k); c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineJoin = "round"
      draw(c)
      c.restore()
      const d = c.getImageData(0, 0, this.w, this.h).data
      const m = new Float32Array(this.w * this.h)
      for (let i = 0, j = 3; i < m.length; i++, j += 4) m[i] = d[j] / 255
      return m
    }
    blur(a, s) { return blur(a, this.w, this.h, s * this.k) }
    edt(m) { return edt(m, this.w, this.h) }
    smooth(s) { this.H = blur(this.H, this.w, this.h, s * this.k) }
    /**
     * Lay a shape on the relief (it covers what is under it).
     * h: base height, dome: extra height at the shape's middle, domeR: how round, soft: edge softness,
     * on: "top" = sit on what is already there (h is added to the local height), "abs" = absolute height
     */
    lay(m, { h = 6, dome = 6, domeR = 6, soft = 1.1, on = "abs", lift = 0, lin = false } = {}) {
      const H = this.H, ms = this.blur(m, soft), d = dome ? edt(m, this.w, this.h) : null, R0 = domeR * this.k
      let base = null
      if (on === "top") base = this.blur(H, 2)
      for (let i = 0; i < H.length; i++) {
        const a = ms[i]; if (a <= 0.001) continue
        let v = h; if (d) { const q = Math.min(1, (d[i] + 0.5) / R0); v += dome * (lin ? q * (2 - q) * 0.5 + q * 0.5 : Math.sqrt(1 - (1 - q) * (1 - q))) }
        if (base) v += base[i] + lift
        H[i] = H[i] * (1 - a) + v * a
      }
    }
    /** add (or with negative amount, carve) a soft detail on top of what is there */
    add(m, amount, soft = 1) {
      const H = this.H, ms = this.blur(m, soft)
      for (let i = 0; i < H.length; i++) if (ms[i] > 0.001) H[i] += amount * ms[i]
    }
    /** scale height inside a mask by a factor (used to sink a cavity) */
    sink(m, amount, soft = 2, grad = null) {
      const H = this.H, ms = this.blur(m, soft)
      for (let i = 0; i < H.length; i++) if (ms[i] > 0.001) H[i] -= amount * ms[i] * (grad ? grad[i] : 1)
    }
    /** paper grain: fine fibres + noise */
    grain(amount = 0.07, seed = 3) {
      const H = this.H, w = this.w, h = this.h
      const n = new Float32Array(w * h)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) n[y * w + x] = hash(x, y, seed) - 0.5
      const n1 = blur(n, w, h, 0.7), n2 = blur(n, w, h, 2.2)
      for (let i = 0; i < H.length; i++) H[i] += amount * (n1[i] * 2.2 + n2[i] * 5)
    }
    /** light the height map and return an ImageData */
    shade(opt = {}) {
      const { w, h, H } = this
      const paper = opt.paper || [236, 233, 228]
      const L = norm(opt.light || [-0.55, -0.75, 0.95])
      const f0 = L[2]
      const strength = opt.strength ?? 0.75
      const Hs = blur(H, w, h, 0.6 * this.k)
      // ambient occlusion: how far below its surroundings each point sits
      const big = blur(H, w, h, 9 * this.k), mid = blur(H, w, h, 3.5 * this.k)
      // cast shadow by marching towards the light
      const sh = new Float32Array(w * h)
      const l2 = norm([L[0], L[1], 0]), tanE = (L[2] / Math.hypot(L[0], L[1])) * (opt.shadowSlope ?? 0.55)
      const steps = Math.round((opt.shadowLen ?? 18) * this.k)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, hp = Hs[i]
        let best = 0
        for (let t = 2; t <= steps; t += 2) {
          const sx = Math.round(x + l2[0] * t), sy = Math.round(y + l2[1] * t)
          if (sx < 0 || sy < 0 || sx >= w || sy >= h) break
          const dh = Hs[sy * w + sx] - hp - (t / this.k) * tanE
          if (dh > best) best = dh
        }
        sh[i] = best
      }
      const shB = blur(sh, w, h, 4 * this.k)
      const out = new ImageData(w, h), o = out.data
      const spec = opt.spec ?? 0.07, shp = opt.shininess ?? 7
      const Hv = norm([L[0], L[1], L[2] + 1])
      const k = this.k
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x
        const xm = x > 0 ? i - 1 : i, xp = x < w - 1 ? i + 1 : i, ym = y > 0 ? i - w : i, yp = y < h - 1 ? i + w : i
        const dx = ((Hs[xp] - Hs[xm]) / 2) * k * strength * 0.5
        const dy = ((Hs[yp] - Hs[ym]) / 2) * k * strength * 0.5
        // slope in "height units per css px"; normal
        let nx = -dx, ny = -dy, nz = 1
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl
        const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) / f0
        const s = Math.pow(Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]), shp)
        const ao = Math.min(1, Math.max(0, (big[i] - Hs[i]) * 0.022) + Math.max(0, (mid[i] - Hs[i]) * 0.035))
        const shadow = Math.min(1, shB[i] / (opt.shadowSoft ?? 14))
        let f = (0.3 + 0.7 * diff) * (1 - (opt.shadowK ?? 0.22) * shadow) * (1 - 0.3 * ao)
        const j = i * 4
        o[j] = Math.min(255, paper[0] * f + 255 * spec * s)
        o[j + 1] = Math.min(255, paper[1] * f + 255 * spec * s)
        o[j + 2] = Math.min(255, paper[2] * f + 250 * spec * s)
        o[j + 3] = opt.alpha ? Math.round(255 * Math.min(1, opt.alpha[i])) : 255
      }
      return out
    }
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l] }

  // ------------------------------------------------------------------ botanical shapes
  // All shapes take a placement {x, y, s (scale), r (rotation, degrees), f (mirror)} in CSS px.
  function place(c, p) { c.translate(p.x, p.y); c.rotate(((p.r || 0) * Math.PI) / 180); c.scale((p.f ? -1 : 1) * (p.s || 1) * (p.sx || 1), p.s || 1) }
  const P = (d) => new Path2D(d)

  // Calla in a 100-unit box: base of the tube at (0,0), the flower opens up and to the right.
  // Back blade = inside of the spathe (a shallow bowl with a rolled rim); front wrap = the side
  // that folds over (convex, higher); spadix in the throat.
  const CALLA = {
    // inside of the spathe: broad, wavy, with the tip flicking up and back at the top right
    blade: P("M-5 0C-18-20-50-40-58-70C-64-95-50-118-28-124C-10-129 10-128 26-132C36-135 44-140 50-145C55-149 61-144 56-139C48-126 40-104 32-80C25-55 13-25 6 0Z"),
    rim: P("M-57-66C-63-92-50-116-28-123C-10-128 10-127 26-131C36-134 44-139 50-144"),
    groove: P("M-50-68C-55-90-44-110-26-115C-9-119 10-119 25-123C34-126 41-130 46-135"),
    curl: P("M50-145C55-150 61-145 57-139C55-136 52-135 50-134"),
    wrap: P("M54-138C40-124 24-104 15-80C8-58 0-36-4-18C-5-8-5-2-5 2L6 2C17-14 30-36 38-62C46-90 52-118 54-138Z"),
    wrapEdge: P("M53-137C39-123 23-104 15-80C8-58 0-36-4-18"),
    tube: P("M-5 2C-6 12-5 22-3 30L4 30C5 22 6 12 6 2Z"),
    spadix: P("M7-50C4-62-1-74-7-86"),
  }
  function calla(R, p) {
    const k = p.s || 1, b0 = p.h ?? 5
    R.lay(R.mask((c) => { place(c, p); c.fill(CALLA.tube) }), { h: b0 + 3, dome: 5, domeR: 2.5 * k, soft: 0.9 * k })
    const blade = R.mask((c) => { place(c, p); c.fill(CALLA.blade) })
    R.lay(blade, { h: b0 + 5, dome: 3, domeR: 3 * k, soft: 1 * k })
    const bowl = R.edt(blade), BR = 24 * k * R.k
    for (let i = 0; i < R.H.length; i++) if (bowl[i] > 0) { const q = Math.min(1, bowl[i] / BR); R.H[i] -= 15 * q * q * (3 - 2 * q) }
    R.smooth(1.2)
    R.add(R.mask((c) => { place(c, p); c.save(); c.clip(CALLA.blade); c.lineWidth = 22; c.stroke(CALLA.rim); c.restore() }), 6, 4 * k)
    R.add(R.mask((c) => { place(c, p); c.lineWidth = 4; c.stroke(CALLA.rim) }), 1.6, 1.5 * k)
    R.add(R.mask((c) => { place(c, p); c.lineWidth = 4; c.stroke(CALLA.groove) }), -1.6, 2.2 * k)
    R.add(R.mask((c) => { place(c, p); c.lineWidth = 4.5; c.stroke(CALLA.curl) }), 5, 1.2 * k)
    const sp = R.mask((c) => { place(c, p); c.lineWidth = 8.5; c.stroke(CALLA.spadix) })
    R.lay(sp, { h: 0, on: "top", lift: 3, dome: 4.5, domeR: 2.4 * k, soft: 0.7 * k })
    R.add(R.mask((c) => {
      place(c, p)
      for (let i = 0; i < 48; i++) { const t = (i % 24) / 23, row = i < 24 ? -1 : 1, x = 7 - 14 * t + row * 2.1, y = -50 - 36 * t + (i % 2) * 0.8; c.beginPath(); c.arc(x, y, 0.9, 0, 7); c.fill() }
    }), 1.2, 0.35)
    R.add(R.mask((c) => { place(c, p); c.save(); c.clip(CALLA.blade); c.lineWidth = 0.8; for (let i = 0; i < 9; i++) { const a = -50 + i * 9; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(a * 0.6, -60, a, -100 - (i > 5 ? (i - 5) * 6 : 0)); c.stroke() } c.restore() }), -0.7, 0.7 * k)
    const wrap = R.mask((c) => { place(c, p); c.fill(CALLA.wrap) })
    R.lay(wrap, { h: b0 + 3, dome: 13, domeR: 13 * k, soft: 1 * k })
    R.add(R.mask((c) => { place(c, p); c.lineWidth = 4; c.stroke(CALLA.wrapEdge) }), 1.4, 1.8 * k)
    R.add(R.mask((c) => { place(c, p); c.save(); c.clip(CALLA.wrap); c.lineWidth = 0.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0 + i * 2, 0); c.bezierCurveTo(8 + i * 5, -40, 22 + i * 5, -80, 46 + i, -118); c.stroke() } c.restore() }), -0.6, 0.7 * k)
  }
  // A long lanceolate leaf; base at (0,0), tip at (0,-len)
  function leaf(R, p, { len = 100, wid = 24, bend = 10, h = 4, veins = 7 } = {}) {
    const k = p.s || 1
    const path = new Path2D()
    path.moveTo(0, 0)
    path.bezierCurveTo(-wid * 0.9, -len * 0.25, -wid * 0.75 + bend * 0.5, -len * 0.7, bend, -len)
    path.bezierCurveTo(wid * 0.75 + bend * 0.5, -len * 0.7, wid * 0.9, -len * 0.25, 0, 0)
    const m = R.mask((c) => { place(c, p); c.fill(path) })
    // folded along the midrib: two gently sloping halves meeting in a crest
    R.lay(m, { h: h - 1, dome: Math.min(9, wid * 0.2), domeR: wid * 0.45 * k, soft: 1, lin: true })
    const rib = new Path2D(); rib.moveTo(0, -2); rib.quadraticCurveTo(bend * 0.2, -len * 0.55, bend, -len + 3)
    R.add(R.mask((c) => { place(c, p); c.lineWidth = 1.3; c.stroke(rib) }), 1.2, 0.5 * k)
    R.add(R.mask((c) => {
      place(c, p); c.lineWidth = 0.6
      for (let i = 1; i <= veins; i++) {
        const t = i / (veins + 1), y = -len * t * 0.92, cx = bend * t * t, ww = wid * Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.62
        for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx, y); c.quadraticCurveTo(cx + sd * ww * 0.6, y - len * 0.05, cx + sd * ww, y - len * 0.13); c.stroke() }
      }
    }), -0.55, 0.45 * k)
  }
  /** round stem along a path */
  function stem(R, p, d, wdt = 3.2, h = 4) {
    const k = p.s || 1
    const m = R.mask((c) => { place(c, p); c.lineWidth = wdt; c.stroke(typeof d === "string" ? P(d) : d) })
    R.lay(m, { h, dome: wdt * 0.9, domeR: wdt * 0.35 * k, soft: 0.5 })
  }
  /** a lily-of-the-valley spray: arching stalk with little bells hanging on short pedicels */
  function bells(R, p, { n = 6, len = 70, arc = 28, size = 4.2 } = {}) {
    const k = p.s || 1
    const stalk = new Path2D(); stalk.moveTo(0, 0); stalk.quadraticCurveTo(arc * 0.2, -len * 0.6, arc, -len)
    stem(R, p, stalk, 1.6, 4)
    const pt = (t) => { const a = 1 - t; return [2 * a * t * arc * 0.2 + t * t * arc, 2 * a * t * (-len * 0.6) + t * t * -len] }
    for (let i = 0; i < n; i++) {
      const t = 0.22 + (0.74 * i) / Math.max(1, n - 1), [x, y] = pt(t), sd = i % 2 ? 1 : -1
      const bx = x + sd * (size * 1.6), by = y + size * 1.2, sz = size * (1 - t * 0.35)
      stem(R, p, `M${x} ${y}Q${x + sd * size} ${y - size * 0.6} ${bx} ${by - sz}`, 0.9, 4)
      const b = R.mask((c) => { place(c, p); c.beginPath(); c.moveTo(bx - sz, by + sz * 0.6); c.bezierCurveTo(bx - sz * 1.05, by - sz * 0.9, bx + sz * 1.05, by - sz * 0.9, bx + sz, by + sz * 0.6); c.lineTo(bx + sz * 0.6, by + sz * 0.9); c.lineTo(bx + sz * 0.2, by + sz * 0.62); c.lineTo(bx - sz * 0.2, by + sz * 0.9); c.lineTo(bx - sz * 0.6, by + sz * 0.62); c.closePath(); c.fill() })
      R.lay(b, { h: 5, dome: sz * 1.3, domeR: sz * 0.45 * k, soft: 0.5 })
    }
  }
  /** a branching sprig of round berries */
  function berries(R, p, { len = 60, n = 9, r = 3.2, spread = 18 } = {}) {
    const k = p.s || 1
    stem(R, p, `M0 0Q4 ${-len * 0.5} 2 ${-len}`, 1.5, 4)
    for (let i = 0; i < n; i++) {
      const t = 0.3 + (0.7 * i) / (n - 1), y = -len * t, sd = i % 2 ? 1 : -1, x2 = sd * spread * (1 - t * 0.6), y2 = y - 8 - (i % 3) * 2
      stem(R, p, `M${2 + 2 * t} ${y}Q${x2 * 0.5} ${y - 2} ${x2} ${y2}`, 0.9, 4)
      for (const [ox, oy, rr] of [[0, 0, r], [sd * r * 1.6, r * 0.9, r * 0.8]]) {
        const b = R.mask((c) => { place(c, p); c.beginPath(); c.arc(x2 + ox, y2 + oy, rr, 0, 7); c.fill() })
        R.lay(b, { h: 5, dome: rr * 1.5, domeR: rr * 0.5 * k, soft: 0.45 })
      }
    }
    const b = R.mask((c) => { place(c, p); c.beginPath(); c.arc(2, -len - r, r, 0, 7); c.fill() })
    R.lay(b, { h: 5, dome: r * 1.5, domeR: r * 0.5 * k, soft: 0.45 })
  }
  /** a slim vine with small paired leaves */
  function vine(R, d, { w = 1.6, leaves = 10, lsize = 9, h = 3.5, seed = 1, k = 1 } = {}) {
    const path = P(d)
    stem(R, { x: 0, y: 0, s: 1 }, path, w, h)
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path"); el.setAttribute("d", d)
    const L = el.getTotalLength()
    for (let i = 1; i <= leaves; i++) {
      const t = (i / (leaves + 1)) * L, a = el.getPointAtLength(t), b = el.getPointAtLength(Math.min(L, t + 1))
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, sd = (i + seed) % 2 ? 1 : -1
      leaf(R, { x: a.x, y: a.y, s: 1, r: ang + 90 + sd * 55 }, { len: lsize * (0.8 + hash(i, seed, 7) * 0.5), wid: lsize * 0.42, bend: sd * 1.5, h: h + 0.5, veins: 0 })
    }
  }
  /** raised rail (frame line) */
  function rail(R, d, wdt = 2.4, h = 4) {
    const m = R.mask((c) => { c.lineWidth = wdt; c.stroke(P(d)) })
    R.lay(m, { h, dome: wdt * 0.6, domeR: wdt * 0.3, soft: 0.5 })
  }

  /** leaf from a base point to a tip point (css px) */
  function leafAt(R, bx, by, tx, ty, wid, bend = 0, veins = 6, h = 4) {
    const len = Math.hypot(tx - bx, ty - by), r = (Math.atan2(ty - by, tx - bx) * 180) / Math.PI + 90
    leaf(R, { x: bx, y: by, r }, { len, wid, bend, veins, h })
  }
  /** closed lily-of-the-valley bud: a teardrop pointing along "ang" (degrees, 0 = up) */
  function bud(R, x, y, ang, sz = 6) {
    const m = R.mask((c) => {
      c.translate(x, y); c.rotate((ang * Math.PI) / 180)
      c.beginPath(); c.moveTo(0, sz * 0.9)
      c.bezierCurveTo(-sz * 1.05, sz * 0.7, -sz * 0.85, -sz * 0.75, -sz * 0.25, -sz * 1.15)
      c.lineTo(0, -sz * 1.55); c.lineTo(sz * 0.25, -sz * 1.15)
      c.bezierCurveTo(sz * 0.85, -sz * 0.75, sz * 1.05, sz * 0.7, 0, sz * 0.9); c.fill()
    })
    R.lay(m, { h: 5, dome: sz * 1.1, domeR: sz * 0.7, soft: 0.5 })
    // the little calyx line
    R.add(R.mask((c) => { c.translate(x, y); c.rotate((ang * Math.PI) / 180); c.lineWidth = 0.7; c.beginPath(); c.moveTo(-sz * 0.4, -sz * 1.0); c.lineTo(0, -sz * 0.4); c.lineTo(sz * 0.4, -sz * 1.0); c.stroke() }), -0.8, 0.4)
  }
  /** a sprig: a stalk path and buds placed on short pedicels from points of that stalk */
  function sprig(R, d, list, w = 1.8) {
    stem(R, { x: 0, y: 0, s: 1 }, d, w, 4)
    for (const [x0, y0, x, y, ang, sz] of list) {
      stem(R, { x: 0, y: 0, s: 1 }, "M" + x0 + " " + y0 + "Q" + (x0 + x) / 2 + " " + (Math.min(y0, y) - 3) + " " + x + " " + y, 1, 4)
      bud(R, x, y, ang, sz)
    }
  }
  window.ReliefKit = { Relief, calla, leaf, leafAt, stem, bells, berries, vine, rail, bud, sprig, blur, hash }
})()
