const VX = 390 / 720
const bot = (x, y) => [x * VX, 844 - (1280 - y) * VX]
const VY = 844 / 1280
const ful = (x, y) => [x * VX, y * VY]
/** helpers bound to a mapping */
function kit(S, K, map) {
  return {
    L: (bx, by, tx, ty, w, o = {}) => { const a = map(bx, by), b = map(tx, ty); K.leaf(S, a[0], a[1], b[0], b[1], w * VX * 0.84, o) },
    D: (pts) => pts.map(([x, y]) => map(x, y)),
    B: (pts) => pts.map(([a, b, c, d, ang, sz]) => { const p = map(a, b), q = map(c, d); return [p[0], p[1], q[0], q[1], ang, sz * VX * 1.35] }),
    C: (x, y, h, rot, o) => { const p = map(x, y); K.calla(S, p[0], p[1], h * VX, rot, o) },
    U: (x, y, a, sz) => { const p = map(x, y); K.bud(S, p[0], p[1], a, sz * VX * 1.35) },
  }
}
/** a cluster of 1-3 callas with a fan of leaves and sprigs (video px, full-page mapping by default) */
function cluster(S, K, k, o) {
  const [x, y] = o.at
  if (o.leaves) K.fan(S, ...ful(x, y), o.leaves.map(([a, l, w]) => [a, l * VX, (w || l * 0.32) * VX]))
  for (const f of o.flowers || []) k.C(...f)
}
/**
 * The standard spray used in every corner: stems gather at (0,0), flowers rise towards -y.
 * Units are page px. Tuned against the reference bouquets.
 */
