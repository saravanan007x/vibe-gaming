import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Crosshair, Gauge, Gamepad2, Glasses, Radar, Sparkles, Users, X, ZoomIn } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { consoles, events, experiences, gallery, media } from '../content'
import { BinaryScrambleText, CinematicSectionTransition, Kicker, MagneticButton, ParallaxImage, ScrollReveal, SpotlightCard } from './MotionElements'

export type SelectActivity = (activity: string) => void

export function AnimatedMarquee() {
  const labels = ['PLAYSTATION', 'VIRTUAL REALITY', 'RACING SIMULATORS', 'MULTIPLAYER', 'PRIVATE ROOMS', 'GAMING EVENTS']
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => <div className="marquee-group" key={copy}>
          {labels.map((label) => <span key={label}><Sparkles size={14} />{label}</span>)}
        </div>)}
      </div>
    </div>
  )
}

function GamingExperienceCard({ experience }: { experience: typeof experiences[number] }) {
  const { id, title, category, image, position, alt, icon: Icon } = experience
  return (
    <SpotlightCard className={`experience-card experience-${id}`}>
      <a href={`#${id}`} className="experience-link" data-cursor>
        <ParallaxImage image={image} alt={alt} position={position} />
        <span className="experience-icon"><Icon size={20} strokeWidth={1.7} /></span>
        <div className="experience-info">
          <span className="micro">{category}</span>
          <h3><BinaryScrambleText>{title}</BinaryScrambleText></h3>
        </div>
        <span className="card-arrow"><ArrowUpRight size={20} /></span>
      </a>
    </SpotlightCard>
  )
}

export function HorizontalScrollShowcase() {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ left: true, right: false })
  const reduce = useReducedMotion()
  useEffect(() => {
    const track = rail.current
    if (!track) return
    const sync = () => setEdges({
      left: track.scrollLeft < 3,
      right: track.scrollLeft + track.clientWidth >= track.scrollWidth - 3,
    })
    sync()
    track.addEventListener('scroll', sync, { passive: true })
    const observer = new ResizeObserver(sync)
    observer.observe(track)
    return () => { track.removeEventListener('scroll', sync); observer.disconnect() }
  }, [])
  const step = (direction: number) => {
    const track = rail.current
    const card = track?.firstElementChild
    if (!track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduce ? 'instant' : 'smooth' })
  }
  return (
    <section id="experiences" className="showcase section" aria-labelledby="experience-title">
      <div className="shell">
        <div className="section-heading showcase-heading">
          <div>
            <Kicker>THE EXPERIENCES</Kicker>
            <h2 className="display" id="experience-title">CHOOSE YOUR <em>GAME.</em></h2>
          </div>
          <div className="showcase-controls">
            <p>From console classics to full-throttle racing.<br className="desktop-break" /> Find your next game.</p>
            <div className="rail-buttons">
              <button className="icon-button" onClick={() => step(-1)} disabled={edges.left} aria-label="Previous experiences"><ArrowLeft size={20} /></button>
              <button className="icon-button" onClick={() => step(1)} disabled={edges.right} aria-label="Next experiences"><ArrowRight size={20} /></button>
            </div>
          </div>
        </div>
        <div ref={rail} className="experience-rail" tabIndex={0} aria-label="Gaming experiences" onKeyDown={(event) => {
          if (event.target !== event.currentTarget || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
          event.preventDefault()
          step(event.key === 'ArrowRight' ? 1 : -1)
        }}>
          {experiences.map((experience) => <GamingExperienceCard key={experience.id} experience={experience} />)}
        </div>
      </div>
    </section>
  )
}

