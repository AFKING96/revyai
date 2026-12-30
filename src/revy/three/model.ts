import * as THREE from 'three'

/**
 * Revy as a real 3D model, built from smooth shapes with glossy "vinyl toy" materials,
 * matched to the official character sheet:
 *  - big round blue helmet head with ear pods, white face plate, two cyan disc eyes, no mouth
 *  - round blue body, darker on his right (viewer's left), lighter on his left, fading to
 *    purple / cyan at the hips
 *  - purple (viewer's left) and cyan legs with rounded boots, blue mitten hands
 * Proportions: about 4 heads tall feels too thin for him; the sheet says head : body = 1 : 1.3.
 *
 * Units: Revy stands on y = 0 and is about 2.4 tall, facing +z (towards the camera).
 * Every joint is its own Group so GSAP can turn it.
 */

export type Face = 'neutral' | 'happy' | 'excited' | 'focused' | 'surprised' | 'ready' | 'wink'

export const COLORS = {
  blue: '#165cf4',
  blueDeep: '#2430c2',
  blueLight: '#1f9bef',
  purple: '#7a30e2',
  teal: '#17c4d2',
  white: '#f3f5fa',
  eye: '#13cdd8',
}

const vinyl = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.24,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    ...o,
  })

function capsule(r: number, len: number, mat: THREE.Material) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 12, 32), mat)
}
function ellipsoid(rx: number, ry: number, rz: number, mat: THREE.Material, seg = 48) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), mat)
  m.scale.set(rx, ry, rz)
  return m
}
/** A round-edged disc (like a pressed button), axis along +y, base at y = 0. */
function puck(r: number, h: number, bevel: number, mat: THREE.Material, seg = 48) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, h)]
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    pts.push(new THREE.Vector2(r - bevel + Math.sin(a) * bevel, h - bevel + Math.cos(a) * bevel))
  }
  pts.push(new THREE.Vector2(r, 0), new THREE.Vector2(0, 0))
  pts.reverse() // bottom -> top, so the faces point outwards
  return new THREE.Mesh(new THREE.LatheGeometry(pts, seg), mat)
}

/* Head proportions measured on the character sheet (front view). */
const HA = 0.6, HB = 0.6, HC = 0.59 // helmet half width / height / depth
/* Face plate, measured on the character sheet's front view (helmet radius 0.6):
 * a wide white visor, a little wider than tall, with a soft dip in the middle of its top edge
 * and a round chin, set low on the front of the head; it bulges forward from the helmet. */
const PL = { cx: 0, cy: -0.095, w: 0.48, top: 0.27, bot: -0.47, h: 0.06 }
function plateTop(ax: number) { return PL.top - 0.03 * Math.exp(-((ax / 0.12) ** 2)) - 0.1 * (ax / PL.w) ** 3.5 }
function plateBot(ax: number) { return PL.bot + 0.15 * (ax / PL.w) ** 2.2 }
/** 0 in the middle of the plate, 1 on its edge. */
function plateField(x: number, y: number) {
  const ax = Math.abs(x)
  const u = ax / PL.w
  const t = plateTop(Math.min(ax, PL.w)), b = plateBot(Math.min(ax, PL.w))
  const mid = (t + b) / 2, half = (t - b) / 2
  const v = (y - mid) / half
  const p = 4.2
  return (Math.abs(u) ** p + Math.abs(v) ** p) ** (1 / p)
}
/** Plate edge along a ray from its centre (bisection on the field). */
function plateEdge(ang: number) {
  const dx = Math.cos(ang), dy = Math.sin(ang)
  let lo = 0, hi = 0.8
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (plateField(PL.cx + dx * m, PL.cy + dy * m) < 1) lo = m; else hi = m }
  return lo
}
/** Point on the helmet surface in front of (x, y), and its normal. */
export function helmetPoint(x: number, y: number) {
  const z = HC * Math.sqrt(Math.max(0, 1 - (x / HA) ** 2 - (y / HB) ** 2))
  const n = new THREE.Vector3(x / (HA * HA), y / (HB * HB), z / (HC * HC)).normalize()
  return { p: new THREE.Vector3(x, y, z), n }
}
/** How far the plate stands out at a point (s = 0 centre .. 1 edge): a soft pillow. */
const plateLift = (s: number) => PL.h * Math.sqrt(Math.max(0, 1 - s ** 5)) - 0.004
/** Point on the face plate's surface in front of (x, y), and its normal. */
export function platePoint(x: number, y: number) {
  const s = Math.min(1, plateField(x, y))
  const { p, n } = helmetPoint(x, y)
  p.addScaledVector(n, plateLift(s))
  return { p, n }
}

