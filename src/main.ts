import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const modelUrl = new URL('../models/manStandingAnimatedFat.glb', import.meta.url).href

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="app-shell">
    <aside class="control-panel">
      <p class="eyebrow">Three.js Morph Viewer</p>
      <h1>Fat Shape Key Control</h1>
      <p class="panel-copy">
        Load the model from the <code>models</code> folder and control the detected fat morph target with a slider.
      </p>

      <label class="slider-group" for="fat-slider">
        <span class="slider-header">
          <span>Fat</span>
          <strong id="fat-value">0.00</strong>
        </span>
        <input id="fat-slider" type="range" min="0" max="1" step="0.01" value="0" />
      </label>

      <dl class="meta-list">
        <div>
          <dt>Model</dt>
          <dd>manStandingAnimatedFat.glb</dd>
        </div>
        <div>
          <dt>Selected mesh</dt>
          <dd id="mesh-name">Loading...</dd>
        </div>
        <div>
          <dt>Shape key</dt>
          <dd id="shape-key-name">Loading...</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd id="status-text">Initializing scene...</dd>
        </div>
      </dl>
    </aside>

    <main class="viewport-wrap">
      <div id="scene-root" class="scene-root"></div>
    </main>
  </div>
`

const sceneRoot = document.querySelector<HTMLDivElement>('#scene-root')
const slider = document.querySelector<HTMLInputElement>('#fat-slider')
const fatValue = document.querySelector<HTMLElement>('#fat-value')
const meshName = document.querySelector<HTMLElement>('#mesh-name')
const shapeKeyName = document.querySelector<HTMLElement>('#shape-key-name')
const statusText = document.querySelector<HTMLElement>('#status-text')

if (!sceneRoot || !slider || !fatValue || !meshName || !shapeKeyName || !statusText) {
  throw new Error('Required UI elements were not created.')
}

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xe8ecf1)
scene.fog = new THREE.Fog(0xe8ecf1, 8, 24)

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
camera.position.set(0, 1.6, 6)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
sceneRoot.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.target.set(0, 1.2, 0)

scene.add(new THREE.AmbientLight(0xffffff, 1.8))

const keyLight = new THREE.DirectionalLight(0xffffff, 2.4)
keyLight.position.set(4, 8, 6)
scene.add(keyLight)

const fillLight = new THREE.DirectionalLight(0xbfd7ff, 1.2)
fillLight.position.set(-5, 3, 4)
scene.add(fillLight)

const rimLight = new THREE.DirectionalLight(0xffd9b8, 1.1)
rimLight.position.set(-3, 5, -6)
scene.add(rimLight)

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(6, 64),
  new THREE.MeshStandardMaterial({ color: 0xcfd6df, roughness: 0.95, metalness: 0 }),
)
floor.rotation.x = -Math.PI / 2
floor.position.y = -1.15
scene.add(floor)

type MorphSelection = {
  mesh: THREE.Mesh
  meshLabel: string
  shapeKeyName: string
  influenceIndex: number
}

let activeMorph: MorphSelection | null = null

const updateSliderLabel = (value: number) => {
  fatValue.textContent = value.toFixed(2)
}

const applyMorphValue = (value: number) => {
  if (!activeMorph?.mesh.morphTargetInfluences) {
    return
  }

  activeMorph.mesh.morphTargetInfluences[activeMorph.influenceIndex] = value
  updateSliderLabel(value)
}

slider.addEventListener('input', (event) => {
  const value = Number((event.currentTarget as HTMLInputElement).value)
  applyMorphValue(value)
})

const resizeRenderer = () => {
  const width = sceneRoot.clientWidth
  const height = sceneRoot.clientHeight

  if (!width || !height) {
    return
  }

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
}

window.addEventListener('resize', resizeRenderer)
resizeRenderer()

const loader = new GLTFLoader()

const fitCameraToObject = (object: THREE.Object3D) => {
  const box = new THREE.Box3().setFromObject(object)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const maxSize = Math.max(size.x, size.y, size.z)
  const distance = maxSize * 1.6

  controls.target.copy(center)
  camera.position.set(center.x + distance * 0.25, center.y + size.y * 0.2, center.z + distance)
  camera.near = Math.max(0.1, distance / 100)
  camera.far = distance * 20
  camera.updateProjectionMatrix()
  controls.update()
}

const detectMorphTarget = (root: THREE.Object3D): MorphSelection | null => {
  const morphCandidates: MorphSelection[] = []

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) {
      return
    }

    const dictionary = child.morphTargetDictionary
    const influences = child.morphTargetInfluences

    if (!dictionary || !influences) {
      return
    }

    Object.entries(dictionary).forEach(([name, index]) => {
      morphCandidates.push({
        mesh: child,
        meshLabel: child.name || child.parent?.name || 'Unnamed mesh',
        shapeKeyName: name,
        influenceIndex: index,
      })
    })
  })

  if (morphCandidates.length === 0) {
    return null
  }

  const scored = morphCandidates
    .map((candidate) => {
      const meshText = `${candidate.mesh.name} ${candidate.mesh.parent?.name ?? ''}`.toLowerCase()
      const keyText = candidate.shapeKeyName.toLowerCase()
      let score = 0

      if (meshText.includes('fat')) {
        score += 4
      }

      if (keyText.includes('fat')) {
        score += 3
      }

      if (meshText.includes('body')) {
        score += 1
      }

      return { candidate, score }
    })
    .sort((left, right) => right.score - left.score)

  return scored[0].candidate
}

loader.load(
  modelUrl,
  (gltf) => {
    const model = gltf.scene

    model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })

    scene.add(model)
    fitCameraToObject(model)

    activeMorph = detectMorphTarget(model)

    if (!activeMorph) {
      slider.disabled = true
      meshName.textContent = 'No morph target found'
      shapeKeyName.textContent = 'Unavailable'
      statusText.textContent = 'The model loaded, but no shape keys were detected.'
      return
    }

    slider.disabled = false
    meshName.textContent = activeMorph.mesh.parent?.name || activeMorph.meshLabel
    shapeKeyName.textContent = activeMorph.shapeKeyName
    statusText.textContent = 'Model loaded. Drag the slider to adjust the fat shape key.'

    const initialValue = activeMorph.mesh.morphTargetInfluences?.[activeMorph.influenceIndex] ?? 0
    slider.value = initialValue.toString()
    applyMorphValue(initialValue)
  },
  undefined,
  (error) => {
    console.error(error)
    slider.disabled = true
    meshName.textContent = 'Load failed'
    shapeKeyName.textContent = 'Load failed'
    statusText.textContent = 'Unable to load the GLB model.'
  },
)

const clock = new THREE.Clock()

const animate = () => {
  requestAnimationFrame(animate)

  const elapsed = clock.getElapsedTime()
  floor.material.opacity = 1
  keyLight.position.x = 4 + Math.sin(elapsed * 0.5) * 0.35

  controls.update()
  renderer.render(scene, camera)
}

animate()
