// Compositions (390 x 844 CSS px pages). Coordinates are written in reference-video pixels
// (720 wide) and mapped to the page: width-fit, anchored to the bottom or the top edge.
const VX = 390 / 720
const bot = (x, y) => [x * VX, 844 - (1280 - y) * VX]
window.COMPS = {
  /** bouquet along the bottom edge (timeline, dress code, details, registry, closing) */
  bottom(R, K) {
    const { calla, leafAt, stem, sprig, bud } = K
    const L = (bx, by, tx, ty, w, bend, veins) => { const a = bot(bx, by), b = bot(tx, ty); leafAt(R, a[0], a[1], b[0], b[1], w * VX, bend * VX, veins) }
    const B = (pts) => pts.map(([a, b, c, d, ang, sz]) => { const p = bot(a, b), q = bot(c, d); return [p[0], p[1], q[0], q[1], ang, sz * VX * 1.25] })
    const D = (pts) => { let s = ""; pts.forEach(([x, y], i) => { const p = bot(x, y); s += (i ? (i === 1 ? "Q" : " ") : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1) }); return s }
    // back: side leaves and the two outer sprigs
    L(40, 1020, 25, 785, 46, -6, 6)
    L(30, 1060, 0, 960, 34, 4, 4)
    L(680, 1020, 698, 790, 46, 6, 6)
    L(690, 1060, 720, 960, 34, -4, 4)
    sprig(R, D([[60, 1010], [70, 930], [140, 860]]), B([[66, 960, 22, 885, -60, 11], [80, 925, 100, 858, -10, 11], [110, 895, 135, 862, 30, 10], [95, 905, 118, 900, 70, 9], [72, 940, 88, 925, 50, 9]]))
    sprig(R, D([[650, 1010], [645, 930], [580, 870]]), B([[646, 960, 690, 880, 55, 11], [640, 930, 620, 865, 0, 11], [615, 900, 578, 880, -40, 10], [630, 915, 600, 920, -80, 9], [650, 945, 655, 900, 20, 9]]))
    // stems feeding the flowers
    stem(R, { x: 0, y: 0 }, D([[330, 1280], [300, 1200], [200, 1140]]), 5)
    stem(R, { x: 0, y: 0 }, D([[360, 1280], [380, 1260], [385, 1240]]), 5)
    stem(R, { x: 0, y: 0 }, D([[400, 1280], [480, 1200], [600, 1150]]), 5)
    // inner sprigs (upright buds)
    sprig(R, D([[250, 1110], [240, 1030], [238, 960]]), B([[238, 975, 235, 965, 0, 12], [242, 990, 268, 978, 35, 11], [242, 1010, 215, 1000, -40, 11], [244, 1030, 292, 1018, 70, 10], [246, 1050, 262, 1042, 60, 10], [248, 1070, 222, 1060, -60, 9]]))
    sprig(R, D([[470, 1120], [460, 1060], [450, 1000]]), B([[452, 1010, 410, 1010, -60, 11], [455, 1025, 452, 1015, 0, 11], [458, 1040, 484, 1030, 40, 11], [460, 1060, 430, 1052, -60, 10], [465, 1075, 505, 1065, 70, 10], [468, 1090, 527, 1082, 80, 9]]))
    // the three callas, all opening up-left with the wrap on the right
    calla(R, { ...xy(bot(197, 1135)), s: 220 * VX / 145, sx: 1.35, r: 4 })
    calla(R, { ...xy(bot(600, 1150)), s: 210 * VX / 145, sx: 1.45, r: 8 })
    calla(R, { ...xy(bot(388, 1240)), s: 195 * VX / 145, sx: 1.25, r: 2 })
    // front leaves
    L(250, 1240, 20, 1150, 70, -20, 8)
    L(200, 1290, 30, 1280, 60, 14, 7)
    L(330, 1270, 250, 1110, 48, -10, 6)
    L(450, 1235, 700, 1160, 70, 20, 8)
    L(520, 1290, 700, 1290, 60, -14, 7)
    L(600, 1120, 712, 1060, 46, -8, 5)
    for (const [x, y, a] of [[22, 1140, -100], [175, 1240, -130], [695, 1125, 100], [640, 1235, 130]]) { const p = bot(x, y); bud(R, p[0], p[1], a, 12 * VX) }
  },
}
function xy(p) { return { x: p[0], y: p[1] } }
