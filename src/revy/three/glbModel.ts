import * as THREE from 'three'

/**
 * Revy from the team's own Blender model (Revy_Final_Web.glb, rigged with bones).
 *
 * Every animation in the site moves a small set of plain "handles" (root, body, head, arms,
 * elbows, legs, face), the same ones the older code-built Revy had. Before each frame,
 * sync() turns each handle's change from its rest pose into a turn of the matching bone,
 * so the walk, the fall, the waves and the pointing all play on the real model.
 */
export type Face = 'neutral' | 'happy' | 'excited' | 'focused' | 'surprised' | 'ready' | 'wink'
type Hand = 'fist' | 'open' | 'point' | 'thumb'

/** Height the model is scaled to (the camera framing and all moves use this size). */
const HEIGHT = 2.62

const Q = () => new THREE.Quaternion()
const handle = (y = 0) => { const g = new THREE.Group(); g.position.y = y; return g }

export function buildRevy() {
  const all = new THREE.Group()
  const root = new THREE.Group() // whole character, pivot at the feet (squash / jump / turn)
  root.name = 'revy'
  all.add(root)

  // handles that the animations move (none of them is drawn)
  const body = handle(0.82)
  const head = handle(0.6)
  const face = handle()
  const legL = handle(0.82), legR = handle(0.82)
  const arm = (s: number) => {
    const g = handle()
    g.rotation.z = s * 0.48
    g.userData.rest = g.rotation.z
    const elbow = handle()
    elbow.rotation.set(-0.25, 0, -s * 0.18)
    g.userData.elbow = elbow
    g.add(elbow)
    return g
  }
  const armL = arm(-1), armR = arm(1) // armL = viewer's left (his right side), like before
  const elbowL = armL.userData.elbow as THREE.Group, elbowR = armR.userData.elbow as THREE.Group
  const bend = { L: 0, R: 0 }

  // expressions: kept as named flags so callers can see which one shows
  const eyes: Record<string, THREE.Object3D> = {}
  for (const n of ['neutral', 'happy', 'excited', 'focused', 'surprised', 'ready', 'wink']) { eyes[n] = new THREE.Object3D(); eyes[n].visible = false }
  let face0: Face = 'neutral'
  const setFace = (f: Face) => { face0 = f; for (const [k, o] of Object.entries(eyes)) o.visible = k === f }
  setFace('neutral')

  let hands: Record<'L' | 'R', Hand> = { L: 'fist', R: 'fist' }
  const setHand = (side: 'L' | 'R' | 'both', h: Hand) => {
    if (side !== 'R') hands.L = h
    if (side !== 'L') hands.R = h
  }

  /** Elbows bend at rest and straighten as an arm is lifted or swung forward. */
  const autoElbows = () => {
    for (const [a, e, s, side] of [[armL, elbowL, -1, 'L'], [armR, elbowR, 1, 'R']] as const) {
      const lift = Math.max(0, Math.abs(a.rotation.z) - 0.48) / 0.7 + Math.max(0, -a.rotation.x - 0.3) / 0.8
      const k = 1 - Math.min(1, lift)
      e.rotation.z = -s * 0.18 * k
      e.rotation.x = -0.2 * k - 0.05 - bend[side]
    }
  }

  /* ---------------- broom (cleaning scene), held in his right glove ---------------- */
  const broom = new THREE.Group()
  {
    const wood = new THREE.MeshStandardMaterial({ color: '#a8692c', roughness: 0.6 })
    const brushM = new THREE.MeshPhysicalMaterial({ color: '#ff9a1f', roughness: 0.5, clearcoat: 0.3 })
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 16), wood)
    stick.position.y = -0.2
    const brush = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.24, 24, 1, false), brushM)
    brush.position.y = -0.62
    brush.scale.set(1, 1, 0.45)
    broom.add(stick, brush)
    broom.visible = false
  }

  /* ---------------- soft ground shadow ---------------- */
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
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.002
  shadow.scale.set(1.1, 0.7, 1)
  all.add(shadow)

  /* ---------------- the real model, once loaded ---------------- */
  type Link = { bone: THREE.Bone; h: THREE.Object3D; q0: THREE.Quaternion; F: THREE.Quaternion; G: THREE.Quaternion; Gi: THREE.Quaternion; bind: THREE.Quaternion; pos0: THREE.Vector3; p0: number; posScale: number }
  let links: Link[] = []
  let eyeBones: { bone: THREE.Bone; s0: THREE.Vector3; p0: THREE.Vector3; axY: 'x' | 'y' | 'z'; axX: 'x' | 'y' | 'z'; side: number }[] = []
  let thumbs: { bone: THREE.Bone; bind: THREE.Quaternion; side: 'L' | 'R'; s: number; G: THREE.Quaternion; Gi: THREE.Quaternion }[] = []
  let ready = false
  let k = 1

  const attach = (model: THREE.Object3D) => {
    model.updateMatrixWorld(true)
    const box = new THREE.Box3()
    model.traverse((o: any) => {
      if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox?.(); if (o.boundingBox) box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld)); o.frustumCulled = false }
      if (o.isMesh) { for (const m of [].concat(o.material)) if ('envMapIntensity' in (m as any)) (m as any).envMapIntensity = 0.5 }
    })
    const h0 = box.isEmpty() ? 0.946 : box.max.y - box.min.y
    k = HEIGHT / h0
    model.scale.setScalar(k)
    model.position.y = -(box.isEmpty() ? 0 : box.min.y) * k
    root.add(model)
    model.updateMatrixWorld(true)

    const bones: Record<string, THREE.Bone[]> = {}
    model.traverse((o: any) => { if (o.isBone) { const key = o.name.replace(/_[LR]$/, ''); (bones[key] ||= []).push(o) } })
    // rotation of an object relative to the character (root at rest)
    const rootQi = root.getWorldQuaternion(Q()).invert()
    const charQ = (o: THREE.Object3D) => rootQi.clone().multiply(o.getWorldQuaternion(Q()))
    const sideOf = (b: THREE.Object3D) => Math.sign(root.worldToLocal(b.getWorldPosition(new THREE.Vector3())).x) || 1
    const pick = (key: string, s: number) => (bones[key] || []).find((b) => sideOf(b) === s)
    const link = (bone: THREE.Bone | undefined, h: THREE.Object3D, F = Q(), p0 = h.position.y) => {
      if (!bone) return
      const G = bone.parent ? charQ(bone.parent) : Q()
      links.push({ bone, h, q0: h.quaternion.clone(), F, G, Gi: G.clone().invert(), bind: bone.quaternion.clone(), pos0: bone.position.clone(), p0, posScale: 1 / (k * (bone.parent ? bone.parent.getWorldScale(new THREE.Vector3()).y / k : 1)) })
    }
    link(bones.Spine?.[0], body)
    link(bones.Head?.[0], head, Q(), head.position.y)
    for (const [s, a, e, l] of [[-1, armL, elbowL, legL], [1, armR, elbowR, legR]] as const) {
      link(pick('UpperArm', s), a)
      link(pick('Forearm', s), e, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a.userData.rest)))
      link(pick('Thigh', s), l)
      const th = pick('Thumb', s)
      if (th) { const G = charQ(th.parent!); thumbs.push({ bone: th, bind: th.quaternion.clone(), side: s < 0 ? 'L' : 'R', s, G, Gi: G.clone().invert() }) }
    }
    // the eyes: squash / move each eye bone for expressions and for looking around
    for (const s of [-1, 1]) {
      const b = pick('Eye', s)
      if (!b) continue
      const wq = charQ(b).invert()
      const axisFor = (v: THREE.Vector3) => { const l = v.applyQuaternion(wq); const a = [Math.abs(l.x), Math.abs(l.y), Math.abs(l.z)]; return (['x', 'y', 'z'] as const)[a.indexOf(Math.max(...a))] }
      eyeBones.push({ bone: b, s0: b.scale.clone(), p0: b.position.clone(), axY: axisFor(new THREE.Vector3(0, 1, 0)), axX: axisFor(new THREE.Vector3(1, 0, 0)), side: s })
    }
    // broom in his right glove (viewer's right), kept upright in character space
    const handR = pick('Hand', 1)
    if (handR) {
      handR.add(broom)
      broom.scale.setScalar(1 / handR.getWorldScale(new THREE.Vector3()).y * root.getWorldScale(new THREE.Vector3()).y)
      broom.quaternion.copy(charQ(handR).invert())
      broom.position.set(0, 0.035, 0.02)
    }
    ready = true
  }

  /** Backup if the model file can't be loaded: the older code-built Revy, driven by the same handles. */
  let backup: any = null
  const attachBackup = (m: any) => {
    backup = m
    m.shadow.visible = false
    root.add(m.root)
    ready = true
  }
  const syncBackup = () => {
    const m = backup
    m.body.position.copy(body.position); m.body.rotation.copy(body.rotation)
    m.head.rotation.copy(head.rotation); m.face.rotation.copy(face.rotation)
    m.armL.rotation.copy(armL.rotation); m.armR.rotation.copy(armR.rotation)
    m.legL.rotation.copy(legL.rotation); m.legR.rotation.copy(legR.rotation)
    m.legL.position.y = legL.position.y; m.legR.position.y = legR.position.y
    m.bend.L = bend.L; m.bend.R = bend.R
    m.autoElbows()
    m.setHand('L', hands.L); m.setHand('R', hands.R)
    m.setFace(face0)
    m.broom.visible = broom.visible
  }

  const tq = Q(), tq2 = Q(), te = new THREE.Euler(), tv = new THREE.Vector3()
  /** Copy the handles' poses onto the bones (call before each frame). */
  const sync = () => {
    if (!ready) return
    if (backup) return syncBackup()
    for (const L of links) {
      // change of the handle from its rest pose, in its parent's frame -> character frame -> bone's parent frame
      tq.copy(L.h.quaternion).multiply(tq2.copy(L.q0).invert())
      tq.premultiply(L.F).multiply(tq2.copy(L.F).invert())
      L.bone.quaternion.copy(L.Gi).multiply(tq).multiply(L.G).multiply(L.bind)
      const dy = L.h.position.y - L.p0
      tv.set(0, dy * L.posScale, 0).applyQuaternion(L.Gi)
      L.bone.position.copy(L.pos0).add(tv)
    }
    // thumbs: tucked for a fist, out for an open glove, straight up for a thumbs up
    for (const t of thumbs) {
      const h = hands[t.side]
      if (h === 'thumb') te.set(-0.35, 0, -t.s * 1.1)
      else if (h === 'open') te.set(0, 0, -t.s * 0.5)
      else if (h === 'point') te.set(0.2, 0, t.s * 0.25)
      else te.set(0, 0, 0)
      tq.setFromEuler(te)
      t.bone.quaternion.copy(t.Gi).multiply(tq).multiply(t.G).multiply(t.bind)
    }
    // eyes
    const f = face0
    for (const e of eyeBones) {
      let sy = 1, sx = 1, oy = 0
      if (f === 'happy') { sy = 0.55; sx = 1.06; oy = 0.014 }
      else if (f === 'excited') { sy = 1.14; sx = 1.14 }
      else if (f === 'surprised') { sy = 1.24; sx = 1.18 }
      else if (f === 'focused') { sy = 0.62; oy = -0.004 }
      else if (f === 'ready') { sy = 0.8; oy = 0.004 }
      else if (f === 'wink') { if (e.side < 0) { sy = 0.12; oy = 0.01 } else { sy = 0.9 } }
      e.bone.scale.copy(e.s0)
      e.bone.scale[e.axY] *= sy
      e.bone.scale[e.axX] *= sx
      // look: slide the eyes a little across the visor
      e.bone.position.copy(e.p0)
      e.bone.position.x += Math.sin(face.rotation.y) * 0.05
      e.bone.position.y += -Math.sin(face.rotation.x) * 0.04 + oy
    }
  }

  return { group: all, root, body, head, face, eyes, armL, armR, elbowL, elbowR, autoElbows, setHand, bend, legL, legR, broom, shadow, setFace, attach, attachBackup, sync, isReady: () => ready }
}
export type RevyModel = ReturnType<typeof buildRevy>
