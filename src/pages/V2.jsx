import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../App'
import { WA, CV, bestWork } from '../data/metrics'
import { Defs, Bust, Screen, Dial, Chip, Plug, Windows, Commits, Growth, Tools, Rocket, Hud } from '../v2/Art'

const YEARS = [2024, 2025, 2026, 2027, 2028]
const pc = (y) => (y - 2024) / 5 * 100
const BARS = [['B.Tech, AI and ML', 2024, 2028.45, 0, false], ['Resunova', 2026.42, 2026.67, 1, false], ['Parmar Properties', 2026.42, 2026.95, 2, true]]

const PLATES = [
  { id: 'work', fig: 'FIG. 01', num: '26', n: 26, label: 'Projects built', art: <Windows />,
    text: 'Chosen from 55 GitHub repositories. 19 are live on the web and every one shows what I used and what I did.',
    notes: ['AI agents and ML models', 'A CRM, a store and club sites', 'Open code, with the commit count on each'] },
  { id: 'leads', fig: 'FIG. 02', num: '519', n: 519, label: 'Commits across my projects', art: <Commits />, rev: true,
    text: '75 of them in the Parmar Properties company repo. Some were written with Claude Code in my sessions, and the project cards say which.',
    notes: ['Solo projects and team repos', 'Tests and CI where it matters', 'All the code is open on GitHub'] },
  { id: 'seo', fig: 'FIG. 03', num: '+1,767%', n: 1767, pre: '+', suf: '%', label: 'Google impressions', art: <Growth />,
    text: '859 impressions and 42 clicks in 28 days on parmarproperties.in, with 51 pages indexed (Google Search Console).',
    notes: ['A page for every listing', 'Structured data and a sitemap', 'A speed and security audit'] },
]

function useReveal(root) {
  useEffect(() => {
    const els = [...root.current.querySelectorAll('.rv')]
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .15 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [root])
}

/* Scroll story + cursor depth. Each [data-scene] gets --p (0 to 1 as it scrolls through), --mx/--my (cursor
   offset from its centre, -1 to 1, smoothed) and, for the hero, --hp (how far the hero has scrolled away).
   CSS does the rest: elements read these variables, so nothing here touches individual shapes. */
function useScenes(root) {
  useEffect(() => {
    const el = root.current
    const scenes = [...el.querySelectorAll('[data-scene]')].map((node) => ({ node, hero: node.dataset.scene === 'hero', mx: 0, my: 0, p: -1, vis: true, counters: [...node.querySelectorAll('[data-count]')] }))
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
    const fmt = (c, q) => (c.dataset.pre || '') + Math.round(+c.dataset.count * q).toLocaleString('en-US') + (c.dataset.suf || '')
    if (reduce) { scenes.forEach((s) => { s.node.style.setProperty('--p', 1); s.node.style.setProperty('--hp', 0) }); return }
    const io = new IntersectionObserver((es) => es.forEach((e) => { scenes.find((s) => s.node === e.target).vis = e.isIntersecting }), { rootMargin: '10% 0px' })
    scenes.forEach((s) => io.observe(s.node))
    let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty, raf = 0, hidden = false
    const onMove = (e) => { tx = e.clientX; ty = e.clientY }
    const onVis = () => { hidden = document.hidden }
    addEventListener('pointermove', onMove, { passive: true }); document.addEventListener('visibilitychange', onVis)
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (hidden) return
      cx += (tx - cx) * .08; cy += (ty - cy) * .08
      const vw = innerWidth, vh = innerHeight
      for (const s of scenes) {
        if (!s.vis) continue
        const r = s.node.getBoundingClientRect()
        if (s.hero) {
          const hp = clamp(-r.top / (r.height * .9))
          s.node.style.setProperty('--hp', hp.toFixed(3))
          s.node.style.setProperty('--mx', ((cx / vw) * 2 - 1).toFixed(3)); s.node.style.setProperty('--my', ((cy / vh) * 2 - 1).toFixed(3))
          continue
        }
        const p = clamp((vh * .68 - r.top) / (r.height * .6))
        s.node.style.setProperty('--mx', clamp((cx - (r.left + r.width / 2)) / (vw * .5), -1, 1).toFixed(3))
        s.node.style.setProperty('--my', clamp((cy - (r.top + r.height / 2)) / (vh * .5), -1, 1).toFixed(3))
        if (Math.abs(p - s.p) > .0015) {
          s.p = p; s.node.style.setProperty('--p', p.toFixed(4))
          const q = clamp((p - .03) / .55)
          s.counters.forEach((c) => { c.textContent = fmt(c, q) })
        }
      }
    }
    tick()
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis) }
  }, [root])
}