/** The helmet: a smooth blue ball. */
function buildHelmet(mat: THREE.Material) {
  const g = new THREE.SphereGeometry(1, 128, 96)
  g.scale(HA, HB, HC)
  return new THREE.Mesh(g, mat)
}

/** The white visor: a grid over the plate outline lifted off the helmet, with a rounded edge. */
function buildPlate(mat: THREE.Material) {
  const NA = 160, NR = 40
  const pos: number[] = [], idx: number[] = []
  const edges = Array.from({ length: NA }, (_, i) => plateEdge((i / NA) * Math.PI * 2))
  pos.push(...platePointXYZ(PL.cx, PL.cy))
  for (let r = 1; r <= NR; r++) {
    const s = 1 - (1 - r / NR) ** 1.6 // more rings near the edge, where it curves
    for (let i = 0; i < NA; i++) {
      const a = (i / NA) * Math.PI * 2, e = edges[i] * s
      const x = PL.cx + Math.cos(a) * e, y = PL.cy + Math.sin(a) * e
      const { p, n } = helmetPoint(x, y)
      p.addScaledVector(n, r === NR ? -0.012 : plateLift(s))
      pos.push(p.x, p.y, p.z)
    }
  }
  for (let i = 0; i < NA; i++) idx.push(0, 1 + i, 1 + ((i + 1) % NA))
  for (let r = 1; r < NR; r++)
    for (let i = 0; i < NA; i++) {
      const a = 1 + (r - 1) * NA + i, b = 1 + (r - 1) * NA + ((i + 1) % NA)
      const c = a + NA, d = b + NA
      idx.push(a, c, d, a, d, b)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return new THREE.Mesh(g, mat)
  function platePointXYZ(x: number, y: number) { const { p } = platePoint(x, y); return [p.x, p.y, p.z] }
}

/** A thin raised blue lip around the visor, like the seam of a toy helmet. */
function buildRim(mat: THREE.Material) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, e = plateEdge(a) * 1.035
    const { p, n } = helmetPoint(PL.cx + Math.cos(a) * e, PL.cy + Math.sin(a) * e)
    pts.push(p.addScaledVector(n, 0.004))
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal')
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.02, 14, true), mat)
}

/** Egg-shaped body, coloured in four parts like the sheet: his right side blue at the front and
 *  purple at the back, his left side light blue at the front and cyan at the back. */
function buildTorso() {
  const prof: [number, number][] = [
    [0.0, 0.37], [0.13, 0.366], [0.23, 0.35], [0.3, 0.31], [0.345, 0.25], [0.368, 0.16], [0.37, 0.06],
    [0.36, -0.04], [0.338, -0.13], [0.3, -0.2], [0.24, -0.255], [0.14, -0.285], [0.0, -0.295],
  ]
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 96)
  const pos = g.attributes.position
  const cols = new Float32Array(pos.count * 3)
  const fR = new THREE.Color(COLORS.blue), fL = new THREE.Color(COLORS.blueLight), bR = new THREE.Color(COLORS.purple), bL = new THREE.Color(COLORS.teal)
  const deep = new THREE.Color(COLORS.blueDeep)
  const c = new THREE.Color(), c2 = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const side = THREE.MathUtils.smoothstep(x, -0.012, 0.012) // 0 = his right (-x), 1 = his left
    const back = THREE.MathUtils.smoothstep(-z, -0.06, 0.12)
    c.copy(fR).lerp(deep, THREE.MathUtils.smoothstep(-y, -0.25, 0.2)).lerp(fL, side)
    // his left side turns cyan towards the outside, as on the sheet
    c.lerp(new THREE.Color(COLORS.teal), side * THREE.MathUtils.smoothstep(x, 0.2, 0.33))
    // his right side gets more purple low on the belly
    c.lerp(new THREE.Color('#5a36dc'), (1 - side) * THREE.MathUtils.smoothstep(-y, 0.0, 0.3) * 0.55)
    c2.copy(bR).lerp(bL, side)
    c.lerp(c2, back)
    // soft contact shadow under the chin, where the big head sits on the body
    c.multiplyScalar(1 - 0.28 * THREE.MathUtils.smoothstep(y, 0.24, 0.37) * THREE.MathUtils.smoothstep(z, -0.1, 0.2))
    cols.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  const m = new THREE.Mesh(g, vinyl('#ffffff', { vertexColors: true }))
  m.scale.set(1, 1, 0.9)
  return m
}

