import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { ArrowDown, AudioLines, Crosshair, MoveUpRight, RotateCw } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { BinaryScrambleText, MagneticButton } from './MotionElements'
import { media } from '../content'
import type { ControllerInput } from './ControllerScene'

const Scene = lazy(() => import('./ControllerScene'))

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function ParticleField() {
  const surface = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = surface.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || reduce) return
    const points = Array.from({ length: 35 }, () => ({
      x: Math.random(), y: Math.random(), radius: .5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2, speed: 3 + Math.random() * 12,
    }))
    let width = 0, height = 0, current = 0, frame = 0
    const pointer = { x: 0, y: 0 }
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const draw = (timestamp: number) => {
      if (timestamp - current > 31) {
        current = timestamp
        context.clearRect(0, 0, width, height)
        for (const point of points) {
          const time = timestamp * .001
          const x = point.x * width + Math.sin(time * .35 + point.phase) * 12 + pointer.x * point.radius * 9
          const y = (point.y * height + height - (time * point.speed) % height) % height + pointer.y * point.radius * 7
          context.fillStyle = `rgba(58, 150, 255, ${.2 + .28 * (1 + Math.sin(time + point.phase))})`
          context.fillRect(x, y, point.radius, point.radius)
        }
      }
      frame = requestAnimationFrame(draw)
    }
    const move = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - .5) * 2
      pointer.y = (event.clientY / window.innerHeight - .5) * 2
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    resize()
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [reduce])
  return <canvas ref={surface} className="hero-particles" aria-hidden="true" />
}

export function Interactive3DController() {
  const tracking = useRef<ControllerInput>({ x: 0, y: 0, scroll: 0, yaw: 0, pitch: 0, dragging: false })
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const [active, setActive] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const target = stage.current
    if (!target) return

    const canRender = () => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2')
        if (!gl) return false
        gl.getExtension('WEBGL_lose_context')?.loseContext()
        return true
      } catch { return false }
    }

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const lowCapacity = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2
    const shouldRender = !reduce && !lowCapacity && !connection?.saveData
    let idle: number | undefined
    const observe = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting)
      if (entry.isIntersecting && shouldRender && idle === undefined) {
        idle = window.setTimeout(() => {
          if (canRender()) setMounted(true)
        }, 130)
      }
    })
    observe.observe(target)
    const move = (event: PointerEvent) => {
      const box = target.getBoundingClientRect()
      tracking.current.x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1))
      tracking.current.y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1))
    }
    const scroll = () => { tracking.current.scroll = window.scrollY }
    const contextLost = () => { setReady(false); setMounted(false) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    target.addEventListener('webglcontextlost', contextLost, true)
    return () => {
      clearTimeout(idle)
      observe.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
      target.removeEventListener('webglcontextlost', contextLost, true)
    }
  }, [reduce])

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!ready || reduce || !event.isPrimary || event.button !== 0) return
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    tracking.current.dragging = true
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const pointer = drag.current
    if (!pointer || pointer.id !== event.pointerId) return
    tracking.current.yaw += (event.clientX - pointer.x) * .012
    const pitch = tracking.current.pitch + (event.clientY - pointer.y) * .009
    tracking.current.pitch = Math.max(-1.3, Math.min(1.3, pitch))
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    tracking.current.dragging = false
  }

  const interactive = ready && !reduce
  return (
    <div className="controller-stage" ref={stage}>
      <div className="controller-orbits" aria-hidden="true"><i /><i /><i /><i /><span /><b /></div>
      <div className="controller-coordinates" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className={'controller-model' + (interactive ? ' model-ready' : '')}
        onPointerDown={startDrag} onPointerMove={moveDrag} onLostPointerCapture={endDrag}>
        <img className="controller-fallback" src={media('hero-controller')} fetchPriority="high" alt="White PlayStation DualSense controller lit in blue" width="755" height="550" draggable={false} />
        {mounted && !reduce && <SceneBoundary onFailure={() => setReady(false)}><Suspense fallback={null}><div className="controller-canvas" aria-hidden="true">
          <Scene input={tracking} active={active} onReady={() => setReady(true)} />
        </div></Suspense></SceneBoundary>}
      </div>
      <div className="controller-hud">
        <Crosshair size={15} aria-hidden="true" /><span>{interactive ? 'DRAG TO ROTATE' : 'DUALSENSE'}</span>
        {interactive && <button type="button" className="controller-turn" aria-label="Rotate controller" title="Rotate controller"
          onClick={() => { tracking.current.yaw += Math.PI / 2 }}><RotateCw size={15} /></button>}
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <ParticleField />
      <div className="shell hero-shell">
        <div className="hero-copy">
          <div className="hero-tag"><AudioLines size={15} aria-hidden="true" /><span>THE ULTIMATE GAMING ARENA</span></div>
          <h1 id="hero-title" className="display hero-heading">
            <span><BinaryScrambleText>REALITY ENDS.</BinaryScrambleText></span>
            <span className="electric"><BinaryScrambleText>GAMING BEGINS.</BinaryScrambleText></span>
          </h1>
          <p>Enter the ultimate gaming experience at Vibe Gaming.</p>
          <div className="hero-actions">
            <MagneticButton href="#arena" icon={<MoveUpRight size={16} />}>Explore the Arena</MagneticButton>
            <MagneticButton href="#booking" variant="outline">Book Your Session</MagneticButton>
          </div>
        </div>
        <Interactive3DController />
        <a href="#experiences" className="scroll-cue"><span><ArrowDown size={14} /></span>SCROLL TO EXPLORE</a>
      </div>
    </section>
  )
}

export function IntroAnimation() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => !sessionStorage.getItem('vibe-intro'))
  useEffect(() => {
    if (!show) return
    sessionStorage.setItem('vibe-intro', 'seen')
    const timer = setTimeout(() => setShow(false), 720)
    return () => clearTimeout(timer)
  }, [show])
  if (!show || reduce) return null
  return <div className="intro" aria-hidden="true"><div className="intro-word display"><BinaryScrambleText auto>VIBE GAMING</BinaryScrambleText><span /></div></div>
}
