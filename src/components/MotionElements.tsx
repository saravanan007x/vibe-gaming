import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion, useSpring } from 'motion/react'
import type { HTMLMotionProps } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { media } from '../content'

gsap.registerPlugin(ScrollTrigger)

export function BinaryScrambleText({ children, auto = false }: { children: string; auto?: boolean }) {
  const reduce = useReducedMotion()
  const frame = useRef(0)
  const wrapper = useRef<HTMLSpanElement>(null)
  const [scramble, setScramble] = useState('')
  const start = useCallback(() => {
    if (reduce) return
    cancelAnimationFrame(frame.current)
    const started = performance.now()
    let lastUpdate = 0
    const animate = (now: number) => {
      const elapsed = now - started
      if (elapsed >= 470) {
        setScramble('')
        return
      }
      if (now - lastUpdate > 28) {
        lastUpdate = now
        const resolved = Math.floor(Math.max(0, (elapsed - 45) / 410) * children.length)
        setScramble(Array.from(children, (letter, index) =>
          index < resolved || !/[a-z\d]/i.test(letter) ? letter : Math.random() > .5 ? '1' : '0',
        ).join(''))
      }
      frame.current = requestAnimationFrame(animate)
    }
    frame.current = requestAnimationFrame(animate)
  }, [children, reduce])

  useEffect(() => {
    if (auto) start()
    const node = wrapper.current
    const trigger = node?.closest<HTMLElement>('a,button') ?? node
    const hover = (event: PointerEvent) => { if (event.pointerType === 'mouse') start() }
    trigger?.addEventListener('pointerenter', hover)
    return () => {
      trigger?.removeEventListener('pointerenter', hover)
      cancelAnimationFrame(frame.current)
    }
  }, [auto, start])

  return (
    <span ref={wrapper} className={'binary' + (scramble ? ' binary-active' : '')}>
      <span className="binary-original">{children}</span>
      {scramble && <span className="binary-overlay" aria-hidden="true">{scramble}</span>}
    </span>
  )
}

export function Brand({ large = false }: { large?: boolean }) {
  return (
    <a href="#top" className={'brand' + (large ? ' brand-large' : '')} aria-label="Vibe Gaming home">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span className="brand-text"><b>VIBE</b><small>GAMING</small></span>
    </a>
  )
}

type LinkProps = Omit<HTMLMotionProps<'a'>, 'children'> & {
  children: string
  variant?: 'solid' | 'outline' | 'text'
  icon?: ReactNode
}

export function MagneticButton({ children, className = '', variant = 'solid', icon = <ArrowUpRight size={17} />, ...props }: LinkProps) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 280, damping: 22 })
  const y = useSpring(0, { stiffness: 280, damping: 22 })
  return (
    <motion.a {...props} className={`action action-${variant} ${className}`} style={{ x, y }}
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== 'mouse') return
        const box = event.currentTarget.getBoundingClientRect()
        x.set((event.clientX - box.left - box.width / 2) * 0.11)
        y.set((event.clientY - box.top - box.height / 2) * 0.2)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}>
      <BinaryScrambleText>{children}</BinaryScrambleText>{icon}
    </motion.a>
  )
}

export function Kicker({ children }: { children: ReactNode }) {
  return <div className="kicker"><span aria-hidden="true">//</span>{children}</div>
}

export function ScrollReveal({ children, className = '', type = 'slide' }: { children: ReactNode; className?: string; type?: 'slide' | 'mask' }) {
  const reduce = useReducedMotion()
  const node = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = node.current
    if (reduce || !element || element.getBoundingClientRect().top < window.innerHeight) return
    const animation = gsap.fromTo(element, type === 'mask'
      ? { clipPath: 'inset(13% 0% 13% 0%)' }
      : { y: 28 }, {
      y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: .85, ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 96%', once: true },
    })
    return () => { animation.scrollTrigger?.kill(); animation.revert() }
  }, [reduce, type])
  return <div ref={node} className={className}>{children}</div>
}

export function ParallaxImage({ image, alt, position, className = '', eager = false }: { image: string; alt: string; position?: string; className?: string; eager?: boolean }) {
  return (
    <div className={`parallax-image ${className}`}>
      <img src={media(image)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: position }} data-parallax />
    </div>
  )
}

export function GlowingBorder() {
  return <span className="glowing-border" aria-hidden="true" />
}

export function SpotlightCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <div className={`spotlight-card ${className}`}
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== 'mouse') return
        const el = event.currentTarget
        const box = el.getBoundingClientRect()
        const x = (event.clientX - box.left) / box.width
        const y = (event.clientY - box.top) / box.height
        el.style.setProperty('--spot-x', x * 100 + '%')
        el.style.setProperty('--spot-y', y * 100 + '%')
        el.style.setProperty('--tilt-x', (0.5 - y) * 4 + 'deg')
        el.style.setProperty('--tilt-y', (x - 0.5) * 4 + 'deg')
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--tilt-x', '0deg')
        event.currentTarget.style.setProperty('--tilt-y', '0deg')
      }}>
      <div className="spotlight-inner">{children}<GlowingBorder /></div>
    </div>
  )
}

export function CinematicSectionTransition() {
  return <div className="cinematic-transition" aria-hidden="true"><span /><i /><span /></div>
}

export function CustomCursor() {
  const reduce = useReducedMotion()
  const cursor = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = cursor.current
    if (reduce || !node || !matchMedia('(pointer: fine)').matches) return
    function move(event: PointerEvent) {
      if (!node) return
      const target = event.target instanceof Element ? event.target : null
      node.style.translate = `${event.clientX}px ${event.clientY}px`
      node.classList.toggle('cursor-visible', event.pointerType === 'mouse' && !!target?.closest('[data-cursor]'))
    }
    function hide() { node?.classList.remove('cursor-visible') }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [reduce])
  return <div className="custom-cursor" ref={cursor} aria-hidden="true" />
}

