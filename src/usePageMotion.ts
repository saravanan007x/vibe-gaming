import { useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

export function usePageMotion() {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({ duration: 1.05, anchors: false })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    const effects = gsap.matchMedia()
    effects.add('(prefers-reduced-motion: no-preference)', () => {
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((node) => {
        gsap.fromTo(node, { yPercent: -5 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: node.parentElement, scrub: 0.65 },
        })
      })
      document.querySelectorAll<HTMLElement>('[data-velocity]').forEach((node) => {
        const lean = gsap.quickTo(node, 'skewX', { duration: 0.65, ease: 'power3.out' })
        ScrollTrigger.create({
          trigger: node.parentElement, start: 'top bottom', end: 'bottom top',
          onUpdate: (self) => lean(gsap.utils.clamp(-7, 7, self.getVelocity() / -210)),
          onLeave: () => lean(0),
          onLeaveBack: () => lean(0),
        })
      })
    })
    return () => {
      effects.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [reduce])
}

