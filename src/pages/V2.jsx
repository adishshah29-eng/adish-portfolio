import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../App'
import { WA, CV, bestWork } from '../data/metrics'
import { Defs, Bust, Screen, Dial, Chip, Plug, Windows, Commits, Growth, Tools, Rocket, Hud } from '../v2/Art'

const YEARS = [2024, 2025, 2026, 2027, 2028]
const pc = (y) => (y - 2024) / 5 * 100
const BARS = [['B.Tech, AI and ML', 2024, 2028.45, 0, false], ['Resunova', 2026.42, 2026.67, 1, false], ['Parmar Properties', 2026.42, 2026.95, 2, true]]

const PLATES = [
  { id: 'work', fig: 'FIG. 01', num: '26', label: 'Projects built', art: <Windows />,
    text: 'Chosen from 55 GitHub repositories. 19 are live on the web and every one shows what I used and what I did.',
    notes: ['AI agents and ML models', 'A CRM, a store and club sites', 'Open code, with the commit count on each'] },
  { id: 'leads', fig: 'FIG. 02', num: '519', label: 'Commits across my projects', art: <Commits />, rev: true,
    text: '75 of them in the Parmar Properties company repo. Some were written with Claude Code in my sessions, and the project cards say which.',
    notes: ['Solo projects and team repos', 'Tests and CI where it matters', 'All the code is open on GitHub'] },
  { id: 'seo', fig: 'FIG. 03', num: '+1,767%', label: 'Google impressions', art: <Growth />,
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

/* Experiment: the whole portfolio as a paper-and-ink illustration (route /v2). */
export default function V2() {
  usePageMeta('Adish Shah | Full-stack developer and AI builder (paper edition)', 'An experimental paper-and-ink version of the portfolio.')
  const root = useRef(null)
  useReveal(root)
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
      <header className="hero" id="top">
        <div className="hud" aria-hidden="true"><Hud /></div>
        <div className="sun" />
        <div className="name" aria-hidden="true"><small>Hello, I’m</small>Adish</div>
        <div className="w w1"><div className="sc"><i className="tape" /><Screen kind="bars" title="DATA" /></div></div>
        <div className="w w2"><div className="sc"><i className="tape" /><Dial /></div></div>
        <div className="w w3"><div className="sc"><i className="tape" /><Chip /></div></div>
        <div className="w w4"><div className="sc"><i className="tape" /><Screen kind="lines" title="AGENT" /></div></div>
        <div className="w w5"><div className="sc"><i className="tape" /><Plug /></div></div>
        <div className="w w6"><div className="sc"><i className="tape" /><Screen kind="warn" title="LEAD" /></div></div>
        <Bust />
        <div className="copy">
          <span className="tagline">Full stack + AI developer · DJSCE, Mumbai</span>
          <h1>I build full-stack apps and AI agents. <span>Next.js, Supabase, Python and LLMs.</span></h1>
          <div className="cta"><a className="btn solid" href={WA} target="_blank" rel="noopener">Message me on WhatsApp</a><Link className="btn ghost" to="/projects">All projects</Link></div>
        </div>
      </header>

      {/* RESULTS */}
      {PLATES.map((p) => (
        <section className={'plate' + (p.rev ? ' rev' : '')} id={p.id} key={p.id}>
          <div className="txt rv">
            <span className="fig">{p.fig} · {p.label.toUpperCase()}</span>
            <div className="num">{p.num}</div>
            <h2>{p.label}</h2>
            <p>{p.text}</p>
            <ol className="notes">{p.notes.map((n) => <li key={n}>{n}</li>)}</ol>
          </div>
          <div className="art rv">{p.art}</div>
        </section>
      ))}

      {/* PROJECTS */}
      <section className="plate" id="projects">
        <div className="art rv"><Tools /></div>
        <div className="txt rv">
          <span className="fig">FIG. 04 · BEST WORK</span>
          <h2 className="h2l">I build AI agents <span>and the apps around them.</span></h2>
          <ul className="ledger">{bestWork.map((b) => <li key={b.name}><i>{b.tag}</i><div><b>{b.name}</b><span>{b.line}</span></div></li>)}</ul>
          <Link className="bigbtn2" to="/projects"><span>See all 26 projects</span><b>→</b></Link>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="exp" id="exp">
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
              {BARS.map(([l, a, b, row, now]) => <span key={l} className={'bar2' + (now ? ' now' : '') + (b - a > 2 ? ' wide' : '')} style={{ left: pc(a) + '%', width: (pc(b) - pc(a)) + '%', top: row * 34 + 22 }}><em>{l}</em></span>)}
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
      <section className="close" id="contact">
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
        <div className="rocket rv"><Rocket /></div>
      </section>
      <footer>© 2026 Adish Shah · Mumbai · <Link to="/">Back to the dotted version</Link></footer>
    </div>
  )
}
