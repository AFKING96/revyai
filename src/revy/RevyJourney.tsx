import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Revy, { getRevy } from './Revy'
import { sfx } from './sfx'
import { explain, pointAt, presentOpen, REST_L, REST_R, setFace, walkFrame, wave, wonder, type Rig } from './revyAnim'
import { SCROLL_PATH_IDS } from '@/components/scroll-path/ScrollPath'

/* ------------------------------------------------------------------ */
/* Revy walks the site's own road (the SVG path drawn by ScrollPath).   */
/* The stops follow the storyboard:                                     */
/* 03 welcome (hero) · 04 who is Revy · 05 our services · 06 contact us */
/* Each stop: what he says (lines at times), his pose, and props that    */
/* pop up around him (a "?" bubble, a lightbulb, service icons...).      */
/* ------------------------------------------------------------------ */
type PropCtx = { layer: HTMLElement; r: Rig; at: () => { x: number; y: number } }
type Stop = { say: [number, string][]; pose: (r: Rig, c: PropCtx) => gsap.core.Timeline; props?: (c: PropCtx) => gsap.core.Timeline }

const svgIcon = (inner: string, cls: string) => {
  const el = document.createElement('div')
  el.className = cls
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-full w-full">${inner}</svg>`
  return el
}
const ICONS = {
  flask: '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
  hospital: '<path d="M4 21V7l8-4 8 4v14"/><path d="M12 8v5M9.5 10.5h5"/><path d="M9 21v-4h6v4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 9v6M9 12h6"/>',
  store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 11v10h14V11"/><path d="M10 21v-5h4v5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  cursor: '<path d="M5 3l14 7-6 2-2 6z" fill="#fff"/>',
}

