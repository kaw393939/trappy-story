'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Check,
  ShoppingBag,
  Globe2,
  Menu,
  X,
  Play,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  Plus,
  RotateCcw,
} from 'lucide-react'
import { copy, type Lang, locales, languages, picture, runtime, seasons, cast, url } from './copy'
import { story } from './story'
import { Brand, Flourish, Trail, PaperEdge } from './Art'
import Shop from './Shop'

type Panel = 'video' | 'reader' | 'cast'
const anchors = ['home', 'episodes', 'story', 'characters', 'shop']
function save(key: string, value: string) {
  try {
    localStorage.setItem('trappy-story.' + key, value)
  } catch {}
}
function recall(key: string) {
  try {
    return localStorage.getItem('trappy-story.' + key)
  } catch {
    return null
  }
}
function number(n: number) {
  return String(n).padStart(2, '0')
}

function Language({ lang, choose }: { lang: Lang; choose: (lang: Lang) => void }) {
  const [open, toggle] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) toggle(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggle(false)
        box.current?.querySelector('button')?.focus()
      }
    }
    window.addEventListener('pointerdown', outside)
    window.addEventListener('focusin', outside)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('focusin', outside)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div ref={box} className="language">
      <button
        aria-expanded={open}
        aria-label={copy[lang].lang + ' – ' + languages[lang]}
        onClick={() => toggle(!open)}
      >
        <Globe2 size={20} />
        {lang.split('-')[0].toUpperCase()}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="language-list">
          {locales.map((l) => (
            <button
              key={l}
              lang={l}
              aria-pressed={l === lang}
              onClick={() => {
                choose(l)
                toggle(false)
                box.current?.querySelector('button')?.focus()
              }}
            >
              {languages[l]}
              {lang === l && <Check size={17} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Modal({
  kind,
  close,
  label,
  children,
  back,
  next,
}: {
  kind: Panel
  close: () => void
  label: string
  children: React.ReactNode
  back?: () => void
  next?: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="panel-title"
      className={'panel ' + kind}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next?.()
        if (e.key === 'ArrowLeft') back?.()
      }}
    >
      <div className="panel-content">
        {children}
        <button className="circle close" aria-label={label} onClick={close}>
          <X size={22} />
        </button>
      </div>
    </dialog>
  )
}

function Player({
  lang,
  choose,
  close,
  initial,
}: {
  lang: Lang
  choose: (l: Lang) => void
  close: () => void
  initial: number
}) {
  const [ep, setEp] = useState(initial)
  const [hindi, setHindi] = useState(false)
  const [error, setError] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const resumed = useRef(0)
  const c = copy[lang]
  const track = hindi ? 'hi' : lang
  useEffect(() => {
    const current = video.current
    current?.play().catch(() => {})
  }, [ep, track])
  const changeEp = (n: number) => {
    resumed.current = 0
    setError(false)
    setEp(n)
    setHindi(false)
  }
  return (
    <Modal kind="video" label={c.close} close={close}>
      <div className="projection">
        <video
          key={ep + '-' + track}
          ref={video}
          controls
          playsInline
          autoPlay
          preload="metadata"
          poster={url('films/' + ep + (ep === 6 ? '' : '-' + lang) + '.webp')}
          src={url('films/' + ep + '-' + track + '.mp4')}
          aria-label={c.titles[ep - 1]}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget
            if (resumed.current > 0 && resumed.current < 0.99) v.currentTime = resumed.current * v.duration
            if (hindi && v.textTracks.length) v.textTracks[0].mode = 'showing'
          }}
          onError={() => setError(true)}
        >
          {hindi && (
            <track default kind="subtitles" srcLang="hi" label="हिन्दी" src={url('films/6-hi.vtt')} />
          )}
        </video>
        {error && (
          <button
            className="action primary retry"
            onClick={() => {
              setError(false)
              video.current?.load()
            }}
          >
            <RotateCcw />
            {c.retry}
          </button>
        )}
      </div>
      <div className="player-info">
        <span className="eyebrow">
          {c.season} · {c.ep} {number(ep)}
        </span>
        <h2 id="panel-title">{c.titles[ep - 1]}</h2>
        <label className="audio-select">
          <Globe2 size={19} />
          <select
            aria-label={c.lang}
            value={track}
            onChange={(e) => {
              const v = video.current
              resumed.current = v && v.duration ? v.currentTime / v.duration : 0
              setError(false)
              setHindi(e.target.value === 'hi')
              choose(e.target.value === 'hi' ? 'en' : (e.target.value as Lang))
            }}
          >
            {locales.map((l) => (
              <option key={l} value={l}>
                {languages[l]}
              </option>
            ))}
            {ep === 6 && <option value="hi">EN + हिन्दी CC</option>}
          </select>
          <ChevronDown size={15} />
        </label>
        <div className="playlist">
          {c.titles.map((t, i) => (
            <button
              className="play-item"
              key={i}
              aria-pressed={ep === i + 1}
              onClick={() => {
                if (ep !== i + 1) changeEp(i + 1)
                else if (video.current) {
                  video.current.currentTime = 0
                  video.current.play().catch(() => {})
                }
              }}
            >
              <img alt="" src={url('films/' + (i + 1) + (i === 5 ? '' : '-' + lang) + '.webp')} />
              <span>
                {number(i + 1)} &nbsp; {t}
              </span>
              {ep === i + 1 ? <Play size={15} fill="currentColor" /> : <span>{runtime(c.times[i])}</span>}
            </button>
          ))}
        </div>
        <div className="player-nav">
          <button
            aria-label={c.prev}
            disabled={ep === 1}
            className="circle"
            onClick={() => changeEp(ep - 1)}
          >
            <ArrowLeft size={21} />
          </button>
          <button className="action primary" onClick={() => (ep < 6 ? changeEp(ep + 1) : close())}>
            {ep < 6 ? c.next : c.finish}
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </Modal>
  )
}

