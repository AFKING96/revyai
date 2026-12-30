/**
 * Sound effects, made on the fly with the Web Audio API (no sound files to download).
 * Browsers only allow sound after the visitor touches, clicks or presses a key, so the
 * audio context is created muted and unlocked on the first interaction.
 */
type Ctx = AudioContext
let ctx: Ctx | null = null
let master: GainNode | null = null
let noiseBuf: AudioBuffer | null = null
let muted = false
let unlocked = false
const listeners = new Set<() => void>()

function ensure() {
  if (ctx) return ctx
  const AC = (window as any).AudioContext || (window as any).webkitAudioContext
  if (!AC) return null
  try {
    ctx = new AC() as Ctx
  } catch {
    return null
  }
  master = ctx.createGain()
  master.gain.value = muted ? 0 : 0.55
  master.connect(ctx.destination)
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

/** Call once at start-up: the first tap / click / key turns sound on. */
export function initSfx() {
  const unlock = () => {
    const c = ensure()
    if (!c) return
    if (c.state === 'suspended') c.resume()
    // iOS needs a sound started inside the gesture
    const o = c.createOscillator(), g = c.createGain()
    g.gain.value = 0
    o.connect(g).connect(c.destination)
    o.start(); o.stop(c.currentTime + 0.01)
    unlocked = true
    listeners.forEach((f) => f())
    ;['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((e) => window.removeEventListener(e, unlock, true))
  }
  ;['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }))
}
export const soundOn = () => unlocked && !muted && ctx?.state === 'running'
export const isMuted = () => muted
export const isUnlocked = () => unlocked
export function setMuted(m: boolean) {
  muted = m
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.55, ctx.currentTime, 0.03)
  listeners.forEach((f) => f())
}
export function onSoundChange(f: () => void) {
  listeners.add(f)
  return () => listeners.delete(f)
}

const live = () => (ctx && master && unlocked && !muted && ctx.state === 'running' ? ctx : null)

function noise(c: Ctx, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, vol: number, attack = 0.01) {
  const src = c.createBufferSource()
  src.buffer = noiseBuf
  const flt = c.createBiquadFilter()
  flt.type = type
  flt.Q.value = q
  flt.frequency.setValueAtTime(f0, t)
  flt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(flt).connect(g).connect(master!)
  src.start(t, Math.random() * 0.5)
  src.stop(t + dur + 0.05)
}
function tone(c: Ctx, t: number, dur: number, f0: number, f1: number, vol: number, type: OscillatorType = 'sine', attack = 0.005) {
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master!)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export const sfx = {
  /** falling through the air; `dur` = seconds until he lands */
  whoosh(dur = 1) {
    const c = live(); if (!c) return
    const t = c.currentTime
    noise(c, t, dur, 'bandpass', 300, 1800, 1.2, 0.5, dur * 0.85)
    tone(c, t, dur, 900, 380, 0.05, 'triangle', dur * 0.6)
  },
  /** hitting the ground; strength 0..1 */
  thud(strength = 1) {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, 0.35, 120, 38, 0.9 * strength)
    noise(c, t, 0.22, 'lowpass', 900, 120, 0.7, 0.6 * strength)
    tone(c, t, 0.08, 520, 200, 0.12 * strength, 'square')
  },
  boing(strength = 0.5) {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, 0.28, 180, 420, 0.22 * strength, 'triangle', 0.01)
    tone(c, t + 0.02, 0.25, 90, 60, 0.35 * strength)
  },
  pat() {
    const c = live(); if (!c) return
    noise(c, c.currentTime, 0.07, 'bandpass', 1400, 600, 2, 0.35)
  },
  sweep() {
    const c = live(); if (!c) return
    noise(c, c.currentTime, 0.2, 'highpass', 2500, 5000, 0.8, 0.18, 0.06)
  },
  sparkle() {
    const c = live(); if (!c) return
    const t = c.currentTime
    ;[1568, 2093, 2637, 3136].forEach((f, i) => tone(c, t + i * 0.06, 0.35, f, f, 0.07, 'sine'))
  },
  pop() {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, 0.12, 380, 980, 0.2, 'sine')
  },
  ready() {
    const c = live(); if (!c) return
    const t = c.currentTime
    ;[523, 659, 784].forEach((f, i) => tone(c, t + i * 0.08, 0.3, f, f, 0.14, 'triangle'))
  },
  hop() {
    const c = live(); if (!c) return
    tone(c, c.currentTime, 0.16, 300, 700, 0.12, 'sine')
  },
  pull(dur = 0.7) {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, dur, 140, 420, 0.12, 'sawtooth', 0.05)
    noise(c, t, dur, 'bandpass', 400, 1600, 1.5, 0.18, dur * 0.7)
  },
  swoosh() {
    const c = live(); if (!c) return
    noise(c, c.currentTime, 0.55, 'bandpass', 2400, 300, 1.1, 0.5, 0.08)
  },
  step(side = 0) {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, 0.07, side ? 170 : 150, 90, 0.16, 'sine')
    noise(c, t, 0.05, 'lowpass', 1600, 400, 0.7, 0.08)
  },
  blip() {
    const c = live(); if (!c) return
    const t = c.currentTime
    tone(c, t, 0.09, 660, 880, 0.1, 'sine')
    tone(c, t + 0.08, 0.12, 990, 1320, 0.08, 'sine')
  },
}