const STOPS: Record<string, Stop> = {
  // Statistics: he shows the numbers, which pop up next to him one by one
  stats: {
    say: [[0, 'أرقامنا بتتكلم: +50 فرع و+15 معمل، ورضا عملاء 98%']],
    pose: (r) => explain(r),
    props: ({ layer, at }) => {
      const onRight = at().x > window.innerWidth / 2
      const row = document.createElement('div')
      row.className = 'absolute top-[18%] flex flex-col gap-1.5 ' + (onRight ? 'right-[96%] items-end' : 'left-[96%] items-start')
      const chips = ['+50 فرع', '+15 معمل', '98% رضا', '24/7 دعم'].map((t) => {
        const c = document.createElement('div')
        c.className = 'whitespace-nowrap rounded-full border border-[#d9ccf5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#6E02CC] shadow-soft md:text-[12px]'
        c.dir = 'rtl'; c.textContent = t
        return c
      })
      row.append(...chips)
      // on phones the numbers are right next to him, so they just light up; no extra chips
      if (window.innerWidth >= 768) layer.append(row)
      const items = [...document.querySelectorAll<HTMLElement>('#statistics .warm-paper-surface > *')]
      const tl = gsap.timeline()
      chips.forEach((c, i) => {
        tl.fromTo(c, { scale: 0, opacity: 0, x: onRight ? 16 : -16 }, { scale: 1, opacity: 1, x: 0, duration: 0.3, ease: 'back.out(2.6)' }, 0.25 + i * 0.32)
          .call(() => sfx.pop(), [], 0.25 + i * 0.32)
        const it = items[i]
        if (it) tl.to(it, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.25 + i * 0.32)
      })
      return tl
    },
  },
  // How it works: three steps, he counts them on his fingers and each step lights up
  how: {
    say: [[0, '3 خطوات بس: أستقبل الرسالة، أفهم الطلب، وأرد فورًا']],
    pose: (r) => explain(r),
    props: ({ layer, at }) => {
      const onRight = at().x > window.innerWidth / 2
      const row = document.createElement('div')
      row.className = 'absolute top-[8%] flex gap-1.5 ' + (onRight ? 'right-[92%]' : 'left-[92%]')
      const nums = ['1', '2', '3'].map((n) => {
        const c = document.createElement('div')
        c.className = 'grid h-8 w-8 place-items-center rounded-full bg-gradient-to-b from-[#8b3cf0] to-[#6E02CC] text-[14px] font-extrabold text-white shadow-soft md:h-9 md:w-9'
        c.textContent = n
        return c
      })
      row.append(...nums)
      layer.append(row)
      const steps = [...document.querySelectorAll<HTMLElement>('#how-it-works h3')].map((h) => h.parentElement!).filter(Boolean)
      const tl = gsap.timeline()
      nums.forEach((c, i) => {
        tl.fromTo(c, { scale: 0, y: 10 }, { scale: 1, y: 0, duration: 0.3, ease: 'back.out(3)' }, 0.25 + i * 0.5)
          .call(() => sfx.pop(), [], 0.25 + i * 0.5)
        const st = steps[i]
        if (st) tl.to(st, { y: -6, scale: 1.05, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.25 + i * 0.5)
      })
      return tl
    },
  },
  // 03 Hero welcome: waves
  hello: { say: [[0, 'أهلاً بك في REVY AI!\u200F']], pose: (r) => wave(r) },
  // 04 Who is Revy: wonders "?", then a lightbulb moment and his ID card
  whatis: {
    say: [[0, 'مين ريفي؟'], [1.5, 'أنا ريفي، مساعدك الذكي.. برد على عملائك وأحجز مواعيدهم 24 ساعة']],
    pose: (r) => gsap.timeline().add(wonder(r), 0).add(explain(r), 1.5),
    props: ({ layer, at }) => {
      const onRight = at().x > window.innerWidth / 2 // put the props on the side with room
      const q = document.createElement('div')
      q.className = 'absolute -top-[16%] ' + (onRight ? 'left-[-18%]' : 'right-[-18%]') + ' grid h-10 w-10 place-items-center rounded-full border-2 border-[#16132e] bg-white text-[22px] font-extrabold text-brand-600 shadow-soft md:h-12 md:w-12'
      q.textContent = '?'
      const bulb = svgIcon(ICONS.bulb, 'absolute -top-[20%] ' + (onRight ? 'left-[-16%]' : 'right-[-16%]') + ' h-10 w-10 rounded-full bg-[#fff6c2] p-1.5 text-[#e2a400] shadow-soft md:h-12 md:w-12')
      const card = document.createElement('div')
      card.className = 'absolute top-[16%] ' + (onRight ? 'right-[104%]' : 'left-[104%]') + ' w-[118px] rounded-xl border border-[#cfe4ff] bg-white/95 p-2 shadow-soft md:w-[140px]'
      card.innerHTML = '<div class="flex items-center gap-2" dir="rtl"><span class="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] text-[11px] font-extrabold text-white">AI</span><div class="flex-1"><div class="text-[11px] font-extrabold text-ink">ريفي</div><div class="text-[9px] text-[#4c4868]">مساعد ذكي · 24/7</div></div></div><div class="mt-1.5 h-1.5 w-4/5 rounded-full bg-[#e6eefc]"></div><div class="mt-1 h-1.5 w-3/5 rounded-full bg-[#e6eefc]"></div>'
      layer.append(q, bulb, card)
      return gsap.timeline({ onComplete: () => undefined })
        .fromTo(q, { scale: 0, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.35, ease: 'back.out(3)' }, 0.1)
        .to(q, { y: -6, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.45)
        .to(q, { scale: 0, duration: 0.2 }, 1.45)
        .fromTo(bulb, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 1.5)
        .to(bulb, { boxShadow: '0 0 24px 8px rgba(255,214,0,.55)', duration: 0.3, yoyo: true, repeat: 3 }, 1.8)
        .fromTo(card, { scale: 0.4, opacity: 0, x: onRight ? 20 : -20 }, { scale: 1, opacity: 1, x: 0, duration: 0.45, ease: 'back.out(2)' }, 1.9)
        .to(bulb, { opacity: 0, scale: 0.6, duration: 0.25 }, 3.4)
    },
  },
  // 05 Our services: open arms, the services pop up one after another and the cards light up
  sectors: {
    say: [[0, 'إيه رأيك في خدماتنا؟']],
    pose: (r) => presentOpen(r),
    props: ({ layer, at }) => {
      const row = document.createElement('div')
      const x = at().x, W = window.innerWidth
      row.className = 'absolute top-[22%] grid grid-cols-2 gap-1.5 md:flex md:gap-2 ' + (x < W / 2 ? 'left-[96%]' : 'right-[96%]')
      const items = (['flask', 'hospital', 'shield', 'store'] as const).map((k, i) =>
        svgIcon(ICONS[k], `h-9 w-9 rounded-xl p-1.5 text-white shadow-soft md:h-11 md:w-11 ${['bg-gradient-to-b from-[#a78bfa] to-[#7c3aed]', 'bg-gradient-to-b from-[#60a5fa] to-[#2563eb]', 'bg-gradient-to-b from-[#2dd4bf] to-[#0891b2]', 'bg-gradient-to-b from-[#c084fc] to-[#9333ea]'][i]}`))
      row.append(...items)
      layer.append(row)
      const cards = [...document.querySelectorAll<HTMLElement>('#services article')]
      const tl = gsap.timeline()
      items.forEach((it, i) => {
        tl.fromTo(it, { scale: 0, y: 14, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.35, ease: 'back.out(3)' }, 0.2 + i * 0.4)
          .call(() => sfx.pop(), [], 0.2 + i * 0.4)
        const c = cards[i]
        if (c) tl.to(c, { y: -10, scale: 1.03, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1 }, 0.2 + i * 0.4)
      })
      return tl
    },
  },
  // 06 Contact us: winks and points at the button, a cursor taps it
  cta: {
    say: [[0, 'جاهز تبدأ؟ اضغط هنا وتواصل معنا']],
    pose: (r, c) => {
      const btn = document.querySelector<HTMLElement>('#final-cta button:last-of-type')
      const bx = btn ? btn.getBoundingClientRect().left + btn.offsetWidth / 2 + window.scrollX : 0
      return pointAt(r, bx < c.at().x ? -1 : 1)
    },
    props: () => {
      const btn = document.querySelector<HTMLElement>('#final-cta button:last-of-type')
      if (!btn) return gsap.timeline()
      const cur = svgIcon(ICONS.cursor, 'pointer-events-none absolute z-20 h-8 w-8 text-ink drop-shadow')
      const ring = document.createElement('i')
      ring.className = 'pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-lime'
      btn.style.position = 'relative'
      btn.append(cur, ring)
      Object.assign(cur.style, { right: '-6px', bottom: '-18px' })
      return gsap.timeline({ onComplete: () => { cur.remove(); ring.remove() } })
        .fromTo(cur, { x: 60, y: 50, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.3)
        .to(btn, { scale: 0.94, duration: 0.1, yoyo: true, repeat: 1 }, 0.95)
        .fromTo(ring, { scale: 0.3, opacity: 1 }, { scale: 2.2, opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.95)
        .to(btn, { boxShadow: '0 0 0 6px rgba(220,245,49,.65)', duration: 0.35, yoyo: true, repeat: 3 }, 1.0)
        .to(cur, { opacity: 0, duration: 0.3 }, 2.6)
    },
  },
}

type Sample = { l: number; x: number; y: number; ymax: number }

type GeoStop = { key: string; x?: number; y: number; byY?: boolean }
type Geo = { d: string; track: string; lead: boolean; stops: GeoStop[] }

/** Read the road ScrollPath has drawn, and where Revy stops on it (one stop per section). */
function readRoad(): Geo | null {
  const path = (document.getElementById(SCROLL_PATH_IDS.desktop) || document.getElementById(SCROLL_PATH_IDS.mobile)) as SVGPathElement | null
  const box = document.querySelector('[data-scroll-path-container]')
  const d = path?.getAttribute('d')
  if (!path || !box || !d) return null
  const top0 = box.getBoundingClientRect().top
  const cps = [...box.querySelectorAll('circle')].map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')) }))
  const sec = (id: string) => { const r = document.getElementById(id)?.getBoundingClientRect(); return r ? { top: r.top - top0, h: r.height } : null }
  const how = sec('how-it-works')
  const desktop = cps.length >= 7
  // ScrollPath's checkpoints: desktop [hero, stats, about, about-bottom, services, before steps, before CTA],
  // tablet and phone [hero, stats, about, services, before CTA]
  const at = (i: number) => cps[Math.min(i, cps.length - 1)]
  const stops: GeoStop[] = [
    { key: 'hello', ...at(0) },
    { key: 'stats', ...at(1) },
    { key: 'whatis', ...at(2) },
    { key: 'sectors', ...at(desktop ? 4 : 3) },
    desktop ? { key: 'how', ...at(5) } : { key: 'how', y: how ? how.top + how.h * 0.3 : at(3).y + 400, byY: true },
    { key: 'cta', ...at(cps.length - 1) },
  ]
  const start = path.getPointAtLength(0)
  // He starts at the beginning of the road. Only when that is below the first screen does he
  // walk in from just above it (this lead-in is part of his track but is not drawn).
  const lead = start.y > window.innerHeight * 0.97
  let track = d
  if (lead) {
    const ly = window.innerHeight * 0.88
    track = `M${start.x.toFixed(1)} ${ly.toFixed(1)} L${start.x.toFixed(1)} ${start.y.toFixed(1)} ` + d.replace(/^M[^C]*/, '')
  }
  return { d, track, lead, stops }
}

export default function RevyJourney({ introDone }: { introDone: boolean }) {
  const [geo, setGeo] = useState<Geo | null>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<SVGPathElement>(null)
  const walkerRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const bubbleWrap = useRef<HTMLDivElement>(null)
  const propsRef = useRef<HTMLDivElement>(null)
  const bubbleText = useRef<HTMLSpanElement>(null)
  const introRef = useRef(introDone)
  introRef.current = introDone

  // 1) follow the road whenever ScrollPath redraws it (resize, fonts, lazy sections)
  useEffect(() => {
    let last = ''
    const sync = () => {
      const g = readRoad()
      if (!g) return
      const key = g.track + JSON.stringify(g.stops)
      if (key !== last) { last = key; setGeo(g) }
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['d', 'cx', 'cy'] })
    window.addEventListener('resize', sync)
    return () => { mo.disconnect(); window.removeEventListener('resize', sync) }
  }, [])

  // 2) walk Revy along the road as the page scrolls
  useEffect(() => {
    const path = trackRef.current, walker = walkerRef.current, layer = layerRef.current
    const h = getRevy(walker)
    if (!geo || !path || !walker || !layer || !h) return
    const r = h.rig
    const total = path.getTotalLength()
    const STEP = 4
    const samples: Sample[] = []
    let ymax = -Infinity
    for (let l = 0; l <= total; l += STEP) {
      const p = path.getPointAtLength(l)
      ymax = Math.max(ymax, p.y)
      samples.push({ l, x: p.x, y: p.y, ymax })
    }
    const at = (l: number) => {
      const i = Math.min(samples.length - 1, Math.max(0, Math.floor(l / STEP)))
      const a = samples[i], b = samples[Math.min(samples.length - 1, i + 1)]
      const t = (l - a.l) / STEP
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    }
    // length where the road first reaches a given height (keeps Revy in view)
    const lengthAtY = (y: number) => {
      let lo = 0, hi = samples.length - 1
      if (y <= samples[0].ymax) return 0
      if (y >= samples[hi].ymax) return total
      while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m].ymax < y) lo = m + 1; else hi = m }
      return samples[lo].l
    }
    const nearestLength = (p: { x: number; y: number }) => {
      let best = 0, bd = Infinity
      for (const s of samples) { const d = (s.x - p.x) ** 2 + (s.y - p.y) ** 2; if (d < bd) { bd = d; best = s.l } }
      return best
    }
    const stops = geo.stops.map((s) => ({ key: s.key, l: s.byY || s.x == null ? lengthAtY(s.y) : nearestLength({ x: s.x, y: s.y }) })).sort((a, b) => a.l - b.l)
    // the welcome is where he starts, in view (on phones that is the lead-in)
    const hello = stops.find((s) => s.key === 'hello')
    if (hello) hello.l = 0

    const mobile = () => window.innerWidth < 768
    const y0 = samples[0].y, yN = samples[samples.length - 1].ymax
    // Some previews show the page in a frame as tall as the page itself, so the page never scrolls
    // inside it. Then strips across the page tell us which part of it is on the screen.
    const N = 48
    const vis = new Set<number>()
    const strips: HTMLElement[] = []
    for (let i = 0; i < N; i++) {
      const s = document.createElement('i')
      s.setAttribute('aria-hidden', 'true')
      Object.assign(s.style, { position: 'absolute', left: '0', width: '1px', top: (i / N) * 100 + '%', height: 100 / N + '%', pointerEvents: 'none' })
      layer.appendChild(s); strips.push(s)
    }
    const io = new IntersectionObserver((es) => {
      for (const e of es) { const k = strips.indexOf(e.target as HTMLElement); if (e.isIntersecting) vis.add(k); else vis.delete(k) }
    })
    strips.forEach((s) => io.observe(s))
    // sizes read once and on resize, never inside the frame loop (reading them there makes the browser
    // redo the page layout every frame, which is what made scrolling stutter)
    const sz = { docH: 0, vh: 0, layerH: 0, layerW: 0, w: 0, h: 0, bw: 0, bh: 0 }
    const measure = () => {
      sz.docH = document.documentElement.scrollHeight; sz.vh = window.innerHeight
      sz.layerH = layer.offsetHeight; sz.layerW = layer.offsetWidth
      sz.w = walker.offsetWidth; sz.h = walker.offsetHeight
    }
    measure()
    const ro = new ResizeObserver(() => { measure(); placeLater() })
    let placeLater = () => {}
    ro.observe(document.body); ro.observe(layer); ro.observe(walker)
    window.addEventListener('resize', measure)
    const framed = () => sz.docH - sz.vh < 40 && sz.layerH > window.screen.height * 1.2
    // scroll progress -> height on the road: top of the page = first checkpoint, bottom = last one
    const target = () => {
      const max = sz.docH - sz.vh
      let f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (framed() && vis.size) {
        const lo = Math.min(...vis), hi = Math.max(...vis)
        const shown = (hi - lo + 1) / N
        f = shown >= 1 ? 0 : Math.min(1, Math.max(0, (lo / N) / (1 - shown)))
      }
      let l = lengthAtY(y0 + (yN - y0) * f)
      for (const s of stops) if (Math.abs(l - s.l) < (mobile() ? 150 : 110)) { l = s.l; break } // stop on the dot
      return l
    }

    let cur = target(), phase = 0, amount = 0, lean = 0, posing: string | null = null
    if (location.search.includes('debug')) (window as any).__road = () => JSON.stringify({ cur: Math.round(cur), goal: Math.round(target()), stops: stops.map((s) => s.key + ':' + Math.round(s.l)), total: Math.round(total), sy: Math.round(window.scrollY), posing, amount: amount.toFixed(2) })
    let pose: gsap.core.Timeline | null = null
    let propTl: gsap.core.Timeline | null = null
    const clearProps = () => { propsRef.current?.replaceChildren() }
    const bubble = bubbleRef.current!, btext = bubbleText.current!

    const place = () => {
      const p = at(cur)
      const w = sz.w, hh = sz.h, W = sz.layerW
      // his feet stay on the road; near the screen edge he may stick out a little, but most of him shows
      const wx = Math.min(Math.max(p.x, w * 0.3), W - w * 0.3)
      walker.style.transform = `translate3d(${wx - w / 2}px, ${p.y - hh * 0.955}px, 0)`
      if (propsRef.current) propsRef.current.style.transform = walker.style.transform
      const bw = sz.bw
      const bx = Math.min(Math.max(wx - bw / 2, 8), W - bw - 8)
      bubbleWrap.current!.style.transform = `translate3d(${bx}px, ${p.y - hh * 0.85 - sz.bh - 10}px, 0)`
      bubble.style.setProperty('--tail', `${Math.min(Math.max(wx - bx - 8, 16), bw - 30)}px`)
    }
    place()
    placeLater = place

    const showBubble = (text: string) => {
      btext.textContent = text
      sz.bw = bubble.offsetWidth; sz.bh = bubble.offsetHeight // measured once per line, not per frame
      place()
      gsap.fromTo(bubble, { autoAlpha: 0, scale: 0.6, y: 10 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(2.2)', overwrite: true })
    }
    const hideBubble = () => gsap.to(bubble, { autoAlpha: 0, scale: 0.8, duration: 0.18, overwrite: true })

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(dtMs, 100) / 16.67
      const goal = target()
      const diff = goal - cur
      // walk at a steady pace; speed up only when far behind, so he never drops off the screen
      const far = Math.abs(diff) > sz.vh * 0.45
      const pace = far ? Math.max(9, Math.abs(diff) * 0.07) : Math.min(7.5, Math.max(1.6, Math.abs(diff) * 0.06))
      const step = Math.sign(diff) * Math.min(Math.abs(diff), pace * dt)
      const prev = at(cur)
      cur += step
      const now = at(cur)
      const speed = Math.abs(step) / dt
      amount += (Math.min(1, speed / 3) - amount) * 0.16
      const before = Math.floor(phase / Math.PI)
      phase += Math.min(Math.abs(step) / 16, 0.32 * dt) // at most ~3 steps a second, however fast he moves
      if (Math.floor(phase / Math.PI) !== before && amount > 0.35 && introRef.current) sfx.step(Math.floor(phase / Math.PI) % 2)
      const dx = now.x - prev.x
      if (Math.abs(dx) > 0.15) lean += ((dx > 0 ? 1 : -1) - lean) * 0.15
      else lean += (0 - lean) * 0.05

      if (step !== 0 || amount > 0.002 || Math.abs(lean) > 0.002) { walkFrame(r, phase, amount, lean * amount, !posing); place() }

      if (!introRef.current) return
      const here = stops.find((s) => Math.abs(cur - s.l) < 10 && STOPS[s.key])
      if (here && amount < 0.25 && posing !== here.key) {
        pose?.kill(); propTl?.kill(); clearProps()
        posing = here.key
        const st = STOPS[posing]
        const c: PropCtx = { layer: propsRef.current!, r, at: () => at(cur) }
        pose = gsap.timeline()
        st.say.forEach(([t, line]) => pose!.call(() => { showBubble(line); sfx.blip() }, [], t))
        pose.add(st.pose(r, c), 0)
        propTl = st.props ? st.props(c) : null
      } else if (posing && (!here || here.key !== posing) && amount > 0.3) {
        pose?.kill(); pose = null
        propTl?.kill(); propTl = null; clearProps()
        posing = null
        hideBubble()
        setFace(r, 'neutral')
        r.setHand('both', 'fist')
        gsap.killTweensOf(r.bend); gsap.to(r.bend, { L: 0, R: 0, duration: 0.3 })
        gsap.killTweensOf([r.armL.rotation, r.armR.rotation, r.head.rotation, r.face.rotation, r.root.position, r.root.rotation, r.shadow.scale])
        r.shadow.scale.set(1, 0.7, 1)
        r.root.position.y = 0
        gsap.to(r.head.rotation, { x: 0, y: 0, z: 0, duration: 0.3 })
        gsap.to(r.armL.rotation, { z: REST_L, duration: 0.3 })
        gsap.to(r.armR.rotation, { z: REST_R, duration: 0.3 })
      }
    }
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); pose?.kill(); propTl?.kill(); clearProps(); io.disconnect(); ro.disconnect(); window.removeEventListener('resize', measure); strips.forEach((s) => s.remove()) }
  }, [geo])

  // show the walker once the intro has handed over to him
  useEffect(() => {
    if (!walkerRef.current) return
    gsap.to(walkerRef.current, { autoAlpha: introDone ? 1 : 0, duration: introDone ? 0.01 : 0 })
  }, [introDone])

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0" dir="ltr">
      {/* his track: the site's road, plus the phone lead-in; never drawn */}
      <svg className="pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-visible" aria-hidden>
        <path ref={trackRef} d={geo?.track ?? ''} fill="none" stroke="none" />
      </svg>
      <div ref={propsRef} className="pointer-events-none absolute left-0 top-0 aspect-[7/10] w-[104px] md:w-[120px]" />
      <div ref={walkerRef} data-walker {...(introDone ? {} : { "data-revy-paused": "" })} className="absolute left-0 top-0 w-[104px] opacity-0 will-change-transform md:w-[120px]">
        <Revy title="ريفي" />
      </div>
      {/* the wrapper is placed on the road; the bubble inside pops (GSAP owns its transform) */}
      <div ref={bubbleWrap} className="absolute left-0 top-0">
        <div ref={bubbleRef} className="bubble invisible relative opacity-0" dir="rtl" style={{ ['--tail' as any]: '50%', transformOrigin: '50% 100%' }}>
          <span ref={bubbleText} />
        </div>
      </div>
    </div>
  )
}
