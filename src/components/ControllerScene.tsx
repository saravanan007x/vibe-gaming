import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { Box3, CanvasTexture, Euler, MathUtils, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'
import type { Group, Material } from 'three'

export interface ControllerInput {
  x: number
  y: number
  scroll: number
  yaw: number
  pitch: number
  dragging: boolean
}

const modelPath = import.meta.env.BASE_URL + 'models/dualsense.glb'
const rest: [number, number, number] = [.26, -.32, .32]
const faceButtons = ['triangle', 'circle', 'cross', 'square']

function buttonMark(symbol: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  if (!context) return null
  context.strokeStyle = '#fff'
  context.lineWidth = 7
  context.lineJoin = 'round'
  context.lineCap = 'round'
  context.beginPath()
  switch (symbol) {
    case 'triangle':
      context.moveTo(64, 26)
      context.lineTo(102, 95)
      context.lineTo(26, 95)
      context.closePath()
      break
    case 'circle':
      context.arc(64, 64, 36, 0, Math.PI * 2)
      break
    case 'cross':
      context.moveTo(36, 36)
      context.lineTo(92, 92)
      context.moveTo(92, 36)
      context.lineTo(36, 92)
      break
    case 'square':
      context.rect(32, 32, 64, 64)
      break
  }
  context.stroke()
  return new CanvasTexture(canvas)
}

function Controller({ input, onReady }: { input: RefObject<ControllerInput>; onReady: () => void }) {
  const orbit = useRef<Group>(null)
  const hasRendered = useRef(false)
  const { scene } = useGLTF(modelPath, false)
  const { controller, materials, markings } = useMemo(() => {
    const controller = scene.clone(true)
    const materials = new Map<Material, Material>()

    const relight = (source: Material) => {
      const existing = materials.get(source)
      if (existing) return existing
      const next = source.clone()
      if (next instanceof MeshStandardMaterial) {
        switch (next.name) {
          case 'front_body':
          case 'VRayMtl55':
            next.color.set('#f5f6ff')
            next.metalness = .035
            next.roughness = .37
            break
          case 'Material.002':
            next.color.set('#dae4fa')
            next.metalness = .08
            next.roughness = .24
            break
          case 'Material.008':
            next.color.set('#1356ed')
            next.emissive.set('#176dff')
            next.emissiveIntensity = 1.1
            break
          case 'VRayMtl33':
          case 'VRayMtl37':
          case 'front_body.001':
          case 'front_body.002':
            next.metalness = .08
            next.roughness = .53
            break
        }
      }
      materials.set(source, next)
      return next
    }

    const markings: Mesh<DecalGeometry, MeshStandardMaterial>[] = []
    controller.updateMatrixWorld(true)
    controller.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.material = Array.isArray(object.material) ? object.material.map(relight) : relight(object.material)
      const symbol = object.userData.control
      if (!faceButtons.includes(symbol)) return
      if (object.name.includes('symbol-decal')) object.visible = false
      if (!object.name.includes('__cap__')) return

      const bounds = new Box3().setFromObject(object)
      const center = bounds.getCenter(new Vector3())
      center.z = bounds.max.z - .015
      const map = buttonMark(symbol)
      if (!map) return
      const decal = new DecalGeometry(object, center, new Euler(), new Vector3(.17, .17, .11))
      const material = new MeshStandardMaterial({
        map, color: '#425372', transparent: true, depthWrite: false, roughness: .58,
        polygonOffset: true, polygonOffsetFactor: -4,
      })
      const mark = new Mesh(decal, material)
      mark.renderOrder = 3
      markings.push(mark)
    })
    controller.add(...markings)
    const bounds = new Box3().setFromObject(controller)
    const scale = 5.2 / bounds.getSize(new Vector3()).x
    controller.scale.setScalar(scale)
    controller.position.copy(bounds.getCenter(new Vector3())).multiplyScalar(-scale)
    return { controller, materials, markings }
  }, [scene])

  useEffect(() => () => {
    materials.forEach((material) => material.dispose())
    markings.forEach((mark) => {
      mark.geometry.dispose()
      mark.material.map?.dispose()
      mark.material.dispose()
    })
  }, [materials, markings])

  useFrame(({ clock }, delta) => {
    const group = orbit.current
    if (!group) return
    if (!hasRendered.current) {
      hasRendered.current = true
      onReady()
    }

    const { x, y, scroll, yaw, pitch, dragging } = input.current
    const spin = Math.min(scroll / 640, 1)
    const follow = dragging ? 0 : 1
    const ease = dragging ? 15 : 5
    group.rotation.x = MathUtils.damp(group.rotation.x, rest[0] + pitch + y * .22 * follow + spin * .18, ease, delta)
    group.rotation.y = MathUtils.damp(group.rotation.y, rest[1] + yaw + x * .5 * follow + spin * 1.65, ease, delta)
    group.rotation.z = MathUtils.damp(group.rotation.z, rest[2] + x * .09 * follow - spin * .22, ease, delta)
    group.scale.setScalar(1 - .09 * Math.abs(Math.sin(group.rotation.y - rest[1])))
    group.position.y = (dragging ? 0 : Math.sin(clock.elapsedTime * 1.15) * .057) - spin * .1
  })

  return <group ref={orbit} rotation={rest}><primitive object={controller} dispose={null} /></group>
}

export default function ControllerScene({ input, active, onReady }: { input: RefObject<ControllerInput>; active: boolean; onReady: () => void }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 8.5], fov: 35 }}
      frameloop={active ? 'always' : 'demand'} gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => { gl.setClearAlpha(0); gl.toneMappingExposure = 1.1 }}>
      <hemisphereLight args={['#e6edff', '#343958', 1.02]} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} color="#f6f8ff" />
      <directionalLight position={[3, 2, -4]} intensity={2.8} color="#4b9dff" />
      <pointLight position={[4, -1, 2]} intensity={21} color="#177bff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3.6} color="#e3edff" position={[-2, 3, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={4.7} color="#4f9dff" position={[4, -.5, -.6]} rotation={[0, Math.PI / 2, 0]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#a3d3ff" position={[0, -3, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[4, 1, 1]} />
      </Environment>
      <Controller input={input} onReady={onReady} />
    </Canvas>
  )
}