export function AnimatedBentoGrid() {
  return (
    <section id="arena" className="section arena-section" aria-labelledby="arena-title">
      <div className="shell">
        <ScrollReveal className="section-heading split-heading">
          <div><Kicker>EXPLORE THE ARENA</Kicker><h2 className="display" id="arena-title">BUILT FOR <em>PLAY.</em></h2></div>
          <p>Drop in for a solo run, bring your squad for multiplayer or give your group a room of its own.</p>
        </ScrollReveal>
        <div className="arena-grid">
          <SpotlightCard className="arena-main">
            <ParallaxImage image="arena" alt="Multiple gaming stations in a neon-lit arena" position="50% 53%" />
            <div className="bento-copy"><Kicker>GAMING STATIONS</Kicker><h3>Find your setup.</h3><a href="#experiences">Explore experiences <ArrowUpRight size={15} /></a></div>
          </SpotlightCard>
          <SpotlightCard className="arena-team">
            <a href="#multiplayer"><ParallaxImage image="multiplayer" alt="Friends playing games side by side" position="50% 43%" />
              <div className="bento-copy"><Users size={22} /><h3>Squad up.</h3></div><span className="card-arrow"><ArrowUpRight size={20} /></span>
            </a>
          </SpotlightCard>
          <SpotlightCard className="arena-space">
            <a href="#private"><ParallaxImage image="rgb-room" alt="Gaming desk and chair in a blue-lit room" />
              <div className="bento-copy"><Gamepad2 size={23} /><h3>Make it yours.</h3></div><span className="card-arrow"><ArrowUpRight size={20} /></span>
            </a>
          </SpotlightCard>
        </div>
        <p className="image-note">Gaming photography throughout the site is illustrative.</p>
      </div>
    </section>
  )
}

function Speedometer() {
  const number = useRef<HTMLSpanElement>(null)
  const graphic = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const dial = graphic.current
    const counter = number.current
    if (!dial || !counter || reduce) return
    const speed = { value: 0 }
    const animation = gsap.to(speed, {
      value: 240, duration: 1.65, ease: 'power2.out',
      onUpdate: () => {
        counter.textContent = String(Math.round(speed.value)).padStart(3, '0')
        dial.style.setProperty('--rpm', speed.value * .91 + 'deg')
      },
      scrollTrigger: { trigger: dial, once: true, start: 'top 94%' },
    })
    return () => { animation.scrollTrigger?.kill(); animation.kill() }
  }, [reduce])
  return (
    <div className="speedometer" ref={graphic} aria-hidden="true">
      <div className="speed-scale" /><div className="speed-fill" />
      <div className="speed-dial"><Gauge size={20} /><span ref={number}>240</span><small>KM/H</small></div>
    </div>
  )
}

export function RacingExperience({ select }: { select: SelectActivity }) {
  return (
    <section id="racing" className="racing-feature cinematic" aria-labelledby="racing-title">
      <ParallaxImage image="race-room" alt="Professional racing simulator rigs with steering controls and wraparound displays" position="55% 51%" />
      <div className="speed-lines" aria-hidden="true" />
      <div className="shell cinematic-layout">
        <ScrollReveal className="cinematic-copy">
          <Kicker>SIM RACING</Kicker><h2 className="display" id="racing-title">GO FULL<br /><em>THROTTLE.</em></h2>
          <p>Get behind the wheel. Take on the corners with a dedicated steering wheel, pedals and gear controls.</p>
          <MagneticButton href="#booking" onClick={() => select('Racing Sims')}>Enquire about Racing</MagneticButton>
        </ScrollReveal>
        <Speedometer />
      </div>
    </section>
  )
}

export function VRExperience({ select }: { select: SelectActivity }) {
  return (
    <section id="vr" className="section vr-section" aria-labelledby="vr-title">
      <CinematicSectionTransition />
      <div className="shell vr-layout">
        <ScrollReveal type="mask" className="vr-art">
          <ParallaxImage image="virtual-reality" alt="VR headset player amid blue and pink light trails" position="58% 50%" />
          <div className="vr-rings" aria-hidden="true"><i /><i /><i /><Crosshair size={22} /></div>
        </ScrollReveal>
        <ScrollReveal className="vr-copy">
          <Kicker>VIRTUAL REALITY</Kicker>
          <h2 className="display" id="vr-title">STEP INSIDE<br /><em>THE GAME.</em></h2>
          <p>Put on the headset and trade the screen for a world you can move through. Look, reach and play in a whole new way.</p>
          <MagneticButton href="#booking" variant="outline" onClick={() => select('Virtual Reality')} icon={<Glasses size={20} />}>Enquire about VR</MagneticButton>
        </ScrollReveal>
      </div>
    </section>
  )
}

