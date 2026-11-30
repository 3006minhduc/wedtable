"use client"

// "Hoa rum dập nổi" (calla lilies in white sculpted paper). Rebuilt element by element from the owner's
// reference video (docs/mau-thiep/calla/phan-tich.md), approved as an HTML mock-up
// (docs/mau-thiep/preview/hoa-rum.html) on 2026-12-01.
// Art: AI-generated sculpted-paper backgrounds, wax seal and gold line art (Adobe Firefly + Gemini,
// see docs/mau-thiep/calla/cau-lenh-ai.md) in public/invite-art/calla. Ribbon, monogram and text are code.
// Opening: an ivory envelope tied with an organza bow and a wax seal; the bow breathes, loosens and
// slides away, the flap lifts, a soft white flash, then the cover. The page scrolls section by
// section: content leaves with a fade and a drift, the next rises in, backgrounds move slower.
import { useEffect, useRef, useState } from "react"
import { lunarLine } from "@/lib/lunar"
import { videoEmbed } from "@/lib/videoEmbed"
import type { Palette } from "@/lib/inviteThemes"
import { PaletteProvider } from "./Ornaments"
import { GiftAccounts, Guestbook, Milestones } from "./Sections"
import { FaqList, MusicToggle } from "./Extras"
import { Lightbox } from "./Album"
import { ActionBar, Core, RsvpForm, eventStart, googleCalendarUrl, p2, useOpening, weekday } from "./kit"

const ART = "/invite-art/calla/"
const C = { paper: "#ECEBE7", ink: "#45403C", soft: "#57524D", muted: "#8C847C", line: "#D8D2C8", gold: "#B98A3C", goldDark: "#9A7A3E" }
const PAL: Palette = {
  bg: C.paper,
  paper: "#FFFFFF",
  blush: "#F4F1EC",
  rose: C.goldDark,
  wine: C.ink,
  sage: "#B9AE9C",
  leaf: C.ink,
  ink: C.ink,
  muted: C.muted,
  line: C.line,
  soft: "#F4F1EC",
  okBg: "#EFEBE3",
  deep: C.ink,
  gold: ["#E8D4A2", C.gold, C.goldDark],
}
const MONTH = ["một", "hai", "ba", "tư", "năm", "sáu", "bảy", "tám", "chín", "mười", "mười một", "mười hai"]
const ini = (n: string) => (n.trim().split(/\s+/).pop() || "").charAt(0).toUpperCase()

// ---------------------------------------------------------------- organza ribbon (SVG paths, built once)
type Pt = [number, number]
const bez = (p: Pt[], t: number): Pt => {
  const u = 1 - t
  return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]
}
/** a band along cubic segments; its width twists (width x |cos|) like sheer ribbon */
function band(segs: Pt[][], width: (t: number) => number) {
  const pts: Pt[] = []
  segs.forEach((sg, k) => { for (let i = k ? 1 : 0; i <= 40; i++) pts.push(bez(sg, i / 40)) })
  const n = pts.length, A: Pt[] = [], B: Pt[] = []
  for (let i = 0; i < n; i++) {
    const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)]
    let dx = q[0] - o[0], dy = q[1] - o[1]
    const l = Math.hypot(dx, dy) || 1
    dx /= l; dy /= l
    const w = width(i / (n - 1)) / 2
    A.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); B.push([pts[i][0] + dy * w, pts[i][1] - dx * w])
  }
  const d = (arr: Pt[]) => arr.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")
  return { fill: d(A) + d(B.slice().reverse()).replace("M", "L") + "Z", a: d(A), b: d(B), mid: d(pts) }
}
const twist = (base: number, turns: number, phase = 0, min = 0.18) => (t: number) => base * Math.max(min, Math.abs(Math.cos((t * turns + phase) * Math.PI)))
const mirror = (segs: Pt[][]) => segs.map((s) => s.map(([x, y]) => [390 - x, y] as Pt))
const K: Pt = [195, 414]
const RIBBON = {
  left: [
    { r: band([[K, [130, 370], [52, 350], [30, 400]], [[30, 400], [14, 440], [120, 466], [K[0] - 4, 420]]], twist(64, 1.3, 0.1)), op: 0.42 },
    { r: band([[K, [150, 330], [30, 280], [6, 356]], [[6, 356], [-14, 430], [92, 488], [K[0] - 6, 424]]], twist(92, 1.6, 0.05)), op: 0.62 },
    { r: band([[[K[0] - 4, 424], [158, 480], [112, 560], [64, 620]], [[64, 620], [52, 636], [44, 648], [36, 660]]], twist(58, 1.2, 0.35)), op: 0.55 },
  ],
  right: [
    { r: band(mirror([[K, [130, 370], [52, 350], [30, 400]], [[30, 400], [14, 440], [120, 466], [K[0] - 4, 420]]]), twist(64, 1.3, 0.2)), op: 0.42 },
    { r: band(mirror([[K, [150, 330], [30, 280], [6, 356]], [[6, 356], [-14, 430], [92, 488], [K[0] - 6, 424]]]), twist(92, 1.6, 0.12)), op: 0.62 },
    { r: band(mirror([[[K[0] - 4, 424], [168, 486], [128, 566], [80, 630]], [[80, 630], [68, 644], [60, 656], [52, 668]]]), twist(58, 1.1, 0.45)), op: 0.55 },
  ],
  band: [
    { r: band([[[-20, 410], [60, 404], [130, 410], [K[0] - 20, 414]]], twist(58, 1.4, 0.15, 0.45)), op: 0.5 },
    { r: band([[[410, 410], [330, 404], [260, 410], [K[0] + 20, 414]]], twist(58, 1.4, 0.3, 0.45)), op: 0.5 },
  ],
}
function RibbonPart({ parts }: { parts: { r: ReturnType<typeof band>; op: number }[] }) {
  return (
    <>
      {parts.map(({ r, op }, i) => (
        <g key={i}>
          <path d={r.fill} fill="url(#clSheer)" fillOpacity={op} filter="url(#clSilk)" />
          <path d={r.mid} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" />
          <path d={r.a} fill="none" stroke="#C29A52" strokeOpacity={0.55} strokeWidth={0.6} strokeDasharray="3 1.2" />
          <path d={r.b} fill="none" stroke="#C29A52" strokeOpacity={0.55} strokeWidth={0.6} strokeDasharray="3 1.2" />
        </g>
      ))}
    </>
  )
}

