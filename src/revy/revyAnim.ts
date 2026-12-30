import gsap from 'gsap'
import type { RevyModel, Face } from './three/glbModel'

export type Rig = RevyModel
export type { Face }

/**
 * Pose helpers for the 3D Revy. Angles are radians on three.js objects.
 * Arms: rotation.z swings an arm out to the side (left arm negative, right arm positive),
 * rotation.x swings it forwards (negative) or backwards. Legs: rotation.x steps.
 */
export const REST_L = -0.48
export const REST_R = 0.48

export const setFace = (r: Rig, f: Face) => r.setFace(f)

export function rest(r: Rig, d = 0.35) {
  r.setHand('both', 'fist')
  const tl = gsap.timeline()
  tl.to(r.bend, { L: 0, R: 0, duration: d }, 0)
  tl.to(r.armL.rotation, { x: 0, y: 0, z: REST_L, duration: d, ease: 'power2.out' }, 0)
    .to(r.armR.rotation, { x: 0, y: 0, z: REST_R, duration: d, ease: 'power2.out' }, 0)
    .to([r.legL.rotation, r.legR.rotation, r.head.rotation, r.body.rotation, r.face.rotation, r.root.rotation], { x: 0, y: 0, z: 0, duration: d, ease: 'power2.out' }, 0)
    .to(r.root.scale, { x: 1, y: 1, z: 1, duration: d }, 0)
    .to(r.root.position, { x: 0, y: 0, z: 0, duration: d }, 0)
  return tl
}

/** A little hop: up and back down, with the shadow shrinking. */
export function hop(r: Rig, h = 0.25, d = 0.22, times = 1) {
  return gsap.timeline()
    .to(r.root.position, { y: h, duration: d, ease: 'power2.out', yoyo: true, repeat: times * 2 - 1 }, 0)
    .to(r.shadow.scale, { x: 0.7, y: 0.5, duration: d, yoyo: true, repeat: times * 2 - 1 }, 0)
}

/* ------------------------------------------------------------------ */
/* Poses used at the stops on the road                                 */
/* ------------------------------------------------------------------ */