export function buildRevy() {
  const M = {
    blue: vinyl(COLORS.blue),
    phone: vinyl('#1b47d4', { roughness: 0.22 }),
    white: vinyl(COLORS.white, { roughness: 0.3, clearcoatRoughness: 0.1, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.12 }),
    purple: vinyl(COLORS.purple),
    teal: vinyl(COLORS.teal),
    eye: vinyl(COLORS.eye, { roughness: 0.16, emissive: new THREE.Color('#05a6b2'), emissiveIntensity: 0.18 }),
    eyeLight: vinyl('#eafffe', { roughness: 0.2, emissive: new THREE.Color('#bff'), emissiveIntensity: 0.3 }),
    wood: new THREE.MeshStandardMaterial({ color: '#a8692c', roughness: 0.6 }),
    brush: vinyl('#ff9a1f', { roughness: 0.5, clearcoat: 0.3 }),
  }

  const root = new THREE.Group() // whole character, pivot at the feet (squash / jump / turn)
  root.name = 'revy'

  /* ---------------- legs: short thick columns on big round boots ---------------- */
  const leg = (s: number, mat: THREE.Material) => {
    const g = new THREE.Group() // hip joint
    g.position.set(s * 0.235, 0.82, 0)
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.42, 12, 40), mat)
    thigh.position.set(0, -0.3, 0)
    thigh.scale.set(1, 1, 0.95)
    const boot = ellipsoid(0.31, 0.2, 0.33, mat, 64)
    boot.position.set(s * 0.07, -0.62, 0.08)
    boot.rotation.y = s * 0.28 // toes turned out a little
    g.add(thigh, boot)
    return g
  }
  const legL = leg(-1, M.purple) // his right leg (viewer's left)
  const legR = leg(1, M.teal)
  root.add(legL, legR)

  /* ---------------- body ---------------- */
  const body = new THREE.Group() // pivot at the hips
  body.position.set(0, 0.82, 0)
  const torso = buildTorso()
  torso.position.set(0, 0.21, 0)
  torso.scale.set(1.3, 1.02, 1.04)
  body.add(torso)
  root.add(body)

  /* ---------------- head ---------------- */
  const head = new THREE.Group() // pivot at the neck
  head.position.set(0, 0.6, 0)
  head.scale.setScalar(1.08)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.16, 40), vinyl('#1442c8'))
  neck.position.set(0, 0.55, 0)
  body.add(neck)
  body.add(head)
  const helmet = new THREE.Group()
  helmet.add(buildHelmet(M.blue), buildPlate(M.white), buildRim(M.blue))
  helmet.position.set(0, 0.57, 0)
  head.add(helmet)

  // ear pods: thick round discs with a raised ring, like headphones
  for (const s of [-1, 1]) {
    const pod = new THREE.Group()
    const d = puck(0.28, 0.17, 0.1, M.phone, 64)
    const cap = ellipsoid(0.185, 0.07, 0.185, M.phone, 48) // a soft dome on the cushion
    cap.position.y = 0.17
    pod.add(d, cap)
    pod.rotation.z = -s * Math.PI / 2 // disc faces sideways
    pod.position.set(s * 0.535, 0.47, -0.04)
    pod.scale.set(1, 1, 1.02)
    head.add(pod)
  }

  // eyes: one group per expression, inside `face`, which turns around the head to "look"
  const face = new THREE.Group()
  face.position.copy(helmet.position)
  head.add(face)
  const EX = 0.205, EY = -0.07
  const onPlate = (obj: THREE.Object3D, s: number) => {
    const { p, n } = platePoint(s * EX, EY)
    obj.position.copy(p).addScaledVector(n, -0.012)
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
    return obj
  }
  // a raised glossy disc facing +z
  const disc = (r: number, mat: THREE.Material, h = 0.05) => {
    const m = puck(r, h, Math.min(r * 0.35, h * 0.8), mat, 56)
    m.rotation.x = Math.PI / 2
    return m
  }
  const eyes: Record<string, THREE.Group> = {}
  const mk = (name: string, build: (s: number) => THREE.Object3D) => {
    const g = new THREE.Group()
    for (const s of [-1, 1]) {
      const w = new THREE.Group()
      w.add(build(s))
      g.add(onPlate(w, s))
    }
    g.visible = false
    face.add(g)
    eyes[name] = g
  }
  mk('neutral', () => disc(0.15, M.eye, 0.06))
  const arc = () => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.036, 16, 40, Math.PI), M.eye)
    t.position.set(0, -0.035, 0.02)
    t.scale.set(1, 1, 0.7)
    return t
  }
  mk('happy', arc)
  mk('excited', (s) => {
    const g = new THREE.Group()
    for (const k of [-1, 1]) {
      const c = capsule(0.03, 0.1, M.eye)
      c.rotation.z = Math.PI / 2 + k * 0.55 * s
      c.position.set(s * 0.028, k * 0.034, 0.02)
      g.add(c)
    }
    return g
  })
  mk('focused', () => {
    const c = capsule(0.032, 0.14, M.eye)
    c.rotation.z = Math.PI / 2
    c.position.z = 0.02
    return c
  })
  mk('surprised', () => {
    const g = new THREE.Group()
    g.add(disc(0.172, M.eye, 0.06))
    const p = disc(0.055, M.eyeLight, 0.02)
    p.position.z = 0.05
    g.add(p)
    return g
  })
  // "ready" = a wink: his right eye (viewer's left) happy arc, the other open
  {
    const g = new THREE.Group()
    const l = new THREE.Group(); l.add(arc()); g.add(onPlate(l, -1))
    const r = new THREE.Group(); r.add(disc(0.15, M.eye, 0.06)); g.add(onPlate(r, 1))
    g.visible = false
    face.add(g)
    eyes.ready = g
  }

  /* ---------------- arms: thick tubes, a cuff ring and a glove hand ---------------- */
  const arm = (s: number) => {
    const g = new THREE.Group() // shoulder joint
    g.position.set(s * 0.45, 0.43, 0.0)
    const upper = capsule(0.14, 0.16, M.blue) // one smooth tube from the round shoulder to the elbow
    upper.position.set(0, -0.08, 0)
    const elbow = new THREE.Group()
    elbow.position.set(0, -0.2, 0)
    const fore = capsule(0.14, 0.08, M.blue)
    fore.position.set(0, -0.06, 0)
    const joint = ellipsoid(0.142, 0.142, 0.142, M.blue, 40)
    const cuff = puck(0.16, 0.075, 0.032, M.blue, 40)
    cuff.position.set(0, -0.19, 0)
    const hand = new THREE.Group()
    hand.position.set(0, -0.21, 0)
    const palm = ellipsoid(0.195, 0.185, 0.17, M.blue)
    palm.position.set(0, -0.11, 0)
    hand.add(palm)
    // Hand shapes, as on the character sheet: fist (rest), open (wave / present), point, thumbs up.
    const shapes: Record<string, THREE.Group> = {}
    const shape = (name: string) => { const g = new THREE.Group(); g.visible = false; hand.add(g); shapes[name] = g; return g }
    const curled = (g: THREE.Group, from: number) => { // curled fingers at the inner front of the glove
      for (let k = from; k < 4; k++) {
        const f = ellipsoid(0.06, 0.046, 0.065, M.blue, 32)
        f.position.set(-s * 0.085, -0.035 - k * 0.055, 0.075 - Math.abs(k - 1.5) * 0.02)
        g.add(f)
      }
    }
    const thumbIn = (g: THREE.Group) => {
      const t = capsule(0.06, 0.07, M.blue); t.position.set(-s * 0.055, -0.04, 0.13); t.rotation.set(0.2, 0, s * 1.2); g.add(t)
    }
    { const g = shape('fist'); curled(g, 0); thumbIn(g) }
    { // open glove: four fingers fanned out, thumb out to the side
      const g = shape('open')
      for (let k = 0; k < 4; k++) {
        const f = capsule(0.052, 0.11, M.blue)
        const ang = (k - 1.5) * 0.2
        f.position.set(s * (k - 1.5) * 0.072, -0.27 + Math.abs(k - 1.5) * 0.02, 0.0)
        f.rotation.z = -s * ang
        g.add(f)
      }
      const t = capsule(0.056, 0.09, M.blue); t.position.set(-s * 0.17, -0.1, 0.03); t.rotation.z = s * 0.95; g.add(t)
    }
    { // pointing: index finger straight out, the rest curled
      const g = shape('point')
      const idx = capsule(0.05, 0.16, M.blue); idx.position.set(-s * 0.06, -0.3, 0.03); g.add(idx)
      curled(g, 1); thumbIn(g)
    }
    { // thumbs up: fist with the thumb standing out
      const g = shape('thumb')
      curled(g, 0)
      const t = capsule(0.058, 0.11, M.blue); t.position.set(-s * 0.04, -0.27, 0.08); t.rotation.set(0.15, 0, 0); g.add(t)
    }
    hand.userData.set = (name: string) => { for (const [k, g] of Object.entries(shapes)) g.visible = k === name }
    hand.userData.set('fist')
    elbow.add(joint, fore, cuff, hand)
    elbow.rotation.set(-0.2, 0, -s * 0.18) // a soft bend, fists by the hips
    g.add(upper, elbow)
    g.rotation.z = s * 0.48 // arms hang out from the shoulders
    g.userData.rest = g.rotation.z
    g.userData.elbow = elbow
    g.userData.hand = hand
    return g
  }
  const armL = arm(-1)
  const armR = arm(1)
  body.add(armL, armR)

