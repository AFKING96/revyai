import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildRevy } from './glbModel'

export type ViewOpts = {
  canvas?: HTMLCanvasElement
  context?: WebGLRenderingContext // for offline rendering in tests
  width: number
  height: number
  pixelRatio?: number
  /** world-space box the camera must keep in frame */
  frame?: { top: number; bottom: number }
}

/** A small transparent WebGL view with one Revy in it, lit like the character sheet. */
export function createView(o: ViewOpts) {
  const renderer = new THREE.WebGLRenderer({
    canvas: o.canvas ?? (fakeCanvas(o.width, o.height) as unknown as HTMLCanvasElement),
    context: o.context as any,
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(o.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.outputColorSpace = THREE.SRGBColorSpace

  const scene = new THREE.Scene()
  try {
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture
    pmrem.dispose()
  } catch {
    /* no environment reflections on very old GPUs */
  }
  scene.add(new THREE.HemisphereLight('#ffffff', '#5b63a8', 0.55))
  const key = new THREE.DirectionalLight('#ffffff', 2.5)
  key.position.set(-2.5, 5, 5)
  const front = new THREE.DirectionalLight('#ffffff', 0.9)
  front.position.set(0.5, 1.5, 8)
  const rim = new THREE.DirectionalLight('#9fe8ff', 1.4)
  rim.position.set(4, 3, -3)
  const fill = new THREE.DirectionalLight('#ffffff', 0.35)
  fill.position.set(5, 1, 4)
  scene.add(key, front, rim, fill)

  const revy = buildRevy()
  scene.add(revy.group)

  const camera = new THREE.PerspectiveCamera(24, o.width / o.height, 0.1, 100)
  const frame = o.frame ?? { top: 2.95, bottom: -0.12 }
  const place = (w: number, h: number) => {
    camera.aspect = w / h
    const midY = (frame.top + frame.bottom) / 2
    const halfH = (frame.top - frame.bottom) / 2
    const dist = halfH / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    camera.position.set(0, midY + 0.1, dist + 0.6)
    camera.lookAt(0, midY, 0)
    camera.updateProjectionMatrix()
  }
  const resize = (w: number, h: number) => {
    renderer.setSize(w, h, false)
    place(w, h)
  }
  resize(o.width, o.height)

  const render = () => { revy.autoElbows(); revy.sync(); renderer.render(scene, camera) }
  const dispose = () => {
    renderer.dispose()
    scene.traverse((ob: any) => {
      ob.geometry?.dispose?.()
      ob.material?.dispose?.()
    })
  }
  return { renderer, scene, camera, revy, render, resize, dispose }
}
export type RevyView = ReturnType<typeof createView>

function fakeCanvas(width: number, height: number) {
  return { width, height, style: {}, addEventListener() {}, removeEventListener() {}, getContext() { return null } }
}
