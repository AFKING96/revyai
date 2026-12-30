import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ChevronUp } from 'lucide-react'
import Revy, { getRevy } from './Revy'
import { grabEdge, hop, rest, setFace, sitLedge, REST_L, REST_R } from './revyAnim'
import { sfx } from './sfx'
import SoundToggle from './SoundToggle'

/** Inside a frame that grows to the page's height (some previews do that), use the screen's height. */
export const viewH = () => (window.innerHeight > (window.screen?.height || 9999) * 1.4 ? window.screen.height : window.innerHeight)

/**
 * The opening scene (follows the character bible's story flow):
 * 1 Falling in  2 Landing  3 Standing up  4 Looking around
 * 5 Cleaning himself  6 "أنا جاهز!"  7 Grabbing the edge  8 Pulling the screen up
 * Then an arrow asks the visitor to swipe up. Swiping (or scrolling, a key, a tap on the arrow)
 * sends the screen away and Revy jumps onto the road, where the walker takes over.
 */
export default function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const marksEl = useRef<HTMLDivElement>(null)
  const fx = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLDivElement>(null)
  const edge = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLDivElement>(null)
  const pullFx = useRef<HTMLDivElement>(null)
  const ledge = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const h = getRevy(wrap.current)
    if (!h) { onDone(); return }   // no WebGL: skip the intro
    const r = h.rig
    const W = () => window.innerWidth
    const H = viewH
    const revyH = () => wrap.current!.offsetHeight
    // his raised fists sit at 60% of the canvas height; the canvas bottom is 4% below the screen
    const liftPx = () => revyH() * 0.56 + 2
    const body = document.body
    body.classList.add('intro-lock')
    
    window.scrollTo(0, 0)

    let ready = false   // waiting for the visitor to swipe
    let entering = false
    let lift = 0        // how far the screen is already pulled up (px)
    const holds: gsap.core.Tween[] = []
    let mainTl: gsap.core.Timeline | null = null

    const ctx = gsap.context(() => {
      /* --- helpers for little effects --- */
      const puff = (n: number, spread: number) => {
        for (let i = 0; i < n; i++) {
          const d = document.createElement('i')
          const s = 14 + Math.random() * 22
          d.className = 'absolute rounded-full bg-white border border-[#e4def0]'
          Object.assign(d.style, { width: s + 'px', height: s + 'px', left: '50%', bottom: '0', marginLeft: -s / 2 + 'px' })
          fx.current!.appendChild(d)
          const dir = i % 2 ? 1 : -1
          gsap.fromTo(d, { x: 0, y: 0, scale: 0.3, opacity: 1 }, {
            x: dir * (spread * (0.4 + Math.random() * 0.8)), y: -10 - Math.random() * 34, scale: 1.3, opacity: 0,
            duration: 0.7 + Math.random() * 0.4, ease: 'power2.out', onComplete: () => d.remove(),
          })
        }
      }
      const sparkles = () => {
        const spots = [[8, 18], [88, 12], [-4, 55], [98, 60], [50, -8]]
        spots.forEach(([x, y], i) => {
          const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          s.setAttribute('viewBox', '0 0 24 24')
          s.setAttribute('class', 'absolute w-6 h-6')
          s.innerHTML = '<path d="M12 1C12.8 8.5 15.5 11.2 23 12C15.5 12.8 12.8 15.5 12 23C11.2 15.5 8.5 12.8 1 12C8.5 11.2 11.2 8.5 12 1Z" fill="' + (i % 2 ? '#01C3C3' : '#dcf531') + '"/>'
          Object.assign(s.style, { left: x + '%', top: y + '%' })
          fx.current!.appendChild(s)
          gsap.fromTo(s, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.35, delay: i * 0.07, ease: 'back.out(3)', yoyo: true, repeat: 1, repeatDelay: 0.5, onComplete: () => s.remove() })
        })
      }

      /* --- the scene: storyboard 01 + 02 --- */
      // Where things sit, in screen px. Revy's feet are 4% above the bottom of his canvas and his
      // hips 72% down from its top (see the camera frame in revy3d/view.ts).
      const FEET = 0.955, HIPS = 0.745
      const yFor = (px: number, part: number) => px - part * revyH() + revyH() / 2 - H() / 2
      const groundY = () => H() * (W() < 768 ? 0.68 : 0.74)            // where he lands
      const ledgeY = () => Math.max(HIPS * revyH() + H() * 0.05, H() * 0.24) // top edge of the page he sits on
      const burst = () => { // yellow impact lines, like the storyboard
        const b = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        b.setAttribute('viewBox', '0 0 200 60'); b.setAttribute('class', 'absolute left-1/2 w-[120%] -translate-x-1/2')
        b.innerHTML = '<g stroke="#f5c400" stroke-width="6" stroke-linecap="round" fill="none"><path d="M18 46 L2 30"/><path d="M34 40 L26 16"/><path d="M182 46 L198 30"/><path d="M166 40 L174 16"/></g>'
        Object.assign(b.style, { bottom: '2%' })
        fx.current!.appendChild(b)
        gsap.fromTo(b, { scale: 0.4, opacity: 1 }, { scale: 1.15, opacity: 0, duration: 0.55, ease: 'power2.out', onComplete: () => b.remove() })
      }
      const wobble = () => { // little "balance" arcs while he rebounds
        const b = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        b.setAttribute('viewBox', '0 0 200 80'); b.setAttribute('class', 'absolute left-1/2 w-[110%] -translate-x-1/2')
        b.innerHTML = '<g stroke="#4f7dff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M16 60 Q6 40 16 20"/><path d="M30 54 Q22 40 30 26"/><path d="M184 60 Q194 40 184 20"/><path d="M170 54 Q178 40 170 26"/></g>'
        Object.assign(b.style, { bottom: '6%' })
        fx.current!.appendChild(b)
        gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.12, yoyo: true, repeat: 3, onComplete: () => b.remove() })
      }
      const dustSides = () => { // dust clouds puffing off both sides while he cleans himself
        for (let i = 0; i < 6; i++) {
          const d = document.createElement('i')
          const s = 18 + Math.random() * 20
          d.className = 'absolute rounded-full bg-[#ebe6f4] border-2 border-[#cdc3e4]'
          const side = i % 2 ? 1 : -1
          Object.assign(d.style, { width: s + 'px', height: s + 'px', left: 50 + side * 18 + '%', top: 48 + Math.random() * 22 + '%', marginLeft: -s / 2 + 'px' })
          fx.current!.appendChild(d)
          gsap.fromTo(d, { scale: 0.3, opacity: 0.95 }, { x: side * (40 + Math.random() * 50), y: -10 - Math.random() * 30, scale: 1.35, opacity: 0, duration: 0.7 + Math.random() * 0.3, ease: 'power2.out', onComplete: () => d.remove() })
        }
      }
      const marks = () => gsap.timeline()
        .fromTo(marksEl.current, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(3)' })
        .to(marksEl.current, { opacity: 0, duration: 0.3, delay: 0.9 })

      gsap.set(prompt.current, { autoAlpha: 0, y: 20 })
      gsap.set(pullFx.current, { autoAlpha: 0 })
      gsap.set(bubble.current, { autoAlpha: 0, scale: 0.5, xPercent: -50 })
      gsap.set(marksEl.current, { opacity: 0 })
      const A = (o: object) => o // readability helper for three.js rotation targets

      // 01a Sitting on the edge of the page
      const seatY = yFor(ledgeY(), HIPS)
      gsap.set(wrap.current, { xPercent: -50, yPercent: -50, y: seatY, rotation: 0 })
      gsap.set(ledge.current, { top: ledgeY() - 6, autoAlpha: 1 })
      const swing = sitLedge(r)
      holds.push(swing as any)
      ;(r.shadow.material as any).opacity = 0

      const tl = (mainTl = gsap.timeline({ delay: 0.25 }))
      // wait for the 3D model before the show starts (at most ~3 s, then play anyway)
      tl.pause()
      let started = false
      const start = () => { if (!started) { started = true; tl.play() } }
      h.ready.then(start, start)
      gsap.delayedCall(3, start)
      tl.fromTo(ledge.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' }, 0)
        .fromTo(wrap.current, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1)

      // 01b He slips off the edge and falls, with real gravity
      const SLIP = 1.25
      const D = groundY() - (ledgeY() - HIPS * revyH() + FEET * revyH())  // how far his feet drop
      const g = H() * 2.4                    // gravity (px/s²), scaled to the screen
      const vUp = H() * 0.32                 // little jump off the ledge
      const tUp = vUp / g, hUp = (vUp * vUp) / (2 * g)
      const T = tUp + Math.sqrt((2 * (D + hUp)) / g)   // until his feet touch the ground
      const yStart = seatY + (FEET - HIPS) * revyH()   // feet-based start (legs drop down as he slips)
      const sim = { t: 0 }
      tl.call(() => { swing.kill(); setFace(r, 'surprised'); r.setHand('both', 'open'); sfx.hop() }, [], SLIP)
        .to(A(r.legL.rotation), { x: -0.2, z: 0, duration: 0.18 }, SLIP)
        .to(A(r.legR.rotation), { x: 0.2, z: 0, duration: 0.18 }, SLIP)
        .to(A(r.body.rotation), { x: 0, duration: 0.18 }, SLIP)
        .to(wrap.current, { y: yStart, duration: 0.12, ease: 'power1.in' }, SLIP)
        .call(() => sfx.whoosh(T), [], SLIP + 0.12)
        .to(sim, {
          t: T, duration: T, ease: 'none',
          onUpdate: () => {
            const t = sim.t, u = Math.min(1, t / T)
            gsap.set(wrap.current, { y: yStart - vUp * t + 0.5 * g * t * t, rotation: Math.sin(u * Math.PI) * -14 })
            r.root.rotation.y = 0.55 * (1 - u)
            r.root.rotation.x = 1.25 * Math.pow(u, 2.2)          // tips forward: he lands on his belly...
            r.root.position.z = -1.1 * Math.sin(r.root.rotation.x) // ...turning about his middle, not his feet
            r.head.rotation.x = -1.05 * Math.pow(u, 2.2)          // and keeps looking at us
            ;(r.shadow.material as any).opacity = u
            r.shadow.scale.set(0.3 + 0.7 * u, (0.3 + 0.7 * u) * 0.7, 1)
          },
        }, SLIP + 0.12)
        .to(lines.current, { opacity: 1, duration: 0.12 }, SLIP + 0.12 + tUp)
        .to(A(r.armL.rotation), { x: -0.3, z: -2.6, duration: 0.2, ease: 'back.out(2)' }, SLIP + 0.12)
        .to(A(r.armR.rotation), { x: -0.3, z: 2.6, duration: 0.2, ease: 'back.out(2)' }, SLIP + 0.12)
        .to(A(r.armL.rotation), { z: -2.2, duration: 0.12, yoyo: true, repeat: Math.max(1, Math.round(T / 0.12) - 1) }, SLIP + 0.32)
        .to(A(r.armR.rotation), { z: 2.2, duration: 0.12, yoyo: true, repeat: Math.max(1, Math.round(T / 0.12) - 1) }, SLIP + 0.38)
        .to(A(r.legL.rotation), { x: -0.8, duration: 0.18, yoyo: true, repeat: 3 }, SLIP + 0.12)
        .to(A(r.legR.rotation), { x: 0.5, duration: 0.18, yoyo: true, repeat: 3 }, SLIP + 0.12)
        .to(ledge.current, { y: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, SLIP + 0.3)
        .to(lines.current, { opacity: 0, duration: 0.08 }, SLIP + 0.12 + T - 0.08)

      // 01c Impact: belly flop, squinting, dust, yellow burst, the screen shakes
      const LAND = SLIP + 0.12 + T
      tl.addLabel('land', LAND)
        .call(() => { setFace(r, 'excited'); burst(); puff(12, 130); sfx.thud(1) }, [], 'land')
        .fromTo(curtain.current, { x: -14, y: 9 }, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1.2, .25)' }, 'land')
        .to(A(r.root.rotation), { x: 1.34, duration: 0.08 }, 'land')
        .to(A(r.root.position), { z: -1.2, duration: 0.08 }, 'land')
        .to(A(r.head.rotation), { x: -1.15, duration: 0.08 }, 'land')
        .to(A(r.root.scale), { x: 1.14, y: 0.82, z: 1.14, duration: 0.07, ease: 'power3.out' }, 'land')
        .to(A(r.root.scale), { x: 1, y: 1, z: 1, duration: 0.35, ease: 'elastic.out(1, .4)' }, 'land+=0.07')
        .to(A(r.armL.rotation), { x: -1.35, z: -1.25, duration: 0.08 }, 'land')
        .to(A(r.armR.rotation), { x: -1.35, z: 1.25, duration: 0.08 }, 'land')
        .to([A(r.legL.rotation), A(r.legR.rotation)], { x: 0.15, duration: 0.08 }, 'land')
      // 01d A small rebound while he gets his balance back
        .call(() => { wobble(); sfx.boing(0.45) }, [], 'land+=0.12')
        .to(A(r.root.position), { y: 0.16, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 }, 'land+=0.1')
        .to(A(r.root.rotation), { x: 1.2, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 }, 'land+=0.1')
        .to(A(r.head.rotation), { z: 0.12, duration: 0.1, yoyo: true, repeat: 3 }, 'land+=0.1')
      // 01e Leans on his hands and pushes himself up
        .addLabel('push', 'land+=0.65')
        .call(() => setFace(r, 'focused'), [], 'push')
        .to(A(r.root.rotation), { x: 0.62, duration: 0.45, ease: 'power2.inOut' }, 'push')
        .to(A(r.root.position), { z: -0.6, duration: 0.45, ease: 'power2.inOut' }, 'push')
        .to(A(r.head.rotation), { x: -0.55, duration: 0.45 }, 'push')
        .to(A(r.armL.rotation), { x: -1.0, z: -0.55, duration: 0.45 }, 'push')
        .to(A(r.armR.rotation), { x: -1.0, z: 0.55, duration: 0.45 }, 'push')
        .to([A(r.legL.rotation), A(r.legR.rotation)], { x: 0.5, duration: 0.45 }, 'push')
      // 01f ...and stands up
        .addLabel('stand', 'push+=0.5')
        .call(() => { setFace(r, 'neutral'); r.setHand('both', 'fist'); sfx.hop() }, [], 'stand')
        .to(A(r.root.rotation), { x: 0, duration: 0.32, ease: 'back.out(1.6)' }, 'stand')
        .to(A(r.root.position), { z: 0, duration: 0.32 }, 'stand')
        .to(A(r.head.rotation), { x: 0, duration: 0.32 }, 'stand')
        .to([A(r.legL.rotation), A(r.legR.rotation)], { x: 0, duration: 0.3 }, 'stand')
        .to(A(r.armL.rotation), { x: 0, z: REST_L, duration: 0.3 }, 'stand')
        .to(A(r.armR.rotation), { x: 0, z: REST_R, duration: 0.3 }, 'stand')
        .to(A(r.root.scale), { x: 0.95, y: 1.07, z: 0.95, duration: 0.16, yoyo: true, repeat: 1 }, 'stand')
      // 01g Dusts himself off
        .addLabel('dust', 'stand+=0.5')
        .call(() => setFace(r, 'focused'), [], 'dust')
        .to(A(r.armL.rotation), { x: -1.0, z: 0.25, duration: 0.13, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 'dust')
        .to(A(r.armR.rotation), { x: -1.0, z: -0.25, duration: 0.13, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 'dust+=0.13')
        .to(A(r.body.rotation), { z: 0.07, duration: 0.13, yoyo: true, repeat: 5 }, 'dust')
        .call(dustSides, [], 'dust+=0.05').call(dustSides, [], 'dust+=0.45').call(dustSides, [], 'dust+=0.85')
        .call(() => { for (let i = 0; i < 6; i++) gsap.delayedCall(i * 0.13, sfx.pat) }, [], 'dust')
        .to(A(r.root.rotation), { y: 0.3, duration: 0.09, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 'dust+=0.85')
        .to(A(r.armL.rotation), { x: 0, z: REST_L, duration: 0.2 }, 'dust+=1.15')
        .to(A(r.armR.rotation), { x: 0, z: REST_R, duration: 0.2 }, 'dust+=1.15')
        .to([A(r.body.rotation), A(r.root.rotation)], { y: 0, z: 0, duration: 0.2 }, 'dust+=1.15')
      // 01h Thumbs up: "أنا جاهز!"
        .addLabel('ready', 'dust+=1.35')
        .call(() => { setFace(r, 'ready'); r.setHand('R', 'thumb'); sfx.ready() }, [], 'ready')
        .to(A(r.armR.rotation), { x: -0.55, z: 0.75, duration: 0.3, ease: 'back.out(2.2)' }, 'ready')
        .to(r.bend, { R: 1.55, duration: 0.3, ease: 'back.out(2.2)' }, 'ready')
        .to(A(r.armR.rotation), { x: -0.7, duration: 0.15, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 'ready+=0.35')
        .to(A(r.root.rotation), { y: -0.2, duration: 0.3 }, 'ready')
        .add(hop(r, 0.12, 0.2), 'ready')
        .add(marks(), 'ready+=0.1')
        .call(sparkles, [], 'ready+=0.15')
        .to(bubble.current, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.4)' }, 'ready+=0.1')
        .to(bubble.current, { autoAlpha: 0, scale: 0.7, duration: 0.2 }, 'ready+=1.5')
        .to(A(r.armR.rotation), { z: REST_R, x: 0, duration: 0.3 }, 'ready+=1.45')
        .to(r.bend, { R: 0, duration: 0.3 }, 'ready+=1.45')
        .call(() => r.setHand('R', 'fist'), [], 'ready+=1.6')
        .to(A(r.root.rotation), { y: 0, duration: 0.3 }, 'ready+=1.45')

      // 02a Hops down to the bottom of the screen and grabs it with both hands
        .addLabel('grab', 'ready+=1.75')
        .call(() => { setFace(r, 'excited'); sfx.hop() }, [], 'grab')
        .to(wrap.current, { y: () => yFor(H() + revyH() * 0.04, FEET), duration: 0.55, ease: 'power2.inOut' }, 'grab')
        .add(hop(r, 0.3, 0.27), 'grab')
        .to(edge.current, { opacity: 1, scaleX: 1, duration: 0.4 }, 'grab+=0.2')
        .call(() => { puff(4, 60); sfx.thud(0.35) }, [], 'grab+=0.55')
        .add(grabEdge(r), 'grab+=0.56')
        .to(A(r.root.position), { x: 0.02, duration: 0.05, yoyo: true, repeat: 5 }, 'grab+=0.85')
      // 02b Pulls the screen up with force
        .addLabel('pull', 'grab+=1.2')
        .call(() => { setFace(r, 'excited'); r.setHand('both', 'open'); gsap.set(pullFx.current, { height: liftPx() }); sfx.pull(0.8) }, [], 'pull')
        .to(A(r.root.scale), { x: 0.96, y: 1.06, z: 0.96, duration: 0.5, ease: 'power3.out' }, 'pull')
        .to(A(r.root.scale), { x: 1, y: 1, z: 1, duration: 0.3 }, 'pull+=0.5')
        .to(A(r.body.rotation), { x: -0.08, duration: 0.5 }, 'pull')
        .to(A(r.head.rotation), { x: 0.12, duration: 0.5 }, 'pull')
        .to(A(r.armL.rotation), { x: -0.35, z: -2.5, duration: 0.6, ease: 'power3.out' }, 'pull')
        .to(A(r.armR.rotation), { x: -0.35, z: 2.5, duration: 0.6, ease: 'power3.out' }, 'pull')
        .to(pullFx.current, { autoAlpha: 1, duration: 0.4 }, 'pull+=0.15')
        .to(curtain.current, { y: () => -(lift = liftPx()), duration: 0.65, ease: 'power3.out' }, 'pull')
        .call(() => {
          setFace(r, 'happy')
          holds.push(gsap.to(r.root.position, { y: 0.03, duration: 0.18, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
          holds.push(gsap.to(prompt.current!.querySelector('.arrow'), { y: -10, duration: 0.55, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
          gsap.to(prompt.current, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(2)' })
          ready = true
          // if the visitor doesn't swipe, Revy pushes the screen the rest of the way himself
          holds.push(gsap.delayedCall(2.4, () => (root.current as any)?.__enter?.()) as any)
        }, [], 'pull+=0.75')
    }, root)

    /* --- entering the site --- */
    const enter = () => {
      if (entering) return
      entering = true
      ready = false
      holds.forEach((h) => h.kill())
      ctx.add(() => {
        const early = mainTl ? mainTl.progress() < 1 : false
        mainTl?.kill()
        gsap.killTweensOf([wrap.current, lines.current])
        gsap.set(lines.current, { opacity: 0 })
        gsap.set(curtain.current, { x: 0 })
        if (early) { r.broom.visible = false; rest(r, 0.25); gsap.to(wrap.current, { rotation: 0, duration: 0.25 }) }
        gsap.to(prompt.current, { autoAlpha: 0, y: -20, duration: 0.25 })
        gsap.to(bubble.current, { autoAlpha: 0, duration: 0.1 })
        gsap.to(pullFx.current, { autoAlpha: 0, duration: 0.3 })
        gsap.to(ledge.current, { autoAlpha: 0, duration: 0.2 })
        // the site appears gradually: it comes into focus and settles as the screen flies away
        const site = [document.querySelector('main')].filter(Boolean)
        gsap.fromTo(site, { scale: 0.94, opacity: 0.2, y: 24, transformOrigin: '50% 0%' },
          { scale: 1, opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', delay: 0.15, clearProps: 'transform,opacity' })
        setFace(r, 'excited')
        sfx.swoosh()
        const tl = gsap.timeline({
          onComplete: () => {
            body.classList.remove('intro-lock')
            
            onDone()
          },
        })
        // push the screen away
        tl.add(hop(r, 0.25, 0.2), 0)
          .to(curtain.current, { y: -H() - 40, duration: 0.85, ease: 'power3.inOut' }, 0.05)
          .add(rest(r, 0.3), 0.6)
        // jump onto the road where the walker is
        const walker = document.querySelector<HTMLElement>('[data-walker]')
        if (walker) {
          tl.add(() => {
            const t = walker.getBoundingClientRect()
            const w = wrap.current!.getBoundingClientRect()
            const scale = t.width / (w.width / (gsap.getProperty(wrap.current, 'scale') as number))
            gsap.timeline()
              .to(wrap.current, { x: t.left + t.width / 2 - W() / 2, duration: 0.85, ease: 'power1.inOut' })
              .to(wrap.current, { y: t.top + t.height / 2 - H() / 2, duration: 0.85, ease: 'back.in(1.4)' }, 0)
              .to(wrap.current, { scale, duration: 0.85, ease: 'power2.inOut' }, 0)
              .to(r.root.rotation, { y: Math.PI * 2, duration: 0.7, ease: 'power2.inOut' }, 0.1)
              .set(r.root.rotation, { y: 0 })
          }, 0.55)
          tl.to({}, { duration: 0.9 }, 0.55)
        }
        tl.to(root.current, { autoAlpha: 0, duration: 0.01 })
      })
    }
    ;(root.current as any).__enter = enter

    /* --- swipe / scroll / key / drag to enter --- */
    const onWheel = (e: WheelEvent) => { if (ready && e.deltaY > 6) enter() }
    const onKey = (e: KeyboardEvent) => {
      if (ready && ['ArrowDown', 'ArrowUp', 'PageDown', ' ', 'Enter', 'Spacebar'].includes(e.key)) { e.preventDefault(); enter() }
    }
    let startY: number | null = null
    const onDown = (e: PointerEvent) => {
      if (!ready || (e.target as Element).closest('button')) return
      startY = e.clientY
      curtain.current!.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (startY == null || !ready) return
      const dy = Math.max(0, startY - e.clientY)
      gsap.set(curtain.current, { y: -lift - dy })
    }
    const onUp = (e: PointerEvent) => {
      if (startY == null) return
      const dy = startY - e.clientY
      startY = null
      if (dy > 50) enter()
      else gsap.to(curtain.current, { y: -lift, duration: 0.4, ease: 'back.out(2)' })
    }
    const c = curtain.current!
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    c.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)

    return () => {
      ctx.revert()
      holds.forEach((h) => h.kill())
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      c.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      body.classList.remove('intro-lock')
      
    }
  }, [onDone])

  const skip = () => (root.current as any)?.__enter?.()

  return (
    <div ref={root} className="fixed inset-x-0 top-0 z-[70] h-[100svh] overflow-hidden" style={{ height: viewH() }} aria-label="مقدمة ريفي">
      {/* the "screen" Revy pulls up */}
      <div ref={curtain} className="absolute inset-0 touch-none select-none bg-paper will-change-transform"
        style={{ backgroundImage: 'radial-gradient(rgba(120,100,170,.16) 1px, transparent 1.2px)', backgroundSize: '22px 22px' }}>
        <div className="absolute -top-24 left-[8%] h-56 w-56 rounded-full bg-[#e7ddff] blur-3xl" />
        <div className="absolute top-[12%] right-[6%] h-64 w-64 rounded-full bg-[#d6f6f3] blur-3xl" />
        <div className="absolute bottom-[18%] left-[30%] h-48 w-72 rounded-full bg-[#f2fbc4]/70 blur-3xl" />

        <button onClick={skip} className="absolute left-4 top-4 z-10 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-[13px] font-bold text-ink backdrop-blur">
          تخطي
        </button>
        <SoundToggle className="absolute right-4 top-4 z-10" />

        <div ref={prompt} className="invisible absolute inset-x-0 top-[24%] flex flex-col items-center text-center md:top-[30%]">
          <button onClick={() => (root.current as any)?.__enter?.()} className="arrow grid h-16 w-16 place-items-center rounded-full bg-gradient-to-b from-brand-500 to-brand-800 text-white shadow-[0_16px_30px_-10px_rgba(91,33,182,.8)]" aria-label="ادخل الموقع">
            <ChevronUp size={34} strokeWidth={2.6} />
          </button>
          <p className="mt-5 text-[22px] font-extrabold text-ink md:text-[26px]">اسحب لفوق</p>
          <p className="mt-1 text-[14px] text-[#4c4868]">عشان تدخل مع ريفي</p>
        </div>

        {/* glowing bottom edge */}
        <div ref={edge} className="absolute inset-x-0 bottom-0 h-[6px] origin-center scale-x-50 opacity-0"
          style={{ background: 'linear-gradient(90deg,#03A8EA,#dcf531,#01C3C3)', boxShadow: '0 0 18px 4px rgba(3,168,234,.55)' }} />
      </div>

      {/* purple glow and up arrows under the lifted screen ("Pulling Open") */}
      <div ref={pullFx} className="pointer-events-none absolute inset-x-0 bottom-0 h-0" aria-hidden
        style={{ background: 'radial-gradient(60% 90% at 50% 0%, rgba(124,58,237,.35), rgba(124,58,237,0) 70%)' }}>
        <ChevronUp className="absolute left-[18%] top-1/3 animate-bounce text-[#03A8EA] md:left-[32%]" size={44} strokeWidth={3} />
        <ChevronUp className="absolute right-[18%] top-1/3 animate-bounce text-[#03A8EA] md:right-[32%]" size={44} strokeWidth={3} />
      </div>

      {/* the edge of a page that Revy sits on at the start (storyboard 01) */}
      <div ref={ledge} className="pointer-events-none absolute left-1/2 w-[min(78vw,440px)] -translate-x-1/2 opacity-0" aria-hidden>
        <div className="rounded-[22px] border border-[#d9d0f3] bg-white/90 p-4 shadow-[0_24px_50px_-20px_rgba(91,33,182,.45)] backdrop-blur">
          <div className="flex gap-1.5" dir="ltr"><i className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]" /><i className="h-2.5 w-2.5 rounded-full bg-[#ffc94d]" /><i className="h-2.5 w-2.5 rounded-full bg-[#4ad991]" /></div>
          <div className="mt-3 h-3 w-3/4 rounded-full bg-[#e9e4f7]" />
          <div className="mt-2 h-3 w-1/2 rounded-full bg-[#e9e4f7]" />
          <div className="mt-4 h-9 w-2/5 rounded-full bg-gradient-to-l from-lime to-[#b8e62a]" />
        </div>
      </div>

      {/* Revy */}
      <div ref={wrap} className="absolute left-1/2 top-1/2 w-[min(62vw,250px)] md:w-[280px]" dir="ltr">
        <div ref={lines} className="pointer-events-none absolute -top-40 left-1/2 h-40 w-24 -translate-x-1/2 opacity-0" aria-hidden>
          {[10, 34, 58, 80].map((x, i) => (
            <i key={x} className="absolute top-0 w-[3px] rounded-full bg-gradient-to-b from-transparent to-[#03A8EA]" style={{ left: x + '%', height: 60 + (i % 2) * 50 + 'px', top: (i % 2) * 30 + 'px' }} />
          ))}
        </div>
        <Revy title="ريفي" />
        <div ref={marksEl} className="pointer-events-none absolute right-[4%] top-[2%] h-12 w-12" aria-hidden>
          <svg viewBox="0 0 48 48" fill="none" stroke="#d946ef" strokeWidth="5" strokeLinecap="round"><path d="M10 22 L16 6" /><path d="M24 28 L40 14" /><path d="M28 42 L46 40" /></svg>
        </div>
        <div ref={fx} className="pointer-events-none absolute inset-0" />
        <div ref={bubble} className="invisible bubble absolute -top-14 left-1/2 text-[18px] md:text-[20px]" dir="rtl">أنا جاهز!</div>
      </div>
    </div>
  )
}