/* ---------------- broom (for the cleaning scene) ---------------- */
  const broom = new THREE.Group()
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 16), M.wood)
  stick.position.y = -0.2
  const brush = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.24, 24, 1, false), M.brush)
  brush.position.y = -0.62 // wide end down, on the floor
  brush.scale.set(1, 1, 0.45)
  broom.add(stick, brush)
  broom.position.set(0, -0.15, 0.06) // held in the right hand
  broom.rotation.z = 0.05
  broom.visible = false
  ;(armR.userData.hand as THREE.Group).add(broom)

  /* ---------------- ground shadow ---------------- */
  const size = 64
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2)
      const a = Math.max(0, 1 - d) ** 1.6
      data.set([40, 20, 90, Math.round(a * 140)], (y * size + x) * 4)
    }
  const tex = new THREE.DataTexture(data, size, size)
  tex.needsUpdate = true
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.002
  shadow.scale.set(1, 0.7, 1)

  const all = new THREE.Group()
  all.add(shadow, root)

  let current: string = ''
  const setFace = (face0: Face) => {
    const f = face0 === 'wink' ? 'ready' : face0
    if (f === current) return
    current = f
    for (const [k, g] of Object.entries(eyes)) g.visible = k === f
    if (!eyes[f]) eyes.neutral.visible = true
  }
  setFace('neutral')

  const elbowL = armL.userData.elbow as THREE.Group, elbowR = armR.userData.elbow as THREE.Group
  type Hand = 'fist' | 'open' | 'point' | 'thumb'
  /** Change a hand's shape: side 'L' (viewer's left) or 'R'. */
  const setHand = (side: 'L' | 'R' | 'both', h: Hand) => {
    if (side !== 'R') (armL.userData.hand as THREE.Group).userData.set(h)
    if (side !== 'L') (armR.userData.hand as THREE.Group).userData.set(h)
  }
  /** Elbows bend at rest and straighten as an arm is lifted or swung forward (called before each frame). */
  /** Extra elbow bend (radians, forearm forwards/up) that a pose can tween, on top of the automatic bend. */
  const bend = { L: 0, R: 0 }
  const autoElbows = () => {
    for (const [a, e, s, side] of [[armL, elbowL, -1, 'L'], [armR, elbowR, 1, 'R']] as const) {
      const lift = Math.max(0, Math.abs(a.rotation.z) - 0.48) / 0.7 + Math.max(0, -a.rotation.x - 0.3) / 0.8
      const k = 1 - Math.min(1, lift)
      e.rotation.z = -s * 0.18 * k
      e.rotation.x = -0.2 * k - 0.05 - bend[side]
    }
  }
  return { group: all, root, body, head, face, eyes, armL, armR, elbowL, elbowR, autoElbows, setHand, bend, legL, legR, broom, shadow, setFace }
}
export type RevyModel = ReturnType<typeof buildRevy>
