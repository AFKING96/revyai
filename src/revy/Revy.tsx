import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { createView, type RevyView } from './three/view'
import type { RevyModel } from './three/glbModel'
import still from './assets/revy-front.png'
import { preloadRevy, revyModelCopy } from './three/loadRevy'
import { buildRevy as buildBackupRevy } from './three/model'

// start fetching the model as soon as the page code runs
if (typeof window !== 'undefined') preloadRevy().catch(() => {})

export type RevyHandle = { rig: RevyModel; view: RevyView | null; el: HTMLElement; ready: Promise<void> }

/** The live Revy inside a container (set up by <Revy/>'s effect, which runs before the parent's). */
export const getRevy = (container: Element | null): RevyHandle | null =>
  ((container?.querySelector('[data-revy]') as any)?.__revy as RevyHandle) ?? null

/* ------------------------------------------------------------------ */
/* Fallback for phones / browsers without WebGL: the same "rig" object  */
/* (so every animation still runs), drawn as a 2D picture of Revy that  */
/* squashes, hops, leans, bobs and turns with it.                       */
/* ------------------------------------------------------------------ */
const v3 = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a: number, b: number, c: number) { this.x = a; this.y = b; this.z = c; return this } })
const node = (py = 0) => ({ rotation: v3(), position: v3(0, py, 0), scale: v3(1, 1, 1), visible: true, userData: {} as any })
function flatRig(): RevyModel {
  const armL = node(), armR = node()
  armL.rotation.z = -0.48; armR.rotation.z = 0.48
  const rig: any = {
    group: node(), root: node(), body: node(0.82), head: node(), face: node(), eyes: {},
    armL, armR, elbowL: node(), elbowR: node(), legL: node(0.82), legR: node(0.82),
    broom: node(), shadow: { ...node(), material: { opacity: 1 } },
    setFace() {}, autoElbows() {}, setHand() {}, bend: { L: 0, R: 0 },
  }
  return rig as RevyModel
}
function drawFlat(r: any, img: HTMLElement) {
  const turn = Math.cos(r.root.rotation.y)                    // 3D turn -> horizontal squeeze / flip
  const sx = Math.abs(turn) < 0.15 ? 0.15 * Math.sign(turn || 1) : turn
  const lean = (r.body.rotation.z + r.root.rotation.z) * 57 + Math.sin(r.root.rotation.y) * 6
  const bob = (r.body.position.y - 0.82) * 120 + r.root.position.y * 110
  const tilt = r.body.rotation.x * 20
  img.style.transform = `translateY(${-bob}%) rotate(${lean}deg) scale(${r.root.scale.x * sx}, ${r.root.scale.y}) skewX(${-tilt}deg)`
}

/**
 * Revy, rendered live in 3D (three.js) on a transparent canvas.
 * The box keeps a 7:10 shape; size it with a width class on the parent.
 */
export default function Revy({ className, title = 'Revy' }: { className?: string; title?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    const el = canvas.current, holder = box.current
    if (!el || !holder) return
    let view: RevyView | null = null
    try {
      const w = Math.max(10, holder.clientWidth), h = Math.round(w / 0.7)
      view = createView({ canvas: el, width: w, height: h })
      view.render()
    } catch (err) {
      console.warn('Revy: 3D not available, using the 2D Revy', err)
      view = null
    }
    const rig = view ? view.revy : flatRig()
    const setHand0 = rig.setHand.bind(rig)
    ;(rig as any).setHand = (...a: Parameters<typeof rig.setHand>) => { setHand0(...a); dirty = true }
    let disposed = false
    // the 3D model arrives a moment later; animations can start on the handles right away
    const ready: Promise<void> = view
      ? revyModelCopy().then((m) => { if (disposed || !view) return; view.revy.attach(m); dirty = true }, (err) => {
          // the model file could not be read here: use the code-built 3D Revy so he still moves
          console.warn('Revy: model did not load, using the backup 3D Revy', err)
          if (disposed || !view) return
          try { view.revy.attachBackup(buildBackupRevy()); dirty = true } catch { broken = true; setFlat(true) }
        })
      : Promise.resolve()
    ;(holder as any).__revy = { rig, view, el: holder, ready } as RevyHandle
    if (!view) setFlat(true)

    // (no "only when on screen" check: some previews report the wrong visibility inside frames,
    //  and one small canvas is cheap to draw every frame)
    let broken = !view
    const ro = new ResizeObserver(() => {
      const w = Math.max(10, holder.clientWidth)
      if (!broken && view) { view.resize(w, Math.round(w / 0.7)); dirty = true }
    })
    ro.observe(holder)
    const lost = (e: Event) => { e.preventDefault(); broken = true; setFlat(true) }
    el.addEventListener('webglcontextlost', lost)
    // Draw only when something changed, and never while a parent marks him paused
    // (e.g. the road Revy while the intro Revy is on screen). Saves the phone's GPU.
    let last = '', dirty = true
    const sig = () => {
      const r: any = rig, parts: number[] = []
      for (const o of [r.root, r.body, r.head, r.face, r.armL, r.armR, r.legL, r.legR, r.elbowL, r.elbowR]) {
        if (!o) continue
        parts.push(o.rotation.x, o.rotation.y, o.rotation.z, o.position.x, o.position.y, o.position.z, o.scale.x, o.scale.y)
      }
      parts.push(r.bend?.L ?? 0, r.bend?.R ?? 0, r.shadow?.scale?.x ?? 0, r.shadow?.material?.opacity ?? 0)
      let k = ''
      for (const v of parts) k += (Math.round(v * 1000)) + ','
      for (const n in r.eyes) if (r.eyes[n].visible) k += n
      return k
    }
    const tick = () => {
      if (holder.closest('[data-revy-paused]')) return
      if (!broken && view) {
        const k = sig()
        if (k === last && !dirty) return
        last = k; dirty = false
        try { view.render() } catch { broken = true; setFlat(true) }
      } else if (img.current) drawFlat(rig, img.current)
    }
    gsap.ticker.add(tick)
    return () => {
      disposed = true
      gsap.ticker.remove(tick); ro.disconnect()
      el.removeEventListener('webglcontextlost', lost)
      view?.dispose()
    }
  }, [])

  return (
    <div ref={box} data-revy className={`relative ${className ?? ''}`} style={{ aspectRatio: '7 / 10', width: '100%' }} role="img" aria-label={title}>
      <canvas ref={canvas} className="absolute inset-0 block h-full w-full" style={{ display: flat ? 'none' : 'block' }} />
      {flat && <img ref={img} src={still} alt="" className="absolute inset-0 h-full w-full object-contain" style={{ transformOrigin: '50% 92%' }} />}
    </div>
  )
}
