import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { contactLinks, email } from './content'
import { Hero, IntroAnimation } from './components/Hero'
import { BinaryScrambleText, Brand, CustomCursor, MagneticButton } from './components/MotionElements'
import { AnimatedBentoGrid, AnimatedMarquee, ConsoleTimeline, GamingEvents, GamingGallery, HorizontalScrollShowcase, RacingExperience, SocialGaming, VRExperience } from './components/Experiences'
import Booking from './components/Booking'
import GameMenu from './components/GameMenu'
import { usePageMotion } from './usePageMotion'

const nav = [
  { label: 'Experiences', href: '#experiences' },
  { label: 'Game Menu', href: '#game-menu' },
  { label: 'The Arena', href: '#arena' },
  { label: 'Events', href: '#events' },
  { label: 'Gallery', href: '#gallery' },
]

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const reduce = useReducedMotion()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20)
    update()
    window.addEventListener('scroll', update, { passive: true })
    const desktop = matchMedia('(min-width: 851px)')
    const closeAtDesktop = () => { if (desktop.matches) setMenu(false) }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menu) { setMenu(false); toggle.current?.focus() }
    }
    desktop.addEventListener('change', closeAtDesktop)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', update)
      desktop.removeEventListener('change', closeAtDesktop)
      window.removeEventListener('keydown', escape)
    }
  }, [menu])

  function follow(href: string) {
    setMenu(false)
    const target = document.getElementById(href.slice(1))
    if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }) }
  }

  return (
    <header className={`site-header ${scrolled || menu ? 'header-glass' : ''}`}>
      <div className="shell header-shell">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(({ label, href }) => <a key={href} href={href}><BinaryScrambleText>{label}</BinaryScrambleText></a>)}
        </nav>
        <MagneticButton href="#booking" className="header-book">Book Now</MagneticButton>
        <button type="button" ref={toggle} className="icon-button menu-button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>
          {menu ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <AnimatePresence>
        {menu && <motion.nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation"
          initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 330, damping: 27 }}>
          {nav.map(({ label, href }) => <a key={href} href={href} onClick={() => follow(href)}>{label}<ArrowUpRight size={17} /></a>)}
          <MagneticButton href="#booking" onClick={() => follow('#booking')}>Book Now</MagneticButton>
        </motion.nav>}
      </AnimatePresence>
    </header>
  )
}

const currentYear = new Date().getFullYear()

function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand"><Brand large /><p>PlayStation, VR, racing and group gaming at Vibe Gaming.</p></div>
          <div><h2>Explore</h2><nav aria-label="Footer navigation">{nav.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}</nav></div>
          <div><h2>Visit & contact</h2>
            <a href="#booking">Session enquiries <ArrowUpRight size={14} /></a>
            {email ? <a href={'mailto:' + email}>{email}</a> : <span>Venue contact details coming soon.</span>}
            {!!contactLinks.length && <div className="footer-socials">{contactLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={14} /></a>)}</div>}
          </div>
          <a href="#top" className="icon-button footer-top" aria-label="Back to top"><ArrowUp size={20} /></a>
        </div>
        <div className="footer-wordmark display" aria-hidden="true" data-velocity>VIBE GAMING</div>
        <div className="footer-bottom"><span>© {currentYear} Vibe Gaming</span><a href={import.meta.env.BASE_URL + 'asset-credits.html'}>Asset credits <ArrowUpRight size={13} /></a></div>
      </div>
    </footer>
  )
}

export default function App() {
  const [activity, setActivity] = useState('')
  usePageMotion()
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <IntroAnimation />
      <Header />
      <main id="main">
        <Hero />
        <AnimatedMarquee />
        <HorizontalScrollShowcase />
        <GameMenu />
        <AnimatedBentoGrid />
        <RacingExperience select={setActivity} />
        <VRExperience select={setActivity} />
        <ConsoleTimeline select={setActivity} />
        <SocialGaming select={setActivity} />
        <GamingEvents select={setActivity} />
        <GamingGallery />
        <Booking activity={activity} select={setActivity} />
      </main>
      <Footer />
      <CustomCursor />
    </>
  )
}