// ---------------------------------------------------------------- styles
const PAPER_NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .37 0 0 0 0 .33 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
const CSS = `
.cl{--paper:${C.paper};container-type:inline-size;font-family:var(--iv-serif),Georgia,serif;color:${C.ink}}
.cl .script{font-family:var(--iv-pinyon),cursive;font-weight:400;color:#47423E;line-height:1;display:block}
.cl .caps{font-family:var(--iv-caps),serif;font-weight:600;text-transform:uppercase;letter-spacing:.32em;color:#4A4541}
.cl .body{color:${C.soft}}
/* motion primitives, run when a section gets .on */
.cl .write{-webkit-mask-image:linear-gradient(90deg,#000 0 46%,transparent 54% 100%);mask-image:linear-gradient(90deg,#000 0 46%,transparent 54% 100%);-webkit-mask-size:220% 100%;mask-size:220% 100%;-webkit-mask-position:100% 0;mask-position:100% 0}
.cl .on .write{animation:clWrite var(--dur,1.6s) cubic-bezier(.45,.1,.35,1) var(--at,0s) forwards}
@keyframes clWrite{to{-webkit-mask-position:0 0;mask-position:0 0}}
.cl .spell span span{display:inline-block;opacity:0;transform:translateX(calc(var(--i)*.06em - .4em));filter:blur(3px)}
.cl .on .spell span span{animation:clSpell 1s cubic-bezier(.2,.7,.2,1) calc(var(--at,0s) + var(--i)*45ms) forwards}
@keyframes clSpell{to{opacity:1;transform:none;filter:none}}
.cl .fade{opacity:0}
.cl .on .fade{animation:clFade var(--dur,.8s) ease var(--at,0s) forwards}
@keyframes clFade{to{opacity:1}}
.cl .gold-in{opacity:0;filter:blur(4px);display:block;height:auto}
.cl .on .gold-in{animation:clGold 1s ease var(--at,0s) forwards}
@keyframes clGold{0%{opacity:0;filter:blur(4px)}45%{opacity:.45;filter:blur(1.5px)}100%{opacity:1;filter:none}}
.cl .type{-webkit-mask-image:linear-gradient(90deg,#000 0 48%,transparent 52% 100%);mask-image:linear-gradient(90deg,#000 0 48%,transparent 52% 100%);-webkit-mask-size:220% 100%;mask-size:220% 100%;-webkit-mask-position:100% 0;mask-position:100% 0;display:block}
.cl .on .type{animation:clWrite var(--dur,.5s) linear var(--at,0s) forwards}
/* sections: one screen each, content in a safe area clear of the flowers */
.cl-scene{position:relative;min-height:100svh;display:flex;flex-direction:column;--h:88.9cqw;--off:max(0px,calc(50svh - var(--h)))}
.cl-bg{position:absolute;inset:0;background:var(--paper);overflow:hidden}
.cl-bg::before{content:"";position:absolute;inset:0;background:var(--img) center/100% auto no-repeat;transform:translate3d(0,calc(var(--p,0) * -7svh),0);-webkit-mask-image:linear-gradient(180deg,transparent calc(50% - var(--h)),#000 calc(50% - var(--h) + 9cqw),#000 calc(50% + var(--h) - 9cqw),transparent calc(50% + var(--h)));mask-image:linear-gradient(180deg,transparent calc(50% - var(--h)),#000 calc(50% - var(--h) + 9cqw),#000 calc(50% + var(--h) - 9cqw),transparent calc(50% + var(--h)))}
.cl-bg.bottom::before{background-position:center calc(100% + 16cqw);-webkit-mask-image:linear-gradient(180deg,transparent calc(100% - 161.8cqw),#000 calc(100% - 144cqw));mask-image:linear-gradient(180deg,transparent calc(100% - 161.8cqw),#000 calc(100% - 144cqw))}
.cl-bg.plain::before{display:none}
.cl-in{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:var(--pt,12cqw) var(--px,9cqw) var(--pb,12cqw);will-change:opacity,transform}
.cl-in>*+*{margin-top:var(--gap,3cqw)}
.cl-scene.bot .cl-in{--pt:12cqw;--pb:70cqw}
.cl-title{font-size:14cqw}
.cl .btn{white-space:nowrap;font-family:var(--iv-caps),serif;font-weight:600;font-size:3.3cqw;letter-spacing:.12em;text-transform:uppercase;color:${C.ink};text-decoration:none;padding:2.6cqw 4.4cqw;border:1px solid rgba(69,64,60,.55);background:rgba(255,255,255,.35);display:inline-block}
.cl .btn.solid{background:${C.ink};color:#F4F1EC;border-color:${C.ink}}
.cl .tl{position:relative;width:100%}
.cl .tl::before{content:"";position:absolute;left:50%;top:0;bottom:4cqw;width:1.5px;background:#4A4541;transform-origin:top;transform:scaleY(0)}
.cl .on .tl::before{animation:clAxis .8s ease 1.2s forwards}
@keyframes clAxis{to{transform:scaleY(1)}}
.cl .ev{position:relative;width:50%;font-family:var(--iv-caps),serif;font-weight:600;color:${C.ink};font-size:4.8cqw;letter-spacing:.1em;line-height:1.3;padding-bottom:1.2cqw;border-bottom:1.5px solid #4A4541}
.cl .ev small{display:block;font-family:var(--iv-serif),serif;font-weight:500;font-size:4.5cqw;letter-spacing:.03em}
.cl .ev em{display:block;font-family:var(--iv-serif),serif;font-size:3.6cqw;color:${C.muted};letter-spacing:0;font-weight:400}
.cl .ev.r{margin-left:50%;padding-left:4.6cqw;text-align:left}
.cl .ev.l{padding-right:4.6cqw;text-align:right}
.cl .ev+.ev{margin-top:-1cqw}
.cl .ev.end{border-bottom:0}
.cl .det{position:relative;text-align:left;padding-left:4.4cqw;width:100%}
.cl .det::before{content:"";position:absolute;left:0;top:0;bottom:0;width:1.5px;background:#4A4541;transform-origin:top;transform:scaleY(0)}
.cl .on .det::before{animation:clAxis .6s ease .3s forwards}
.cl .det h4{font-family:var(--iv-caps),serif;font-weight:600;font-size:3.9cqw;letter-spacing:.2em;color:${C.ink};margin:4cqw 0 .8cqw;text-transform:uppercase}
.cl .det h4:first-child{margin-top:0}
.cl .det p{font-size:4cqw;line-height:1.55;color:${C.soft};white-space:pre-line}
.cl .card{width:100%;background:rgba(255,255,255,.62);box-shadow:inset 0 0 0 1px rgba(185,138,60,.35);padding:5cqw 4.5cqw;text-align:left}
/* closing photo */
.cl .photo{width:78cqw;aspect-ratio:4/4.6;border-radius:999px 999px 0 0;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 74%,transparent 100%);mask-image:linear-gradient(180deg,#000 74%,transparent 100%)}
.cl .photo img{width:100%;height:100%;object-fit:cover;filter:saturate(.92) brightness(1.03)}
.cl .goldtext{background:linear-gradient(100deg,#8A6424,#D9B46A 30%,#F6E3A8 48%,#B98A3C 66%,#8E6526);-webkit-background-clip:text;background-clip:text;color:transparent}
.cl .hint{animation:clHint 2.4s ease-in-out infinite}
@keyframes clHint{50%{opacity:.45}}
/* ---------- envelope ---------- */
.cl-env{position:fixed;inset:0;z-index:60;display:flex;justify-content:center;background:#D9D5CF;transition:opacity .5s ease}
.cl-env .stage{position:relative;width:100%;max-width:480px;height:100%;overflow:hidden;perspective:1400px;container-type:inline-size;cursor:pointer;background:url(${ART}bg-env.webp) center bottom/cover no-repeat,#EDE9E2}
.cl-env .stage::after{content:"";position:absolute;inset:0;background:#F8F0E2;mix-blend-mode:multiply;opacity:.55;pointer-events:none}
.cl-env .flap{position:absolute;left:-2%;right:-2%;top:0;height:49.3%;transform-origin:50% 0;transition:transform .75s cubic-bezier(.5,0,.3,1),filter .75s ease;filter:drop-shadow(0 2px 1.5px rgba(70,55,40,.22)) drop-shadow(0 6px 10px rgba(70,55,40,.08));z-index:3}
.cl-env .face{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,100% 1%,50% 100%,0 1%);background:${PAPER_NOISE},linear-gradient(180deg,#F2EDE5,#EBE5DB)}
.cl-env .seal{position:absolute;left:50%;top:100%;width:28cqw;aspect-ratio:1;transform:translate(-50%,-52%);background:url(${ART}seal.webp) center/contain no-repeat;filter:drop-shadow(0 5px 6px rgba(70,55,40,.28)) drop-shadow(0 1px 1px rgba(70,55,40,.25))}
.cl-env.s3 .flap{transform:rotateX(-38deg);filter:brightness(1.09) drop-shadow(0 14px 16px rgba(70,55,40,.2))}
.cl-env .rib{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2}
.cl-env .rib .r{transition:transform .7s cubic-bezier(.5,0,.6,1),opacity .7s ease}
.cl-env .rib .loops{transform-origin:50% 48.8%;animation:clBreath 2.6s ease-in-out infinite}
@keyframes clBreath{50%{transform:scale(1.015,1.03)}}
.cl-env.s1 .rib .loops{animation:none;transform:scale(1.04,1.12) translateY(1.2%)}
.cl-env.s2 .rib .left{transform:translate(-34%,48%) rotate(-24deg)}
.cl-env.s2 .rib .right{transform:translate(34%,48%) rotate(24deg)}
.cl-env.s2 .rib .band{opacity:0}
.cl-env .to{position:absolute;left:0;right:0;top:76%;text-align:center;font-family:var(--iv-caps),serif;color:#5f5852;transition:opacity .4s;z-index:4;padding:0 6%}
.cl-env .to span{display:block;font-family:var(--iv-pinyon),cursive;font-size:7cqw;color:#8a7d6e}
.cl-env .to b{font-weight:600;font-size:4.4cqw;letter-spacing:.2em;text-transform:uppercase}
.cl-env .tap{position:absolute;left:0;right:0;bottom:3.2%;text-align:center;font-family:var(--iv-caps),serif;font-size:3.7cqw;letter-spacing:.16em;color:#8C847C;transition:opacity .4s;z-index:4}
.cl-env.s1 .to,.cl-env.s1 .tap{opacity:0}
.cl-env .flash{position:absolute;inset:0;background:#FAF9F7;opacity:0;pointer-events:none;z-index:5}
.cl-env.s4 .flash{animation:clFlash .7s ease forwards}
@keyframes clFlash{0%{opacity:0}45%{opacity:.9}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.cl *,.cl-env *{animation-duration:.01s!important;transition-duration:.01s!important}}
`