export function ConsoleTimeline({ select }: { select: SelectActivity }) {
  const [active, setActive] = useState(3)
  const reduce = useReducedMotion()
  const current = consoles[active]
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const panel = useRef<HTMLDivElement>(null)
  const keyNavigate = (key: string, index: number) => {
    if (key === 'Home') return 0
    if (key === 'End') return consoles.length - 1
    if (key === 'ArrowLeft') return (index + consoles.length - 1) % consoles.length
    if (key === 'ArrowRight') return (index + 1) % consoles.length
    return null
  }
  return (
    <section id="playstation" className="section console-section" aria-labelledby="console-title">
      <div className="shell">
        <ScrollReveal className="section-heading split-heading">
          <div><Kicker>PLAYSTATION GAMING</Kicker><h2 className="display" id="console-title">FOUR <em>GENERATIONS.</em></h2></div>
          <p>Pick a generation and get back to the games you grew up with, or see what the latest hardware can do.</p>
        </ScrollReveal>
        <div className="console-tabs" role="tablist" aria-label="PlayStation generations">
          {consoles.map(({ short, title }, index) => (
            <button ref={(node) => { tabs.current[index] = node }} key={short} type="button" id={`tab-${short}`}
              aria-controls="console-panel" aria-selected={active === index} aria-label={title} tabIndex={active === index ? 0 : -1} role="tab"
              onClick={() => setActive(index)} onKeyDown={(event) => {
                const next = keyNavigate(event.key, index)
                if (next === null) return
                event.preventDefault()
                setActive(next)
                tabs.current[next]?.focus()
              }}>
              <span className="display">{short}</span><span className="tab-light" />
            </button>
          ))}
        </div>
        <div className="console-panel" id="console-panel" role="tabpanel" aria-labelledby={`tab-${current.short}`} ref={panel} tabIndex={0}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={current.short} className="console-content"
              initial={reduce ? false : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 1 } : { opacity: 0, x: -16 }} transition={{ duration: reduce ? 0 : .28 }}>
              <div className="console-copy"><span className="micro">{current.short}</span><h3>{current.title}</h3><p>{current.copy}</p>
                <MagneticButton href="#booking" variant="text" onClick={() => select('PlayStation')}>Enquire about PlayStation</MagneticButton>
              </div>
              <div className={`console-art ${active !== 3 ? 'console-archive' : ''}`}>
                <img src={media(current.image)} alt={current.alt} loading="lazy" decoding="async" />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

export function SocialGaming({ select }: { select: SelectActivity }) {
  return (
    <div className="social-story shell">
      <div className="social-intro"><Kicker>PLAY TOGETHER</Kicker><h2 className="display">GOOD GAMES.<br /><em>BETTER COMPANY.</em></h2></div>
      <div className="social-chapters">
        <section id="multiplayer" aria-labelledby="multi-title">
          <ScrollReveal type="mask" className="story-image"><ParallaxImage image="multiplayer" alt="A group of friends sharing a multiplayer gaming session" /></ScrollReveal>
          <div className="story-caption"><div><Kicker>MULTIPLAYER GAMING</Kicker><h3 id="multi-title">Bring your squad.</h3><p>Team up for co-op or settle a rivalry with a head-to-head session.</p></div>
            <MagneticButton href="#booking" variant="text" onClick={() => select('Multiplayer')}>Enquire about Multiplayer</MagneticButton></div>
        </section>
        <section id="private" aria-labelledby="private-title">
          <ScrollReveal type="mask" className="story-image private-photo"><ParallaxImage image="private-room" alt="A private gaming lounge concept with two people playing at a large screen" position="45% 48%" /></ScrollReveal>
          <div className="story-caption"><div><Kicker>PRIVATE GAMING ROOMS</Kicker><h3 id="private-title">A room of your own.</h3><p>Settle in with your group and play in a dedicated gaming space.</p></div>
            <MagneticButton href="#booking" variant="text" onClick={() => select('Private Rooms')}>Enquire about a Room</MagneticButton></div>
        </section>
      </div>
    </div>
  )
}

export function GamingEvents({ select }: { select: SelectActivity }) {
  return (
    <section id="events" className="section events-section" aria-labelledby="events-title">
      <div className="shell">
        <ScrollReveal className="section-heading split-heading">
          <div><Kicker>EVENTS & PARTIES</Kicker><h2 className="display" id="events-title">GET THE <em>GROUP TOGETHER.</em></h2></div>
          <p>Make your next celebration a game night everyone can get in on.</p>
        </ScrollReveal>
        <div className="events-layout">
          <ScrollReveal className="events-photo" type="mask"><ParallaxImage image="celebrations" alt="Friends gathering in a gaming room with arcade machines" position="56% 50%" /></ScrollReveal>
          <div className="events-list">
            {events.map(({ title, detail, icon: Icon }) => <a className="event-row" href="#booking" key={title} onClick={() => select(title)}>
              <Icon size={24} /><div><h3><BinaryScrambleText>{title}</BinaryScrambleText></h3><p>{detail}</p></div><ArrowUpRight size={19} className="event-arrow" />
            </a>)}
          </div>
        </div>
      </div>
    </section>
  )
}

export function GamingGallery() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [imageIndex, setImageIndex] = useState(0)
  const current = gallery[imageIndex]
  const move = (difference: number) => setImageIndex((index) => (index + difference + gallery.length) % gallery.length)
  return (
    <section className="section gallery-section" id="gallery" aria-labelledby="gallery-title">
      <div className="shell">
        <ScrollReveal className="section-heading split-heading">
          <div><Kicker>THE GALLERY</Kicker><h2 className="display" id="gallery-title">IN THE <em>FRAME.</em></h2></div>
          <p>Get a closer look at the setups, games and moments that inspire the arena.</p>
        </ScrollReveal>
        <div className="gallery-grid">
          {gallery.map(({ image, title, alt }, index) => (
            <button key={image} type="button" className="gallery-tile" data-cursor aria-label={`View ${title}`} onClick={() => { setImageIndex(index); dialog.current?.showModal() }}>
              <img src={media(image)} alt={alt} loading="lazy" decoding="async" />
              <span className="gallery-tile-caption"><span>{title}</span><ZoomIn size={18} /></span>
            </button>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className="gallery-dialog" aria-labelledby="gallery-caption" onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }} onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
        if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
      }}>
        <div className="gallery-dialog-body">
          <button type="button" className="icon-button gallery-close" onClick={() => dialog.current?.close()} aria-label="Close image"><X size={21} /></button>
          <img key={current.image} src={media(current.image)} alt={current.alt} loading="lazy" />
          <div className="gallery-dialog-caption">
            <span id="gallery-caption" aria-live="polite">{current.title} <span className="micro">{imageIndex + 1} / {gallery.length}</span></span>
            <div className="rail-buttons"><button className="icon-button" type="button" onClick={() => move(-1)} aria-label="Previous image"><ArrowLeft size={20} /></button><button className="icon-button" type="button" onClick={() => move(1)} aria-label="Next image"><ArrowRight size={20} /></button></div>
          </div>
        </div>
      </dialog>
    </section>
  )
}

export function BookingIcon() { return <Radar size={23} strokeWidth={1.5} /> }

ScrollTrigger.config({ ignoreMobileResize: true })
