import {
  Box3, CanvasTexture, DirectionalLight, DoubleSide, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, OrthographicCamera, Scene, SRGBColorSpace,
  Texture, Vector3, WebGLRenderer, type Material,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Garment, GarmentPrint } from '../commerce/garments'

interface Orientation {
  yaw: number
  dragging: boolean
}

function loadPrint(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The garment print could not be loaded.'))
    image.src = url
  })
}

function compositePrint(image: HTMLImageElement, print: GarmentPrint, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const context = canvas.getContext('2d', { willReadFrequently: print.knockOutBlack })
  if (!context) throw new Error('The garment texture could not be created.')

  const sourceWidth = image.naturalWidth
  const sourceHeight = image.naturalHeight
  const width = (print.width ?? .75) * canvas.width
  const height = width * sourceHeight / sourceWidth * (print.panelAspect ?? 1)
  context.drawImage(image, canvas.width * (print.x ?? .5) - width / 2,
    canvas.height * (print.y ?? .5) - height / 2, width, height)

  if (print.knockOutBlack) {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    for (let index = 0; index < pixels.data.length; index += 4) {
      const { data } = pixels
      const strength = Math.max(data[index], data[index + 1], data[index + 2])
      data[index + 3] *= Math.min(1, Math.max(0, (strength - 18) / 36))
    }
    context.putImageData(pixels, 0, 0)
  }

  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = color
  context.fillRect(0, 0, canvas.width, canvas.height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.flipY = false
  texture.anisotropy = 4
  return texture
}

export function createGarmentScene(
  canvas: HTMLCanvasElement,
  garment: Garment,
  orientation: () => Orientation,
  onReady: () => void,
  onFailure: () => void,
) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  const scene = new Scene()
  const pivot = new Group()
  scene.add(pivot, new HemisphereLight('#f1f3ff', '#777267', 1.65))

  const key = new DirectionalLight('#faf0dd', 2.6)
  key.position.set(-3, 4, 5)
  const rim = new DirectionalLight('#dce7ff', 2.4)
  rim.position.set(3, 2, -4)
  scene.add(key, rim)

  const camera = new OrthographicCamera(-1, 1, 1, -1, .1, 15)
  camera.position.z = 5

  const geometries = new Set<Mesh['geometry']>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let visible = false
  let ready = false
  let hasDrawn = false
  let disposed = false
  let previousFrame: number | undefined
  let idleTime = 0
  let yaw = orientation().yaw

  function render(time: number) {
    frame = 0
    if (disposed || !ready) return
    const target = orientation()
    if (!motion.matches && !target.dragging && previousFrame !== undefined) {
      idleTime = (idleTime + Math.min(time - previousFrame, 64)) % 24_000
    }
    previousFrame = time
    // The cosine eases to a stop after one turn, then unwinds to the starting angle.
    const idleYaw = Math.PI * (1 - Math.cos(idleTime * Math.PI / 12_000))
    const easing = motion.matches ? 1 : .2
    yaw += (target.yaw + idleYaw - yaw) * easing
    pivot.rotation.y = yaw
    renderer.render(scene, camera)
    if (!hasDrawn) {
      hasDrawn = true
      onReady()
    }
    if (!motion.matches) requestRender()
  }

  function requestRender() {
    if (!frame && visible && ready && !disposed) frame = requestAnimationFrame(render)
  }

  const size = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!height || !width) return
    const aspect = width / height
    const halfHeight = Math.max(1.21, 1.17 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    requestRender()
  })
  size.observe(canvas)
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) requestRender()
    else {
      cancelAnimationFrame(frame)
      frame = 0
      previousFrame = undefined
    }
  })
  intersection.observe(canvas)
  motion.addEventListener('change', requestRender)

  function releaseResources() {
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
    textures.forEach((texture) => texture.dispose())
    geometries.clear()
    materials.clear()
    textures.clear()
  }

  function dispose() {
    if (disposed) return
    disposed = true
    size.disconnect()
    intersection.disconnect()
    motion.removeEventListener('change', requestRender)
    canvas.removeEventListener('webglcontextlost', fail)
    cancelAnimationFrame(frame)
    releaseResources()
    renderer.dispose()
    renderer.forceContextLoss()
  }

  function fail() {
    if (disposed) return
    dispose()
    onFailure()
  }

  canvas.addEventListener('webglcontextlost', fail)

  async function prepare() {
    const { scene: model } = await new GLTFLoader().loadAsync(garment.modelUrl)
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return
      geometries.add(object.geometry)
      const originals = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of originals) {
        materials.add(material)
        for (const value of Object.values(material)) {
          if (value instanceof Texture) textures.add(value)
        }
      }
    })
    if (disposed) {
      releaseResources()
      return
    }
    if (!geometries.size) throw new Error('The garment model contains no meshes.')

    const swatches = new Map<string, MeshStandardMaterial>()
    const cloth = (map?: Texture, color = garment.color) => {
      const material = new MeshStandardMaterial({
        map: map ?? null, color: map ? '#ffffff' : color, side: DoubleSide,
        roughness: garment.roughness ?? .95, metalness: 0,
      })
      materials.add(material)
      return material
    }
    const plain = cloth()
    swatches.set('trim', cloth(undefined, '#242524'))
    await Promise.all(Object.entries(garment.prints ?? {}).map(async ([zone, print]) => {
      const image = await loadPrint(print.url)
      if (disposed) return
      const texture = compositePrint(image, print, garment.color)
      textures.add(texture)
      swatches.set(zone, cloth(texture))
    }))
    if (disposed) return

    model.traverse((object) => {
      if (!(object instanceof Mesh)) return
      if (!object.geometry.hasAttribute('normal')) object.geometry.computeVertexNormals()
      const replace = (material: Material) => swatches.get(material.name) ?? plain
      object.material = Array.isArray(object.material) ? object.material.map(replace) : replace(object.material)
    })

    const bounds = new Box3().setFromObject(model)
    const dimensions = bounds.getSize(new Vector3())
    const scale = 2 / Math.max(dimensions.x, dimensions.y, dimensions.z)
    const fitted = new Group()
    fitted.scale.setScalar(scale)
    fitted.position.copy(bounds.getCenter(new Vector3())).multiplyScalar(-scale)
    fitted.add(model)
    pivot.add(fitted)
    ready = true
    requestRender()
  }

  void prepare().catch(fail)
  return { dispose, requestRender }
}