/* Experiment: the whole portfolio as a paper-and-ink illustration (route /v2). */
export default function V2() {
  usePageMeta('Adish Shah | Full-stack developer and AI builder (paper edition)', 'An experimental paper-and-ink version of the portfolio.')
  const root = useRef(null)
  useReveal(root)
  useScenes(root)
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    const prev = document.body.style.background, sb = document.documentElement.style.scrollBehavior
    document.body.style.background = '#e8e3d6'; document.documentElement.style.scrollBehavior = 'smooth'
    return () => { m.remove(); document.body.style.background = prev; document.documentElement.style.scrollBehavior = sb }
  }, [])

  return (
    <div className="pg-v2" ref={root}>
      <Defs />
      <nav id="pill" aria-label="Main">
        <a className="ico" href="#top" aria-label="Top"><b>{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</b></a>
        <a href="#work">Work</a>
        <Link to="/projects">Projects</Link>
        <a href="#exp">Experience</a>
        <a className="btn ghost" href={CV} download>Download CV</a>
        <a className="btn solid" href={WA} target="_blank" rel="noopener">Get in touch</a>
      </nav>

      {/* HERO */}
      <header className="hero" id="top" data-scene="hero">
        <div className="stage3">
          <div className="L" style={{ '--d': -28, '--z': '-140px' }}><div className="hud" aria-hidden="true"><Hud /></div></div>
          <div className="L" style={{ '--d': -18, '--z': '-90px' }}><div className="sun" /></div>
          <div className="L" style={{ '--d': -10, '--z': '-50px' }}><div className="name" aria-hidden="true"><small>Hello, I’m</small>Adish</div></div>
          <div className="L" style={{ '--d': 6, '--z': '30px' }}><Bust /></div>
          <div className="L" style={{ '--d': 24, '--z': '70px' }}>
            <div className="w w1"><div className="sc"><i className="tape" /><Screen kind="bars" title="DATA" /></div></div>
            <div className="w w2"><div className="sc"><i className="tape" /><Dial /></div></div>
            <div className="w w3"><div className="sc"><i className="tape" /><Chip /></div></div>
          </div>
          <div className="L" style={{ '--d': 34, '--z': '110px' }}>
            <div className="w w4"><div className="sc"><i className="tape" /><Screen kind="lines" title="AGENT" /></div></div>
            <div className="w w5"><div className="sc"><i className="tape" /><Plug /></div></div>
            <div className="w w6"><div className="sc"><i className="tape" /><Screen kind="warn" title="LEAD" /></div></div>
          </div>
        </div>
        <div className="copy">
          <span className="tagline">Full stack + AI developer · DJSCE, Mumbai</span>
          <h1>I build full-stack apps and AI agents. <span>Next.js, Supabase, Python and LLMs.</span></h1>
          <div className="cta"><a className="btn solid" href={WA} target="_blank" rel="noopener">Message me on WhatsApp</a><Link className="btn ghost" to="/projects">All projects</Link></div>
        </div>
      </header>

      {/* RESULTS */}
      {PLATES.map((p) => (
        <section className={'plate' + (p.rev ? ' rev' : '')} id={p.id} key={p.id} data-scene="plate">
          <div className="txt rv">
            <span className="fig">{p.fig} · {p.label.toUpperCase()}</span>
            <div className="num" data-count={p.n} data-pre={p.pre} data-suf={p.suf}>{p.num}</div>
            <h2>{p.label}</h2>
            <p>{p.text}</p>
            <ol className="notes">{p.notes.map((n) => <li key={n}>{n}</li>)}</ol>
          </div>
          <div className="art">{p.art}</div>
        </section>
      ))}

      {/* PROJECTS */}
      <section className="plate" id="projects" data-scene="plate">
        <div className="art"><Tools /></div>
        <div className="txt rv">
          <span className="fig">FIG. 04 · BEST WORK</span>
          <h2 className="h2l">I build AI agents <span>and the apps around them.</span></h2>
          <ul className="ledger">{bestWork.map((b) => <li key={b.name}><i>{b.tag}</i><div><b>{b.name}</b><span>{b.line}</span></div></li>)}</ul>
          <Link className="bigbtn2" to="/projects"><span>See all 26 projects</span><b>→</b></Link>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="exp" id="exp" data-scene="plate">
        <div className="rv">
          <span className="fig">FIG. 05 · EXPERIENCE</span>
          <h2 className="h2l">Real clients. <span>Real results.</span></h2>
          <p className="lede">While I study AI and ML, I build what a Mumbai real estate firm runs on every day: its listings site, CRM and lead automations. Plus a feature for a US startup.</p>
        </div>
        <div className="exp-grid rv">
          <div className="sheet">
            <h3>Timeline</h3>
            <div className="axis2">
              {YEARS.map((y) => <span key={y} className="yr" style={{ left: pc(y) + '%' }}>{y}</span>)}
              {BARS.map(([l, a, b, row, now]) => <span key={l} className={'sd sd-wipe bar2' + (now ? ' now' : '') + (b - a > 2 ? ' wide' : '')} style={{ left: pc(a) + '%', width: (pc(b) - pc(a)) + '%', top: row * 34 + 22, '--a': .1 + row * .18, '--b': .4 + row * .18 }}><em>{l}</em></span>)}
            </div>
            <div className="rows">
              <div><b>Web Development Intern</b><span>Parmar Properties · Jun 2026 to now</span></div>
              <div><b>Full Stack Intern</b><span>Resunova.io · Jun to Aug 2026</span></div>
              <div><b>B.Tech, AI and ML</b><span>DJSCE · CGPA 8.01</span></div>
            </div>
          </div>
          <div className="sheet">
            <h3>Achievements</h3>
            <div className="rows">
              <div><b>EPOCH 1.0 Hackathon</b><span>5th of 20 teams</span></div>
              <div><b>BITS Goa and Symbiosis Robo Wars</b><span>4th place</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSE */}
      <section className="close" id="contact" data-scene="plate">
        <div className="rv">
          <h2>Let's build <span>something that ships.</span></h2>
          <p>Tell me what you want to build and I will reply with how I would approach it.</p>
          <div className="cta">
            <a className="btn solid big" href={WA} target="_blank" rel="noopener">Message me on WhatsApp</a>
            <a className="btn ghost big" href="https://www.linkedin.com/in/adishshah29" target="_blank" rel="noopener">LinkedIn</a>
            <a className="btn ghost big" href="https://github.com/adishshah29-eng" target="_blank" rel="noopener">GitHub</a>
            <a className="btn ghost big" href={CV} download>Download CV</a>
          </div>
        </div>
        <div className="rocket"><Rocket /></div>
      </section>
      <footer>© 2026 Adish Shah · Mumbai · <Link to="/">Back to the dotted version</Link></footer>
    </div>
  )
}
