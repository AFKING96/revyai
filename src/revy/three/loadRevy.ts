import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import url from '../assets/revy.glb?url'

/**
 * Revy_Final_Web.glb from the team's Blender file, loaded once and copied for each Revy on the page.
 * Pages that block network requests (previews inside other apps) can't fetch even an inlined
 * "data:" file, so an inlined model is decoded in memory, and its texture is decoded from bytes,
 * without making any request at all.
 */
let loading: Promise<GLTF> | null = null

function bytesOf(dataUrl: string): ArrayBuffer {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out.buffer
}

/** Decode the model's own pictures from their bytes (no blob: or data: request). */
const textureFromBytes = (parser: any) => ({
  name: 'revy-texture-from-bytes',
  loadTexture(index: number) {
    const def = parser.json.textures?.[index]
    const img = def && parser.json.images?.[def.source]
    if (!img || img.bufferView === undefined) return null
    return parser.getDependency('bufferView', img.bufferView).then(async (buf: ArrayBuffer) => {
      const type = img.mimeType || 'image/png'
      let source: any
      if (typeof createImageBitmap === 'function') {
        source = await createImageBitmap(new Blob([buf], { type }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' } as any)
      } else {
        let s = ''
        const b = new Uint8Array(buf)
        for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
        source = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = `data:${type};base64,${btoa(s)}` })
      }
      const t = new THREE.Texture(source)
      t.flipY = false
      t.needsUpdate = true
      const samp = parser.json.samplers?.[def.sampler]
      if (samp?.wrapS === 33071) t.wrapS = THREE.ClampToEdgeWrapping
      if (samp?.wrapT === 33071) t.wrapT = THREE.ClampToEdgeWrapping
      return t
    })
  },
})

export const preloadRevy = () =>
  (loading ||= new Promise<GLTF>((resolve, reject) => {
    const loader = new GLTFLoader()
    loader.register(textureFromBytes as any)
    if (url.startsWith('data:')) loader.parse(bytesOf(url), '', resolve, reject)
    else loader.load(url, resolve, undefined, reject)
  }))
export const revyModelCopy = (): Promise<THREE.Object3D> => preloadRevy().then((g) => cloneSkinned(g.scene))