function Episodes({ lang, watch }: { lang: Lang; watch: (ep: number) => void }) {
  const c = copy[lang]
  const list = useRef<HTMLDivElement>(null)
  const [all, setAll] = useState(false)
  const [ends, setEnds] = useState([true, false])
  useEffect(() => {
    const node = list.current!
    const check = () =>
      setEnds([node.scrollLeft < 2, node.scrollLeft + node.clientWidth >= node.scrollWidth - 2])
    const observer = new ResizeObserver(check)
    observer.observe(node)
    node.addEventListener('scroll', check)
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', check)
    }
  }, [all, lang])
  const step = (delta: number) => {
    const node = list.current!
    const width =
      node.children[1].getBoundingClientRect().left - node.children[0].getBoundingClientRect().left
    node.scrollBy({
      left: delta * width,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section id="episodes" className="wrap section episodes">
      <div className="section-head">
        <h2>
          {c.episodes}
          <Flourish />
        </h2>
        <div className="rail-controls">
          <button className="all-link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? c.less : c.all}
          </button>
          {!all && (
            <>
              <button className="circle" aria-label={c.prev} disabled={ends[0]} onClick={() => step(-1)}>
                <ChevronLeft size={22} />
              </button>
              <button className="circle" aria-label={c.next} disabled={ends[1]} onClick={() => step(1)}>
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>
      </div>
      <div ref={list} className={'rail' + (all ? ' expanded' : '')}>
        {seasons.map(([src, pos], i) => (
          <button key={i} className="episode" onClick={() => watch(i + 1)}>
            <span className="thumb">
              <img src={picture(src)} style={{ objectPosition: 'center ' + pos + '%' }} alt="" />
              <span className="play">
                <Play fill="currentColor" size={17} />
              </span>
              <span className="runtime">{runtime(c.times[i])}</span>
            </span>
            <span className="ep-meta">
              {c.ep} {number(i + 1)}
            </span>
            <strong>{c.titles[i]}</strong>
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const [lang, setLang] = useState<Lang>('en')
  const [bag, setBag] = useState(false)
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState<Panel | null>(null)
  const [ep, setEp] = useState(1)
  const [page, setPage] = useState(0)
  const [character, setCharacter] = useState(0)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('home')
  const c = copy[lang]
  const chapters = story[lang]
  const watch = (n: number) => {
    setEp(n)
    setOpen('video')
  }
  const close = () => setOpen(null)
  const choose = (value: Lang) => {
    setLang(value)
    save('lang', value)
    document.documentElement.lang = value
  }
  const turn = (n: number) => {
    setPage(n)
    save('page', String(n))
  }
  const previous = () => turn(Math.max(page - 1, 0))
  const next = () => {
    if (page + 1 === chapters.length) {
      turn(0)
      close()
    } else turn(page + 1)
  }
  useEffect(() => {
    document.documentElement.dataset.ready = 'true'
    const stored = recall('lang') as Lang
    if (locales.includes(stored)) choose(stored)
    const last = Number(recall('page'))
    if (Number.isInteger(last) && last >= 0 && last < 9) setPage(last)
    const onScroll = () => {
      let section = 'home'
      for (const id of anchors)
        if (
          (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
          window.innerHeight * 0.35
        )
          section = id
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) section = 'shop'
      setActive(section)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!menu) return
    const dismiss = (event: Event) => {
      if (!(event.target as Element)?.closest?.('header nav, .menu-toggle')) setMenu(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    document.addEventListener('click', dismiss)
    window.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', dismiss)
      window.removeEventListener('keydown', escape)
    }
  }, [menu])
  const links = anchors.map((id, i) => (
    <a
      key={id}
      href={'#' + id}
      onClick={() => setMenu(false)}
      aria-current={active === id ? 'location' : undefined}
    >
      {c.nav[i]}
    </a>
  ))
  return (
    <>
      <main>
        <section className="hero" id="home">
          <img className="hero-art" fetchPriority="high" alt="" src={picture('hero')} />
          <div className="shade" />
          <header className="wrap">
            <Brand />
            <nav className={menu ? 'open' : ''}>{links}</nav>
            <div className="tools">
              <Language lang={lang} choose={choose} />
              <button
                className="bag-button"
                aria-label={c.bag + ' (' + count + ')'}
                onClick={() => {
                  setMenu(false)
                  setBag(true)
                }}
              >
                <ShoppingBag size={25} />
                <b>{count}</b>
              </button>
              <button
                className="menu-toggle"
                aria-expanded={menu}
                aria-label={c.menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </header>
          <div className="wrap hero-body">
            <div className="headline">
              <h1>
                <span className="pretitle">{c.world}</span>
                <span className="title">
                  Trappy
                  <Trail />
                </span>
              </h1>
              <p>{c.intro}</p>
              <div className="actions">
                <button className="action primary" onClick={() => watch(1)}>
                  <Play size={19} fill="currentColor" />
                  {c.watch}
                </button>
                <button className="action secondary" onClick={() => setOpen('reader')}>
                  <BookOpen size={21} />
                  {c.read}
                </button>
              </div>
            </div>
          </div>
          <PaperEdge />
        </section>
        <Episodes lang={lang} watch={watch} />
        <section id="story" className="wrap story-banner">
          <img loading="lazy" src={url('book/1.webp')} alt="" />
          <div className="story-intro">
            <div className="eyebrow">
              <BookOpen size={19} />
              {c.bookLabel}
            </div>
            <h2>{c.book}</h2>
            <p>{c.summary}</p>
            <button className="action primary" onClick={() => setOpen('reader')}>
              {page ? c.resume : c.read}
              <ArrowRight size={19} />
            </button>
            <small>{c.note}</small>
          </div>
        </section>
        <section id="characters" className="wrap section characters">
          <h2>
            {c.friends}
            <Flourish />
          </h2>
          <div className="people">
            {cast.map(([name, image], i) => (
              <button
                key={name}
                aria-label={c.more + ' ' + name}
                onClick={() => {
                  setCharacter(i)
                  setOpen('cast')
                }}
              >
                <span>
                  <img src={picture(image)} loading="lazy" alt="" />
                  <i>
                    <Plus size={19} />
                  </i>
                </span>
                <strong>{name}</strong>
              </button>
            ))}
          </div>
        </section>
        <Shop lang={lang} bagOpen={bag} setBagOpen={setBag} onCount={setCount} />
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <nav>{links}</nav>
          <a className="circle" aria-label={c.top} href="#home">
            <ArrowUp size={21} />
          </a>
        </div>
        <div className="wrap footnote">
          <span>© StudioOrdo</span>
          <span>Lillypad Junction</span>
        </div>
      </footer>
      {open === 'video' && <Player initial={ep} lang={lang} choose={choose} close={close} />}
      {open === 'reader' && (
        <Modal
          kind="reader"
          label={c.close}
          close={close}
          next={page < chapters.length - 1 ? next : undefined}
          back={previous}
        >
          <img src={url('book/' + (page + 1) + '.webp')} alt={chapters[page].title} />
          <div className="leaf">
            <span className="eyebrow">
              {c.page} {page + 1} / {chapters.length}
            </span>
            <h2 aria-live="polite" id="panel-title">
              {chapters[page].title}
            </h2>
            <p>{chapters[page].text}</p>
            <div className="turn">
              <button className="circle" aria-label={c.prev} disabled={page === 0} onClick={previous}>
                <ArrowLeft size={20} />
              </button>
              <div className="pages">
                {chapters.map((chapter, i) => (
                  <button
                    key={i}
                    aria-label={chapter.title}
                    aria-current={page === i ? 'page' : undefined}
                    onClick={() => turn(i)}
                  />
                ))}
              </div>
              <button className="action primary" onClick={next}>
                {page === chapters.length - 1 ? c.finish : c.next}
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </Modal>
      )}
      {open === 'cast' && (
        <Modal kind="cast" label={c.close} close={close}>
          <img src={picture(cast[character][1])} alt={cast[character][0]} />
          <div className="cast-detail">
            <span className="eyebrow">Lillypad Junction</span>
            <h2 id="panel-title">{cast[character][0]}</h2>
            <p>{c.bios[character]}</p>
            <button className="action primary" onClick={() => watch(cast[character][2])}>
              <Play size={16} fill="currentColor" />
              {c.ep} {number(cast[character][2])}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