/** split a title into letters for the "spell" entrance */
function Spell({ text, className = "", at = 0 }: { text: string; className?: string; at?: number }) {
  let i = 0
  const long = text.length > 12
  return (
    <h2 className={"script spell " + className} style={{ ["--at" as any]: at + "s", ...(long ? { fontSize: "11.5cqw" } : {}) }} aria-label={text}>
      {text.split(" ").map((w, k) => (
        <span key={k} style={{ display: "inline-block", whiteSpace: "nowrap" }} aria-hidden>
          {Array.from(w).map((ch) => (
            <span key={i} style={{ ["--i" as any]: i++ }}>{ch}</span>
          ))}
          {k < text.split(" ").length - 1 && <span style={{ ["--i" as any]: i++ }}>{" "}</span>}
        </span>
      ))}
    </h2>
  )
}
const at = (s: number, dur?: number) => ({ ["--at" as any]: s + "s", ...(dur ? { ["--dur" as any]: dur + "s" } : {}) }) as React.CSSProperties

// ---------------------------------------------------------------- opening
export function CallaIntro({ core, onOpened, onReveal }: { core: Core; onOpened: () => void; onReveal: () => void }) {
  const { phase, tap } = useOpening(2300, onOpened, 2000, onReveal)
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (phase !== "run") return
    const t = [100, 750, 1450, 1950].map((ms, i) => window.setTimeout(() => setStage(i + 1), ms))
    return () => t.forEach(clearTimeout)
  }, [phase])
  const cls = ["cl-env"]
  for (let i = 1; i <= stage; i++) cls.push("s" + i)
  return (
    <div className={cls.join(" ")} style={{ opacity: phase === "out" ? 0 : 1, pointerEvents: phase === "out" ? "none" : "auto" }}>
      <style>{CSS}</style>
      <div className="stage" onClick={tap} role="button" aria-label="Mở thiệp mời">
        <svg className="rib" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id="clSheer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".55" stopColor="#F4F0EA" />
              <stop offset="1" stopColor="#FFFFFF" />
            </linearGradient>
            <filter id="clSilk"><feGaussianBlur stdDeviation=".7" /></filter>
            <filter id="clRsh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#5a4630" floodOpacity=".14" /></filter>
          </defs>
          <g filter="url(#clRsh)">
            <g className="r band"><RibbonPart parts={RIBBON.band} /></g>
            <g className="r left"><g className="loops"><RibbonPart parts={RIBBON.left} /><ellipse cx={K[0]} cy={K[1] + 4} rx={22} ry={26} fill="#fff" fillOpacity={0.5} stroke="#BE9548" strokeWidth={0.7} /></g></g>
            <g className="r right"><g className="loops"><RibbonPart parts={RIBBON.right} /></g></g>
          </g>
        </svg>
        <div className="flap"><div className="face" /><div className="seal" /></div>
        <div className="to">
          <span>Kính gửi</span>
          <b>{core.guest.name}</b>
        </div>
        <p className="tap hint">Chạm để mở thiệp</p>
        <div className="flash" />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- page
function Scene({ id, bg, kind = "frame", inner, style, children }: { id?: string; bg?: string; kind?: "frame" | "bottom" | "plain"; inner?: React.CSSProperties; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <section id={id} className={"cl-scene" + (kind === "bottom" ? " bot" : "")} style={style}>
      <div className={"cl-bg" + (kind === "bottom" ? " bottom" : kind === "plain" ? " plain" : "")} style={bg ? ({ ["--img" as any]: `url(${ART}${bg})` } as React.CSSProperties) : undefined} />
      <div className="cl-in" style={inner}>
        {children}
      </div>
    </section>
  )
}

export function CallaPage({ core, opened }: { core: Core; opened: boolean }) {
  const root = useRef<HTMLDivElement | null>(null)
  const [viewer, setViewer] = useState<number | null>(null)
  const s = core.start
  const g = core.gallery
  const video = videoEmbed(core.event.video_url)
  const closing = g.length ? g[g.length - 1] : undefined
  const album = g.slice(0, Math.max(0, g.length - 1)).slice(0, 7)
  const hasFamilies = !!(core.event.bride_family || core.event.groom_family)
  const tone = { ink: C.ink, muted: C.muted, line: C.line, field: "#FFFFFF", accent: C.ink, onAccent: "#F4F1EC", ok: C.ink, okBg: "#EFEBE3", palette: PAL }

  // sections play their entrance once in view; scroll moves content and backgrounds for smooth hand-offs
  useEffect(() => {
    if (!opened) return
    const el = root.current
    if (!el) return
    const scenes: HTMLElement[] = Array.from(el.querySelectorAll(".cl-scene"))
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target) } }), { threshold: 0.35 })
    scenes.forEach((sc) => io.observe(sc))
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    let ticking = false
    const onScroll = () => {
      ticking = false
      if (reduce) return
      const H = window.innerHeight
      for (const sc of scenes) {
        const r = sc.getBoundingClientRect()
        const span = r.height / H, p = r.top / H
        if (p > 1.3 || p < -span - 0.3) continue
        sc.style.setProperty("--p", Math.max(-1, Math.min(1, p)).toFixed(3))
        const inner = sc.querySelector(".cl-in") as HTMLElement | null
        if (!inner) continue
        const leaving = Math.max(0, -p - (span - 1) - 0.2), coming = Math.max(0, p - 0.3)
        inner.style.opacity = Math.max(0, 1 - leaving * 1.9 - coming * 1.7).toFixed(3)
        inner.style.transform = "translate3d(0," + ((coming - leaving) * 70).toFixed(1) + "px,0)"
      }
    }
    const listener = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }
    window.addEventListener("scroll", listener, { passive: true })
    window.addEventListener("resize", listener)
    onScroll()
    return () => { io.disconnect(); window.removeEventListener("scroll", listener); window.removeEventListener("resize", listener) }
  }, [opened])

  return (
    <PaletteProvider value={PAL}>
      <div style={{ background: "#D9D5CF" }}>
        <style>{CSS}</style>
        <div ref={root} className="cl mx-auto max-w-[480px] overflow-hidden relative" style={{ background: C.paper, boxShadow: "0 0 60px rgba(0,0,0,.12)" }}>
          {/* cover: monogram, names written by hand, date */}
          <Scene bg="bg-cover.webp" inner={{ ["--pt" as any]: "calc(var(--off) + 30cqw)", ["--pb" as any]: "calc(var(--off) + 34cqw)", ["--px" as any]: "12cqw" }}>
            <svg className="fade" style={{ width: "30cqw", ...at(0, 0.6) }} viewBox="0 0 120 130" aria-label={ini(core.bride) + " " + ini(core.groom)}>
              <defs>
                <linearGradient id="clGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6E4A14" /><stop offset=".25" stopColor="#C99C48" /><stop offset=".45" stopColor="#F3DC9A" /><stop offset=".62" stopColor="#B9852F" /><stop offset="1" stopColor="#74501A" />
                </linearGradient>
                <filter id="clBevel" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" />
                  <feSpecularLighting in="b" surfaceScale="4" specularConstant="1.1" specularExponent="16" lightingColor="#fff8e0" result="s"><feDistantLight azimuth="225" elevation="42" /></feSpecularLighting>
                  <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
                  <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".75" />
                </filter>
              </defs>
              <text x="14" y="70" fontFamily="var(--iv-display), serif" fontWeight={600} fontSize="80" fill="url(#clGold)" stroke="url(#clGold)" strokeWidth="1.4" filter="url(#clBevel)">{ini(core.bride)}</text>
              <text x="38" y="120" fontFamily="var(--iv-display), serif" fontWeight={600} fontSize="80" fill="url(#clGold)" stroke="url(#clGold)" strokeWidth="1.4" filter="url(#clBevel)">{ini(core.groom)}</text>
            </svg>
            <h1 className="script write" style={{ fontSize: core.couple.length > 16 ? "11cqw" : "13cqw", whiteSpace: "nowrap", marginTop: "6cqw", ...at(0.15, 1.7) }}>
              {core.bride} &amp; {core.groom}
            </h1>
            {s && (
              <p className="caps fade" style={{ fontSize: "4.5cqw", lineHeight: 1.8, marginTop: "5cqw", ...at(0, 0.6) }}>
                {p2(s.getDate())} tháng {MONTH[s.getMonth()]}
                <br />
                {s.getFullYear()}
              </p>
            )}
            <p className="caps fade" style={{ position: "absolute", left: 0, right: 0, bottom: "calc(var(--off) + 4cqw)", fontSize: "3cqw", letterSpacing: ".24em", color: C.muted, fontWeight: 500, ...at(2) }}>
              <span className="hint">Cuộn xuống</span>
            </p>
          </Scene>

          {/* invitation and families */}
          <Scene kind="bottom" bg="bg-bottom.webp">
            <p className="script fade" style={{ fontSize: "10cqw", color: C.goldDark, ...at(0) }}>Trân trọng kính mời</p>
            <p className="caps fade" style={{ fontSize: "5cqw", letterSpacing: ".14em", color: C.ink, ...at(0.3) }}>{core.guest.name}</p>
            <p className="body fade" style={{ fontSize: "4.6cqw", lineHeight: 1.6, fontStyle: "italic", marginTop: "5cqw", ...at(0.6) }}>{core.message}</p>
            {hasFamilies && (
              <div className="fade" style={{ display: "grid", gridTemplateColumns: "1fr 1px 1fr", gap: "4cqw", width: "100%", marginTop: "7cqw", ...at(0.9) }}>
                {[
                  { k: "Nhà gái", v: core.event.bride_family, role: "Con gái", name: core.event.bride_full_name || core.bride },
                  null,
                  { k: "Nhà trai", v: core.event.groom_family, role: "Con trai", name: core.event.groom_full_name || core.groom },
                ].map((f, i) =>
                  f ? (
                    <div key={i}>
                      <p className="caps" style={{ fontSize: "3.2cqw", color: C.goldDark, letterSpacing: ".26em" }}>{f.k}</p>
                      <p style={{ fontSize: "4cqw", lineHeight: 1.6, marginTop: "2cqw", whiteSpace: "pre-line", color: C.soft }}>{f.v}</p>
                      {f.name && (
                        <>
                          <p style={{ fontSize: "3.4cqw", fontStyle: "italic", color: C.muted, marginTop: "3cqw" }}>{f.role}</p>
                          <p className="script" style={{ fontSize: "7cqw", marginTop: "1cqw" }}>{f.name}</p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div key={i} style={{ background: `linear-gradient(transparent, ${C.line}, transparent)` }} />
                  )
                )}
              </div>
            )}
          </Scene>

          {/* venue */}
          <Scene bg="bg-venue.webp" style={{ ["--h" as any]: "89.6cqw" } as React.CSSProperties} inner={{ ["--pt" as any]: "calc(var(--off) + 30cqw)", ["--pb" as any]: "calc(var(--off) + 32cqw)", ["--gap" as any]: "2.4cqw" }}>
            <Spell text="Địa điểm" className="cl-title" at={0.15} />
            <img className="gold-in" src={ART + "art-venue.webp"} alt="" style={{ width: "60cqw", marginTop: "4cqw", ...at(0.2) }} />
            <p className="caps fade" style={{ fontSize: "4.8cqw", letterSpacing: ".05em", marginTop: "4cqw", ...at(0.5) }}>{core.event.venue_name || "Đang cập nhật địa điểm"}</p>
            {s && (
              <p className="body fade" style={{ fontSize: "4.2cqw", ...at(0.7) }}>
                {p2(s.getHours())}:{p2(s.getMinutes())} · {weekday(s)}, {p2(s.getDate())}.{p2(s.getMonth() + 1)}.{s.getFullYear()}
                <br />
                <i style={{ color: C.muted }}>{lunarLine(s)}</i>
              </p>
            )}
            {core.event.venue_address && (
              <p className="body" style={{ fontSize: "4.1cqw", lineHeight: 1.5 }}>
                <span className="type" style={at(1)}>{core.event.venue_address}</span>
              </p>
            )}
            <div className="fade" style={{ display: "flex", gap: "2.6cqw", justifyContent: "center", marginTop: "5cqw", ...at(1.4) }}>
              {core.mapUrl && <a className="btn" href={core.mapUrl} target="_blank" rel="noreferrer">Chỉ đường</a>}
              {s && <a className="btn" href={googleCalendarUrl(s, `Đám cưới ${core.couple}`, core.mapQuery)} target="_blank" rel="noreferrer">Lưu vào lịch</a>}
            </div>
          </Scene>

          {/* ceremonies */}
          {core.ceremonies.length > 0 && (
            <Scene kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <Spell text="Các nghi lễ" className="cl-title" />
              <div className="det body" style={{ marginTop: "6cqw" }}>
                {core.ceremonies.map((c, i) => {
                  const d = c.date ? new Date(`${c.date}T${c.time || "00:00"}:00`) : null
                  const q = [c.place, c.address].filter(Boolean).join(", ")
                  return (
                    <div key={i} className="fade" style={at(0.4 + i * 0.2)}>
                      <h4>{c.name}</h4>
                      <p>
                        {[c.time, d ? `${weekday(d)} ${p2(d.getDate())}.${p2(d.getMonth() + 1)}` : ""].filter(Boolean).join(" · ")}
                        {q && <><br />{q}</>}
                      </p>
                      {q && (
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer" style={{ fontSize: "3.4cqw", color: C.goldDark, textDecoration: "underline", textUnderlineOffset: 4 }}>
                          Chỉ đường
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </Scene>
          )}

          {/* programme */}
          {core.timeline.length > 0 && (
            <Scene kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <h2 className="script write cl-title" style={at(0, 1.4)}>Chương trình</h2>
              <div className="tl" style={{ marginTop: "7cqw" }}>
                {core.timeline.map((it: any, i: number) => (
                  <div key={i} className={"ev fade " + (i % 2 ? "l" : "r") + (i === core.timeline.length - 1 ? " end" : "")} style={at(1.3 + i * 0.12)}>
                    {it.time}
                    <small>{it.title}</small>
                    {it.note && <em>{it.note}</em>}
                  </div>
                ))}
              </div>
            </Scene>
          )}

          {/* dress code */}
          {(core.dressCode || core.dressColors.length > 0) && (
            <Scene kind="bottom" bg="bg-bottom.webp">
              <img className="gold-in" src={ART + "art-dress.webp"} alt="" style={{ width: "46cqw" }} />
              <h2 className="script write" style={{ fontSize: "15cqw", marginTop: "6cqw", ...at(0.35, 1.1) }}>Trang phục</h2>
              {core.dressCode && <p className="fade" style={{ fontSize: "5cqw", color: C.ink, lineHeight: 1.45, ...at(0.2) }}>{core.dressCode}</p>}
              {core.dressColors.length > 0 && (
                <div className="fade" style={{ display: "flex", gap: "3.6cqw", justifyContent: "center", marginTop: "5cqw", ...at(0.6) }}>
                  {core.dressColors.map((c) => (
                    <span key={c} style={{ width: "10cqw", height: "10cqw", borderRadius: "50%", background: c, boxShadow: `inset 0 4px 8px rgba(255,255,255,.45), inset 0 -4px 8px rgba(0,0,0,.08), 0 0 0 3px ${C.paper}, 0 0 0 4px ${C.line}` }} />
                  ))}
                </div>
              )}
            </Scene>
          )}

          {/* story */}
          {(core.story || core.milestones.length > 0) && (
            <Scene kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <Spell text="Chuyện của chúng mình" className="cl-title" />
              {core.story && <p className="body fade" style={{ fontSize: "4.5cqw", lineHeight: 1.65, fontStyle: "italic", marginTop: "5cqw", whiteSpace: "pre-line", ...at(0.6) }}>{core.story}</p>}
              {core.milestones.length > 0 && (
                <div className="fade" style={{ width: "100%", textAlign: "left", marginTop: "6cqw", ...at(0.9) }}>
                  <Milestones items={core.milestones} />
                </div>
              )}
            </Scene>
          )}

          {/* details from the FAQ */}
          {core.faq.length > 0 && (
            <Scene kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <Spell text="Thông tin" className="cl-title" />
              <div className="det body" style={{ marginTop: "6cqw" }}>
                {core.faq.map((f, i) => (
                  <div key={i} className="fade" style={at(0.5 + i * 0.25)}>
                    <h4>{f.q}</h4>
                    <p>{f.a}</p>
                  </div>
                ))}
              </div>
            </Scene>
          )}

          {/* album */}
          {album.length > 0 && (
            <Scene kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <Spell text="Khoảnh khắc" className="cl-title" />
              <div className="fade" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.4cqw", width: "100%", marginTop: "6cqw", ...at(0.4) }}>
                {album.map((u, i) => (
                  <button key={u} type="button" onClick={() => setViewer(g.indexOf(u))} aria-label="Xem ảnh" style={{ gridColumn: i % 3 === 0 ? "span 2" : undefined, aspectRatio: i % 3 === 0 ? "4/3" : "3/4", overflow: "hidden", display: "block", boxShadow: "0 0 0 1px rgba(185,138,60,.3)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(.92) brightness(1.03)" }} />
                  </button>
                ))}
              </div>
            </Scene>
          )}

          {/* RSVP: the oval wreath, then the form */}
          <Scene id="rsvp" bg="bg-rsvp.webp" style={{ ["--h" as any]: "89.6cqw" } as React.CSSProperties} inner={{ ["--pt" as any]: "calc(var(--off) + 36cqw)", ["--pb" as any]: "calc(var(--off) + 34cqw)", ["--px" as any]: "17cqw", ["--gap" as any]: "2.4cqw" }}>
            <img className="gold-in" src={ART + "art-rsvp.webp"} alt="" style={{ width: "26cqw" }} />
            <h2 className="script write" style={{ fontSize: "12cqw", ...at(0.3, 1.2) }}>Hồi âm</h2>
            <p className="body fade" style={{ fontSize: "4.1cqw", lineHeight: 1.5, ...at(0.6) }}>Sự có mặt của bạn là niềm vui của chúng mình. Bạn xác nhận giúp nhé!</p>
            <p className="script fade" style={{ fontSize: "7cqw", color: "#47423E", ...at(0.9) }}>{core.guest.name}</p>
          </Scene>
          <Scene kind="plain" inner={{ ["--pt" as any]: "4cqw", ["--pb" as any]: "14cqw", justifyContent: "flex-start" }}>
            <div className="card fade" style={at(0.1)}>
              <RsvpForm core={core} tone={tone} button="rounded-none" />
            </div>
          </Scene>

          {/* wishes */}
          <Scene id="wishes" kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
            <Spell text="Gửi lời chúc" className="cl-title" />
            <div className="fade" style={{ width: "100%", marginTop: "6cqw", ...at(0.4) }}>
              <Guestbook code={core.guest.code} guestName={core.guest.name} preview={core.preview} />
            </div>
          </Scene>

          {/* video */}
          {video && (
            <Scene kind="plain">
              <h2 className="script write cl-title" style={at(0, 1.2)}>Thước phim</h2>
              <div className="fade" style={{ width: "100%", aspectRatio: "16/9", overflow: "hidden", boxShadow: "0 0 0 1px rgba(185,138,60,.35)", marginTop: "6cqw", ...at(0.3) }}>
                {video.kind === "iframe" ? (
                  <iframe src={video.src} title="Video cưới" style={{ width: "100%", height: "100%" }} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                ) : video.kind === "file" ? (
                  <video src={video.src} controls playsInline style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000" }} />
                ) : (
                  <a href={video.src} target="_blank" rel="noreferrer" className="btn" style={{ marginTop: "20cqw" }}>Mở video</a>
                )}
              </div>
            </Scene>
          )}

          {/* gifts */}
          {(core.gifts.length > 0 || core.giftQr) && (
            <Scene id="gifts" kind="bottom" bg="bg-bottom.webp" inner={{ justifyContent: "flex-start" }}>
              <Spell text="Mừng cưới" className="cl-title" at={0.2} />
              <img className="gold-in" src={ART + "art-gifts.webp"} alt="" style={{ width: "56cqw", marginTop: "5cqw", ...at(0.1) }} />
              <p className="body fade" style={{ fontSize: "4.4cqw", lineHeight: 1.45, marginTop: "5cqw", ...at(0.8) }}>Sự hiện diện của bạn là món quà quý nhất. Nếu muốn gửi quà mừng, thông tin ở ngay bên dưới.</p>
              <div className="fade" style={{ width: "100%", marginTop: "5cqw", ...at(1.1) }}>
                <GiftAccounts accounts={core.gifts} fallbackQr={core.giftQr} />
              </div>
            </Scene>
          )}

          {/* closing */}
          <Scene kind="bottom" bg="bg-bottom.webp" inner={{ ["--pt" as any]: "8cqw", justifyContent: "flex-start" }}>
            {closing && (
              <div className="photo fade" style={at(0, 0.9)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={closing} alt="" />
              </div>
            )}
            {s && (
              <p className="write" style={{ fontFamily: "var(--iv-caps), serif", fontWeight: 600, fontSize: "11cqw", letterSpacing: ".03em", marginTop: closing ? "-5cqw" : "10cqw", ...at(0.4, 0.9) }}>
                <b className="goldtext">{p2(s.getDate())}.{p2(s.getMonth() + 1)}.{s.getFullYear()}</b>
              </p>
            )}
            <p className="fade" style={{ fontSize: "4.8cqw", color: "#2F2B28", ...at(1.3) }}>Rất mong được đón bạn trong ngày vui!</p>
            <h2 className="script write" style={{ fontSize: core.couple.length > 16 ? "11cqw" : "13cqw", whiteSpace: "nowrap", marginTop: "4cqw", ...at(1.7, 1.7) }}>
              {core.bride} &amp; {core.groom}
            </h2>
          </Scene>
        </div>
      </div>
      {core.musicUrl && opened && <MusicToggle src={core.musicUrl} start={opened} />}
      {opened && <ActionBar core={core} accent={C.ink} onAccent="#F4F1EC" ink={C.ink} ground="rgba(236,235,231,.92)" />}
      {viewer !== null && <Lightbox photos={g} index={viewer} onClose={() => setViewer(null)} onIndex={setViewer} />}
    </PaletteProvider>
  )
}

/** Still cover for the template picker */
export function CallaThumb({ event }: { event: any }) {
  const bride = event.bride_name || "", groom = event.groom_name || ""
  const s = eventStart(event.event_date, event.event_time)
  return (
    <div className="cl" style={{ position: "relative", width: "100%", aspectRatio: "390/844", background: `url(${ART}bg-cover.webp) center/100% auto no-repeat, ${C.paper}`, containerType: "inline-size" }}>
      <style>{CSS}</style>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <p style={{ fontFamily: "var(--iv-display), serif", fontWeight: 600, fontSize: "18cqw", lineHeight: 1 }}>
          <span className="goldtext">{ini(bride)}{ini(groom)}</span>
        </p>
        <p className="script" style={{ fontSize: "12cqw", marginTop: "6cqw", whiteSpace: "nowrap" }}>{bride} &amp; {groom}</p>
        {s && <p className="caps" style={{ fontSize: "4.2cqw", marginTop: "5cqw" }}>{p2(s.getDate())} · {p2(s.getMonth() + 1)} · {s.getFullYear()}</p>}
      </div>
    </div>
  )
}