function spray(S, K, o = {}) {
  const big = o.big ?? 1
  const st = (pts) => K.stem(S, pts, 2.2)
  const lf = (bx, by, ang, len, wid, bend) => { const r = (ang * Math.PI) / 180; K.leaf(S, bx, by, bx + Math.sin(r) * len, by - Math.cos(r) * len, wid, { bend: bend ?? 0.08 * Math.sign(ang || 1), flip: ang < 0 }) }
  // back leaves along the stems
  lf(-4, -20, -70, 104, 34); lf(4, -16, 66, 100, 32); lf(-8, -56, -40, 96, 30); lf(10, -50, 40, 92, 30)
  lf(-20, -96, -88, 74, 26); lf(26, -84, 84, 70, 24)
  st([[0, 0], [-6, -60], [-16, -138]]); st([[0, 0], [12, -60], [30, -104]]); st([[0, 0], [-16, -40], [-44, -74]])
  // bud sprigs reaching out between the flowers
  K.sprig(S, [[-24, -50], [-66, -82], [-96, -120]], [[-56, -74, -70, -96, -20, 12], [-72, -86, -94, -84, -75, 12], [-86, -102, -100, -124, -15, 11], [-96, -120, -116, -126, -70, 11], [-95, -118, -94, -142, 0, 10.5]])
  K.sprig(S, [[24, -46], [66, -70], [104, -100]], [[54, -64, 66, -86, 20, 12], [72, -74, 94, -72, 75, 12], [88, -88, 102, -110, 15, 11], [104, -100, 124, -104, 70, 11], [104, -102, 106, -126, 5, 10.5]])
  K.sprig(S, [[6, -60], [10, -150], [6, -206]], [[8, -170, 26, -180, 45, 11], [7, -186, -12, -196, -45, 11], [6, -200, 6, -218, 0, 10.5]])
  K.calla(S, -16, -138, 128 * big, -10, { turn: 0.45 })
  K.calla(S, 30, -104, 112 * big, 18, { turn: 0.2, tilt: 0.6 })
  if (o.three !== false) K.calla(S, -44, -74, 96 * big, -34, { turn: 0.5, tilt: 0.5 })
  // front leaves over the stems
  lf(0, 0, -28, 84, 30, -0.1); lf(0, 0, 30, 80, 28, 0.1); lf(2, 2, -100, 60, 22); lf(-2, 2, 102, 60, 22)
}
window.SCENES = {
  seal: { opt: { w: 130, h: 130, transparent: true }, build(S, K) { K.seal(S, 65, 63, 104) } },
  spraytest: { opt: { h: 420 }, build(S, K) { K.group(S, { x: 195, y: 380 }, () => spray(S, K)) } },
  venue: {
    build(S, K) {
      const k = kit(S, K, ful), { L, D, B, C } = k
      const rect = (i) => D([[18 + i, 62 + i], [702 - i, 62 + i], [702 - i, 1196 - i], [18 + i, 1196 - i]])
      K.rail(S, rect(0), 2.2, true, true); K.rail(S, rect(11), 1.6, true, true)
      K.vine(S, D([[280, 30], [400, 40], [500, 70], [600, 130], [660, 170]]), { leaves: 9, size: 34 })
      K.sprig(S, D([[470, 70], [480, 120], [490, 170]]), B([[475, 100, 455, 125, -160, 15], [482, 135, 505, 160, 160, 15], [488, 165, 475, 190, 180, 14]]))
      K.sprig(S, D([[560, 110], [570, 150], [585, 190]]), B([[565, 135, 548, 160, -160, 14], [575, 170, 598, 192, 160, 14]]))
      K.group(S, { x: -4, y: 380, rot: 26, s: 1.22 }, () => spray(S, K))
      K.group(S, { x: 398, y: 876, rot: -30, s: 1.25 }, () => spray(S, K))
    },
  },
  rsvp: {
    build(S, K) {
      const k = kit(S, K, ful), { L, D, B, C } = k
      // oval rails
      const oval = (i) => { const pts = []; for (let a = 0; a < 360; a += 5) { const t = (a * Math.PI) / 180; pts.push([372 + (318 - i) * Math.cos(t), 640 + (620 - i) * Math.sin(t) * (Math.abs(Math.sin(t)) > 0.45 ? 1 : 1)]) } return D(pts) }
      K.rail(S, oval(0), 2.2, true); K.rail(S, oval(12), 1.6, true)
      K.vine(S, D([[60, 420], [80, 250], [170, 100], [330, 30]]), { leaves: 10, size: 34 })
      K.sprig(S, D([[150, 110], [170, 150], [180, 200]]), B([[160, 135, 140, 160, -160, 15], [170, 165, 195, 185, 160, 15], [178, 195, 165, 220, 180, 14]]))
      K.sprig(S, D([[95, 260], [100, 300], [110, 330]]), B([[98, 290, 78, 310, -160, 14], [105, 315, 125, 335, 160, 14]]))
      K.vine(S, D([[20, 600], [40, 700], [90, 770]]), { leaves: 5, size: 32 })
      K.group(S, { x: 420, y: 250, rot: -42, s: 1.15 }, () => spray(S, K))
      K.group(S, { x: -30, y: 820, rot: 50, s: 1.1 }, () => spray(S, K))
      K.vine(S, D([[400, 1270], [560, 1230], [660, 1120], [700, 980]]), { leaves: 9, size: 34 })
      K.sprig(S, D([[600, 1020], [610, 1060], [620, 1100]]), B([[604, 1045, 585, 1068, -160, 14], [612, 1080, 634, 1100, 160, 14]]))
    },
  },
  envCorners: {
    build(S, K) {
      const bot2 = (x, y) => [x * VX, 844 - (1280 - y) * VX]
      const k = kit(S, K, bot2), { D, B, C } = k
      K.group(S, { x: 62, y: 860, rot: 14, s: 0.62, zs: 0.35 }, () => spray(S, K, { three: false }))
      K.group(S, { x: 328, y: 860, rot: -14, s: 0.62, mirror: true, zs: 0.35 }, () => spray(S, K, { three: false }))
    },
  },
  cover: {
    build(S, K) {
      const { L, D, B, C, U } = kit(S, K, ful)
      // the arch: two rails, round top, rounded bottom corners
      const arch = (inset) => { const l = 22 + inset, r = 698 - inset, top = 22 + inset, R = (r - l) / 2, bot = 1262 - inset, pts = []
        for (let a = 0; a <= 180; a += 6) pts.push([l + R - R * Math.cos((a * Math.PI) / 180), top + R - R * Math.sin((a * Math.PI) / 180)])
        pts.push([r, bot - 90]); pts.push([r - 30, bot - 10]); pts.push([r - 120, bot]); pts.push([l + 120, bot]); pts.push([l + 30, bot - 10]); pts.push([l, bot - 90]); pts.push([l, top + R + 10])
        return D(pts) }
      K.rail(S, arch(0), 3.6, true)
      K.rail(S, arch(17), 2.6, true)
      // vines riding the rails
      K.vine(S, D([[330, 26], [450, 20], [560, 40], [640, 110], [690, 220]]), { leaves: 10, size: 36 })
      K.vine(S, D([[700, 280], [705, 420], [700, 560], [690, 660]]), { leaves: 8, size: 36, seed: 1 })
      K.vine(S, D([[20, 760], [30, 900], [80, 1060], [170, 1180], [300, 1250], [450, 1262]]), { leaves: 13, size: 38 })
      K.vine(S, D([[25, 420], [20, 560], [22, 700]]), { leaves: 6, size: 34, seed: 1 })
      K.group(S, { x: -34, y: 262, rot: 44, s: 1.18 }, () => spray(S, K))
      K.group(S, { x: 396, y: 872, rot: -34, s: 1.25 }, () => spray(S, K))
      K.sprig(S, D([[570, 60], [585, 120], [600, 200]]), B([[580, 100, 560, 125, -150, 15], [588, 140, 610, 165, 160, 15], [595, 180, 580, 210, 180, 14]]))
      U(120, 1000, -120, 14); U(140, 1180, 160, 14)
    },
  },
  bottom: {
    build(S, K) {
      const sc = 1.02; K.group(S, { x: 195 - 195 * sc, y: 844 - 844 * sc + 4, s: sc }, () => this.inner(S, K))
    },
    inner(S, K) {
      const { L, D, C } = kit(S, K, bot)
      /** a lily-of-the-valley spray in video px: stalk points, n buds alternating, bud size */
      const bells = (pts, n, sz, side = 1) => {
        const P = D(pts), cur = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)))
        const list = []
        for (let i = 0; i < n; i++) {
          const t = 0.25 + (0.75 * i) / (n - 1), p = cur.getPointAt(t), tg = cur.getTangentAt(t)
          const sd = i % 2 ? 1 : -1, nx = -tg.y * sd, ny = tg.x * sd
          const len = sz * VX * (1.2 + (i % 3) * 0.2)
          const bx = p.x + nx * len, by = p.y + ny * len
          const ang = (Math.atan2(nx * 0.7 + tg.x * 0.6, -(ny * 0.7 + tg.y * 0.6)) * 180) / Math.PI
          list.push([p.x, p.y, bx, by, ang, sz * VX * 1.55 * (1 - t * 0.2)])
        }
        const top = P[P.length - 1]
        list.push([top[0], top[1], top[0], top[1] - 2, (Math.atan2(top[0] - P[P.length - 2][0], -(top[1] - P[P.length - 2][1])) * 180) / Math.PI, sz * VX * 1.1])
        K.sprig(S, P, list, 1.1)
      }
      // back: tall side leaves and sprays reaching up the edges
      L(30, 1060, 20, 780, 54, { bend: -0.06 }); L(60, 1090, 120, 860, 44, { bend: 0.08, flip: true })
      L(690, 1060, 700, 780, 54, { bend: 0.06, flip: true }); L(660, 1090, 600, 860, 44, { bend: -0.08 })
      bells([[70, 1060], [70, 960], [120, 860]], 8, 16)
      bells([[650, 1060], [650, 960], [600, 860]], 8, 16)
      L(0, 1000, -30, 900, 40); L(720, 1000, 750, 900, 40, { flip: true })
      // middle layer leaves behind the flowers
      L(200, 1200, 90, 1000, 60, { bend: -0.1 }); L(240, 1200, 330, 1020, 52, { bend: 0.08, flip: true })
      L(520, 1200, 630, 1000, 60, { bend: 0.1, flip: true }); L(480, 1200, 390, 1020, 52, { bend: -0.08 })
      L(360, 1290, 360, 1080, 50)
      K.stem(S, D([[300, 1290], [260, 1200], [200, 1140]]), 2.6)
      K.stem(S, D([[360, 1290], [372, 1260], [385, 1235]]), 2.6)
      K.stem(S, D([[420, 1290], [480, 1210], [580, 1150]]), 2.6)
      bells([[250, 1140], [245, 1040], [232, 950]], 8, 16)
      bells([[470, 1140], [470, 1050], [470, 980]], 8, 16)
      bells([[340, 1110], [330, 1060], [310, 1020]], 4, 14)
      // leafy sprigs filling the gaps (small alternating leaves)
      K.vine(S, D([[120, 1180], [100, 1080], [60, 990]]), { leaves: 7, size: 24 })
      K.vine(S, D([[600, 1180], [620, 1080], [660, 990]]), { leaves: 7, size: 24, seed: 1 })
      K.vine(S, D([[300, 1240], [290, 1160], [300, 1090]]), { leaves: 5, size: 20 })
      K.vine(S, D([[430, 1240], [440, 1160], [430, 1090]]), { leaves: 5, size: 20, seed: 1 })
      for (const [x, y] of [[150, 1050], [560, 1050], [330, 1150], [400, 1150]]) for (let i = 0; i < 4; i++) { const p = bot(x + (i % 2) * 12 - 6, y - Math.floor(i / 2) * 12); K.berry(S, p[0], p[1], 3.2) }
      // the three callas
      C(190, 1130, 255, -8, { turn: 0.4 })
      C(590, 1140, 250, 8, { flip: true, turn: 0.4 })
      C(385, 1238, 240, -2, { turn: 0.25 })
      // front leaves sweeping out along the bottom
      L(260, 1250, 10, 1150, 78, { bend: -0.1 }); L(200, 1300, 30, 1290, 66, { bend: 0.08 })
      L(140, 1290, -20, 1220, 56)
      L(460, 1250, 710, 1150, 78, { bend: 0.1, flip: true }); L(520, 1300, 690, 1290, 66, { bend: -0.08, flip: true })
      L(580, 1290, 740, 1220, 56, { flip: true })
      L(330, 1300, 270, 1180, 46, { bend: -0.06 }); L(430, 1300, 480, 1190, 46, { bend: 0.06, flip: true })
      for (const [x, y, a] of [[22, 1140, -100], [10, 1170, -120], [175, 1250, -130], [698, 1140, 100], [710, 1170, 120], [545, 1250, 130]]) { const p = bot(x, y); K.bud(S, p[0], p[1], a, 16 * VX) }
    },
  },

  variants: {
    opt: { h: 420 },
    build(S, K) {
      const V = [{},{tilt:0.35,turn:0.5},{tilt:0.45,turn:0.2,tipT:0.6},{tilt:0.3,turn:0.6,wid:1.05}]
      V.forEach((o,i)=>{ const x = 100 + (i%2)*190, y = 200 + Math.floor(i/2)*200; K.calla(S, x, y, 160, -5, { ...o }) })
    },
  },
  test: {
    opt: { h: 420 },
    build(S, K) {
      K.stem(S, [[200, 420], [196, 380], [190, 330]], 3.2)
      K.leaf(S, 200, 420, 60, 330, 60, { bend: -0.05 })
      K.leaf(S, 200, 420, 340, 340, 56, { bend: 0.05, flip: true })
      K.calla(S, 190, 330, 220, -6)
      K.sprig(S, [[300, 330], [305, 270], [320, 210]], [[304, 290, 330, 280, 60, 9], [306, 260, 285, 245, -40, 9], [312, 235, 335, 225, 50, 8], [318, 215, 318, 200, 0, 8]])
      for (let i = 0; i < 6; i++) K.berry(S, 70 + i * 9, 120 - (i % 2) * 7, 4)
    },
  },
}