export function wave(r: Rig) {
  return gsap.timeline()
    .call(() => { setFace(r, 'happy'); r.setHand('R', 'open') })
    .to(r.root.rotation, { y: 0, duration: 0.3 }, 0)
    .to(r.armR.rotation, { z: 2.45, x: -0.15, duration: 0.3, ease: 'back.out(2)' }, 0)
    .to(r.armR.rotation, { z: 2.0, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut' })
    .to(r.head.rotation, { z: -0.1, duration: 0.3 }, 0)
}

/** Point to the side the content is on: dir 1 = screen right, -1 = screen left. */
export function point(r: Rig, dir: 1 | -1 = 1) {
  const arm = dir === 1 ? r.armR : r.armL
  return gsap.timeline()
    .call(() => setFace(r, 'excited'))
    .to(r.root.rotation, { y: dir * 0.35, duration: 0.35 }, 0)
    .to(arm.rotation, { z: dir * 1.45, x: -0.35, duration: 0.3, ease: 'back.out(2)' }, 0)
    .to(r.head.rotation, { y: dir * 0.3, duration: 0.35 }, 0)
    .to(arm.rotation, { z: dir * 1.3, duration: 0.25, yoyo: true, repeat: 3 })
    .call(() => setFace(r, 'happy'))
}

export function present(r: Rig) {
  return gsap.timeline()
    .call(() => setFace(r, 'happy'))
    .to(r.root.rotation, { y: 0, duration: 0.3 }, 0)
    .to(r.armL.rotation, { z: -0.95, x: -0.45, duration: 0.35, ease: 'back.out(2)' }, 0)
    .to(r.armR.rotation, { z: 0.95, x: -0.45, duration: 0.35, ease: 'back.out(2)' }, 0)
    .add(hop(r, 0.08, 0.25), 0)
    .to(r.head.rotation, { z: 0.08, duration: 0.4, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.2)
}

export function think(r: Rig) {
  return gsap.timeline()
    .call(() => setFace(r, 'focused'))
    .to(r.root.rotation, { y: -0.2, duration: 0.3 }, 0)
    .to(r.armR.rotation, { x: -1.75, z: 0.55, duration: 0.4, ease: 'power2.out' }, 0)
    .to(r.head.rotation, { z: 0.14, duration: 0.4 }, 0)
    .call(() => setFace(r, 'ready'), [], 1.1)
    .to(r.head.rotation, { z: 0, duration: 0.3 }, 1.1)
    .to(r.armR.rotation, { x: -0.3, z: 2.2, duration: 0.35, ease: 'back.out(2)' }, 1.1)
}

export function celebrate(r: Rig) {
  return gsap.timeline()
    .call(() => setFace(r, 'excited'))
    .to(r.root.rotation, { y: 0, duration: 0.3 }, 0)
    .to(r.armL.rotation, { z: -2.6, x: -0.2, duration: 0.25, ease: 'back.out(2)' }, 0)
    .to(r.armR.rotation, { z: 2.6, x: -0.2, duration: 0.25, ease: 'back.out(2)' }, 0)
    .add(hop(r, 0.28, 0.24, 2), 0.1)
    .call(() => setFace(r, 'happy'))
}

/* ------------------------------------------------------------------ */
/* Walking, driven by distance (called every frame)                     */
/* ------------------------------------------------------------------ */

/**
 * phase: walk phase in radians. amount: 0 (standing) .. 1 (full stride).
 * lean: -1..1 direction of travel on screen. free: false while a pose owns the upper body.
 */
export function walkFrame(r: Rig, phase: number, amount: number, lean: number, free: boolean) {
  const s = Math.sin(phase), c = Math.cos(phase)
  // legs swing from the hip; the leg that comes forward lifts its boot a little
  r.legL.rotation.x = s * 0.55 * amount
  r.legR.rotation.x = -s * 0.55 * amount
  // the body rises over each step and dips as the foot lands (two bobs per stride)
  const bob = Math.abs(c) * 0.07 * amount
  r.body.position.y = 0.82 + bob
  r.legL.position.y = 0.82 + Math.max(0, s) * 0.05 * amount + bob * 0.6
  r.legR.position.y = 0.82 + Math.max(0, -s) * 0.05 * amount + bob * 0.6
  if (free) {
    r.armL.rotation.x = -s * 0.6 * amount
    r.armR.rotation.x = s * 0.6 * amount
    r.armL.rotation.z = REST_L - 0.08 * amount
    r.armR.rotation.z = REST_R + 0.08 * amount
    // turn towards where he walks (3/4 view), face the visitor again when he stops
    r.root.rotation.y += (lean * 0.7 - r.root.rotation.y) * 0.12
    r.body.rotation.z = s * 0.05 * amount
    r.body.rotation.x = 0.06 * amount // leans into the walk
    r.head.rotation.z = -s * 0.04 * amount
    r.head.rotation.x = -0.04 * amount + bob * 0.4
  }
}

/* ------------------------------------------------------------------ */
/* Storyboard poses (scene 01-06). Each returns a timeline.             */
/* ------------------------------------------------------------------ */
const all = (r: Rig) => [r.root.rotation, r.body.rotation, r.head.rotation, r.legL.rotation, r.legR.rotation]

/** 01a Sitting on the edge of the page, legs dangling, hands on the edge, swinging his feet. */
export function sitLedge(r: Rig) {
  setFace(r, 'happy')
  r.root.rotation.set(0, 0.55, 0)
  r.legL.rotation.set(-1.35, 0, 0.08); r.legR.rotation.set(-1.2, 0, -0.08)
  r.armL.rotation.set(0.35, 0, -0.6); r.armR.rotation.set(0.35, 0, 0.42)
  r.body.rotation.set(-0.12, 0, 0)
  return gsap.timeline({ repeat: -1, yoyo: true })
    .to(r.legL.rotation, { x: -1.05, duration: 0.32, ease: 'sine.inOut' }, 0)
    .to(r.legR.rotation, { x: -1.45, duration: 0.32, ease: 'sine.inOut' }, 0)
    .to(r.head.rotation, { z: 0.08, duration: 0.32, ease: 'sine.inOut' }, 0)
}

/** 02 Crouched, both hands holding the bottom edge of the screen, straining. */
export function grabEdge(r: Rig, d = 0.25) {
  return gsap.timeline()
    .call(() => setFace(r, 'excited'))
    .to(r.root.scale, { x: 1.06, y: 0.88, z: 1.06, duration: d, ease: 'power2.out' }, 0)
    .to(r.body.rotation, { x: 0.5, duration: d }, 0)
    .to(r.head.rotation, { x: -0.2, duration: d }, 0)
    .to(r.armL.rotation, { x: -1.25, z: -0.2, duration: d }, 0)
    .to(r.armR.rotation, { x: -1.25, z: 0.2, duration: d }, 0)
    .to([r.legL.rotation, r.legR.rotation], { x: -0.25, duration: d }, 0)
}

/** 04a Wondering: hand on his chin, head tilted. */
export function wonder(r: Rig) {
  return gsap.timeline()
    .call(() => { setFace(r, 'neutral'); r.setHand('R', 'point') })
    .to(r.root.rotation, { y: 0.15, duration: 0.3 }, 0)
    .to(r.armR.rotation, { x: -0.75, z: 0.2, duration: 0.4, ease: 'power2.out' }, 0)
    .to(r.bend, { R: 2.0, duration: 0.4, ease: 'power2.out' }, 0)
    .to(r.armL.rotation, { x: -0.5, z: -0.35, duration: 0.4, ease: 'power2.out' }, 0)
    .to(r.bend, { L: 1.4, duration: 0.4, ease: 'power2.out' }, 0)
    .to(r.head.rotation, { z: 0.16, y: 0.12, duration: 0.4 }, 0)
    .to(r.head.rotation, { z: 0.1, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.45)
}

/** 04b Explaining: "got it!" finger up, then a friendly open hand. */
export function explain(r: Rig) {
  return gsap.timeline()
    .call(() => { setFace(r, 'happy'); r.setHand('R', 'point') })
    .to(r.head.rotation, { z: -0.05, y: 0, duration: 0.25 }, 0)
    .to(r.bend, { L: 0, R: 0, duration: 0.25 }, 0)
    .to(r.armL.rotation, { x: 0, z: -0.95, duration: 0.3 }, 0)
    .to(r.armR.rotation, { x: -0.35, z: 2.35, duration: 0.3, ease: 'back.out(2)' }, 0)
    .add(hop(r, 0.08, 0.18), 0)
    .to(r.armR.rotation, { z: 2.15, duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.4)
    .to(r.root.rotation, { y: -0.3, duration: 0.4 }, 1.2)
    .call(() => r.setHand('R', 'open'), [], 1.2)
    .to(r.armR.rotation, { x: -0.5, z: 1.35, duration: 0.4, ease: 'power2.out' }, 1.2)
}

/** 05 Open arms, presenting the services, bouncing a little as each one pops up. */
export function presentOpen(r: Rig) {
  return gsap.timeline()
    .call(() => { setFace(r, 'happy'); r.setHand('both', 'open') })
    .to(r.root.rotation, { y: 0.2, duration: 0.3 }, 0)
    .to(r.armL.rotation, { z: -1.2, x: -0.55, duration: 0.35, ease: 'back.out(2)' }, 0)
    .to(r.armR.rotation, { z: 1.2, x: -0.55, duration: 0.35, ease: 'back.out(2)' }, 0)
    .to(r.bend, { L: 0.5, R: 0.5, duration: 0.35 }, 0)
    .add(hop(r, 0.07, 0.2, 3), 0.25)
    .to(r.head.rotation, { z: 0.08, duration: 0.45, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0.2)
}

/** 06 Winks and points at the contact button (dir -1 = screen left). */
export function pointAt(r: Rig, dir: 1 | -1 = -1) {
  const arm = dir === 1 ? r.armR : r.armL
  return gsap.timeline()
    .call(() => { setFace(r, 'ready'); r.setHand(dir === 1 ? 'R' : 'L', 'point') })
    .to(r.root.rotation, { y: dir * 0.55, duration: 0.35 }, 0)
    .to(arm.rotation, { z: dir * 1.55, x: -0.6, duration: 0.3, ease: 'back.out(2)' }, 0)
    .to(r.head.rotation, { y: dir * 0.25, z: -dir * 0.06, duration: 0.35 }, 0)
    .to(arm.rotation, { x: -0.75, duration: 0.22, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0.4)
}

export { all as storyJoints }
