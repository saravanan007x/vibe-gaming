import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Gamepad2, LayoutGrid, Monitor, Search, X } from 'lucide-react'
import { media } from '../content'
import { featuredGames } from '../gameMenu'
import type { FeaturedGame, GamePlatform } from '../gameMenu'
import { Kicker, ScrollReveal } from './MotionElements'
import './GameMenu.css'

const filters = [
  { label: 'All games', icon: LayoutGrid },
  { label: 'PlayStation', icon: Gamepad2 },
  { label: 'PC', icon: Monitor },
] as const

function PlatformLabel({ platform }: { platform: GamePlatform }) {
  const Icon = platform === 'PC' ? Monitor : Gamepad2
  return <span className={`game-platform ${platform === 'PC' ? 'platform-pc' : 'platform-ps'}`}><Icon size={14} />{platform}</span>
}

const searchKey = (value: string) => value
  .normalize('NFD')
  .replace(/[^\p{L}\p{N}]+/gu, '')
  .toLowerCase()

export default function GameMenu() {
  const [filter, setFilter] = useState<(typeof filters)[number]['label']>('All games')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<FeaturedGame | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)

  const term = searchKey(query)
  const games = featuredGames.filter((game) =>
    (filter === 'All games' || filter === game.platform) &&
    (searchKey(game.title).includes(term) || searchKey(game.genre).includes(term)),
  )

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [selected])

  return (
    <section className="section game-menu" id="game-menu" aria-labelledby="game-menu-title">
      <div className="shell">
        <ScrollReveal className="section-heading split-heading">
          <div><Kicker>GAME MENU</Kicker><h2 className="display" id="game-menu-title">PICK YOUR <em>NEXT GAME.</em></h2></div>
          <p>Browse featured PlayStation and PC titles. Select a game for a closer look.</p>
        </ScrollReveal>
        <div className="game-menu-toolbar">
          <div className="game-filters" role="group" aria-label="Filter games by platform">
            {filters.map(({ label, icon: Icon }) => (
              <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>
                <Icon size={16} />{label}
              </button>
            ))}
          </div>
          <label className="game-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search games</span>
            <input ref={search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search games" />
          </label>
        </div>
        <div className="game-count" role="status">{games.length} {games.length === 1 ? 'game' : 'games'}</div>
        {games.length ? (
          <ul className="game-grid">
            {games.map((game) => (
              <li key={game.id}>
                <button type="button" className="game-card" aria-label={`View ${game.title} on ${game.platform}`} onClick={() => setSelected(game)}>
                  <div className="game-cover">
                    <img src={media(`games/${game.id}-cover`)} alt="" loading="lazy" decoding="async" style={{ objectPosition: game.coverPosition }} />
                    <PlatformLabel platform={game.platform} />
                  </div>
                  <div className="game-card-meta">
                    <div><h3>{game.title}</h3><span>{game.genre}</span></div>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : <div className="game-empty">
          <p>No games match your search.</p>
          <button type="button" className="action action-outline" onClick={() => { setQuery(''); setFilter('All games'); search.current?.focus() }}>Clear filters</button>
        </div>}
        <p className="image-note">Ask the venue about title availability before your session.</p>
      </div>
      <dialog ref={dialog} className="game-dialog" aria-labelledby="game-detail-title" onClose={() => setSelected(null)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        {selected && (
          <div className="game-detail">
            <button type="button" className="icon-button game-close" aria-label="Close game preview" onClick={() => dialog.current?.close()}><X size={21} /></button>
            <figure>
              <img src={media(`games/${selected.id}-shot`)} alt={selected.screenshotAlt} />
              <figcaption>Official game screenshot</figcaption>
            </figure>
            <div className="game-detail-copy">
              <div className="game-detail-tags"><PlatformLabel platform={selected.platform} /><span>{selected.genre}</span></div>
              <h3 id="game-detail-title" className="display">{selected.title}</h3>
              <p>{selected.description}</p>
              <a className="action action-outline" href={selected.source} target="_blank" rel="noreferrer">Official game page <ArrowUpRight size={17} /></a>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
