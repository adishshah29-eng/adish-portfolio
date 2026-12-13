import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../App'
import { WA, CV, bestWork } from '../data/metrics'
import usage from '../data/claudeUsage.json'
import { Defs, Bust, Screen, Dial, Chip, Plug, Windows, Commits, Growth, Tools, Rocket, Hud, UsageChart, ClaudeSparks } from '../v2/Art'

const fmtDay = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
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

/* Scroll story + cursor depth, written to stay on the GPU:
   - the loop only runs while something is moving, and reads every rect before writing anything (no layout thrash);
   - cursor tilt and hero parallax are set as transforms directly on a few wrapper elements (composited, no restyle);
   - the scroll story is one CSS variable (--p) per scene, eased so wheel steps glide instead of jumping. */
function useScenes(root) {
  useEffect(() => {
    const el = root.current
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
    const fmt = (c, q) => { const dec = +(c.dataset.dec || 0), v = +c.dataset.count * q; return (c.dataset.pre || '') + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + (c.dataset.suf || '') }
    const q1 = (n, k = el) => k.querySelector(n)
    const scenes = [...el.querySelectorAll('[data-scene]')].map((node) => {
      const hero = node.dataset.scene === 'hero'
      return {
        node, hero, p: 0, tp: 0, last: -1, vis: true, counters: [...node.querySelectorAll('[data-count]')],
        art: node.querySelector('.art, .rocket'), sheets: [...node.querySelectorAll('.sheet')],
        stage: hero ? q1('.stage3', node) : null, layers: hero ? [...node.querySelectorAll('.L')] : [],
        name: hero ? q1('.name', node) : null, sun: hero ? q1('.sun', node) : null, hud: hero ? q1('.hud', node) : null, copy: hero ? q1('.copy', node) : null, cap: hero ? q1('.pincap', node) : null, pin: hero ? q1('.pin', node) : null, veil: hero ? q1('.veil', node) : null, bust: hero ? q1('.bust', node) : null,
        wl: hero ? [...node.querySelectorAll('.w1,.w2,.w3')] : [], wr: hero ? [...node.querySelectorAll('.w4,.w5,.w6,.w7')] : [],
      }
    })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { scenes.forEach((s) => s.node.style.setProperty('--p', 1)); return }
    const io = new IntersectionObserver((es) => { es.forEach((e) => { const s = scenes.find((x) => x.node === e.target); s.vis = e.isIntersecting; e.target.dataset.vis = e.isIntersecting ? '1' : '0' }); kick() }, { rootMargin: '15% 0px' })
    scenes.forEach((s) => io.observe(s.node))
    let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty, raf = 0
    const fine = matchMedia('(pointer: fine)').matches
    const frame = () => {
      raf = 0
      const vw = innerWidth, vh = innerHeight
      cx += (tx - cx) * .12; cy += (ty - cy) * .12
      let busy = Math.abs(tx - cx) > .3 || Math.abs(ty - cy) > .3
      const act = scenes.filter((s) => s.vis)
      const rects = act.map((s) => s.node.getBoundingClientRect())            // read everything first
      act.forEach((s, i) => {                                                  // then write
        const r = rects[i]
        if (s.hero) {
          const hp = clamp(-r.top / vh), cp = clamp((-r.top - vh) / vh), mx = fine ? (cx / vw) * 2 - 1 : 0, my = fine ? (cy / vh) * 2 - 1 : 0
          s.stage.style.transform = `perspective(1500px) rotateY(${(mx * 4.5).toFixed(2)}deg) rotateX(${(-my * 3.2).toFixed(2)}deg)`
          s.layers.forEach((l) => { const d = +l.dataset.d, z = +l.dataset.z; l.style.transform = `translate(${(-mx * d).toFixed(1)}px,${(-my * d * .7).toFixed(1)}px) scale(${(1 + z / 1400).toFixed(3)})` })
          s.name.style.translate = `0 ${(-hp * 16).toFixed(2)}vh`; s.name.style.opacity = clamp(1 - hp * 1.1).toFixed(3)
          s.sun.style.scale = (1 + hp * .45).toFixed(3); s.hud.style.rotate = (hp * 90).toFixed(2) + 'deg'
          s.copy.style.translate = `0 ${(hp * 8).toFixed(2)}vh`; s.copy.style.opacity = clamp(1 - hp * 2.4).toFixed(3)
          s.cap.style.opacity = clamp((hp - .45) * 3).toFixed(3); s.cap.style.translate = `0 ${((1 - clamp((hp - .45) * 3)) * 3).toFixed(2)}vh`
          s.bust.style.translate = `0 ${(hp * 4).toFixed(2)}vh`; s.bust.style.scale = (1 + hp * .12).toFixed(3)
          s.pin.style.scale = (1 - cp * .06).toFixed(3); s.veil.style.opacity = (cp * .5).toFixed(3)
          s.wl.forEach((w) => { w.style.translate = `${(-hp * 24).toFixed(2)}vw ${(-hp * 8).toFixed(2)}vh` }); s.wr.forEach((w) => { w.style.translate = `${(hp * 24).toFixed(2)}vw ${(-hp * 8).toFixed(2)}vh` })
          return
        }
        s.tp = clamp((vh * .68 - r.top) / (r.height * .6))
        s.p += (s.tp - s.p) * .16
        if (Math.abs(s.tp - s.p) < .001) s.p = s.tp; else busy = true
        const q = Math.round(s.p * 300) / 300
        if (q !== s.last) {
          s.last = q; s.node.style.setProperty('--p', q)
          const c = clamp((q - .03) / .55); s.counters.forEach((n) => { n.textContent = fmt(n, c) })
        }
        if (fine) {
          const mx = clamp((cx - (r.left + r.width / 2)) / (vw * .5), -1, 1), my = clamp((cy - (r.top + r.height / 2)) / (vh * .5), -1, 1)
          if (s.art) s.art.style.transform = `perspective(1300px) rotateY(${(-mx * 7).toFixed(2)}deg) rotateX(${(my * 5).toFixed(2)}deg)`
          s.sheets.forEach((h) => { h.style.transform = `perspective(1100px) rotateY(${(-mx * 5).toFixed(2)}deg) rotateX(${(my * 3.5).toFixed(2)}deg)` })
        }
      })
      if (busy) kick()
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame) }
    const onMove = (e) => { tx = e.clientX; ty = e.clientY; kick() }
    addEventListener('pointermove', onMove, { passive: true }); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick)
    kick()
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('scroll', kick); removeEventListener('resize', kick) }
  }, [root])
}

/* Experiment: the whole portfolio as a paper-and-ink illustration (route /v2). */
export default function V2() {
  usePageMeta('Adish Shah | Full-stack developer and AI builder, Mumbai', 'Full-stack developer and AI builder in Mumbai. Next.js, Supabase and LLM agents: a Meta Ads CRM, a WhatsApp lead bot and a multi-agent data analyst.')
  const root = useRef(null)
  useReveal(root)
  useScenes(root)
  useEffect(() => {
    const prev = document.body.style.background, sb = document.documentElement.style.scrollBehavior
    document.body.style.background = '#e8e3d6'; document.documentElement.style.scrollBehavior = 'smooth'
    return () => { document.body.style.background = prev; document.documentElement.style.scrollBehavior = sb }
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
        <div className="pin">
        <div className="stage3">
          <div className="L" data-d="-28" data-z="-140"><div className="hud" aria-hidden="true"><Hud /></div></div>
          <div className="L" data-d="-18" data-z="-90"><div className="sun" /></div>
          <div className="L" data-d="-10" data-z="-50"><div className="name" aria-hidden="true"><small>Hello, I’m</small>Adish</div></div>
          <div className="L" data-d="6" data-z="30"><Bust /></div>
          <div className="L" data-d="24" data-z="70">
            <div className="w w1"><div className="sc"><i className="tape" /><Screen kind="bars" title="DATA" /></div></div>
            <div className="w w2"><div className="sc"><i className="tape" /><Dial /></div></div>
            <div className="w w3"><div className="sc"><i className="tape" /><Chip /></div></div>
          </div>
          <div className="L" data-d="34" data-z="110">
            <div className="w w4"><div className="sc"><i className="tape" /><Screen kind="lines" title="AGENT" /></div></div>
            <div className="w w5"><div className="sc"><i className="tape" /><Plug /></div></div>
            <div className="w w6"><div className="sc"><i className="tape" /><Screen kind="warn" title="LEAD" /></div></div>
            <div className="w w7"><div className="sc"><i className="tape" /><ClaudeSparks u={usage} /></div></div>
          </div>
        </div>
        <div className="copy">
          <span className="tagline">Full stack + AI developer · DJSCE, Mumbai</span>
          <h1>I build full-stack apps and AI agents. <span>Next.js, Supabase, Python and LLMs.</span></h1>
          <div className="cta"><a className="btn solid" href={WA} target="_blank" rel="noopener">Message me on WhatsApp</a><Link className="btn ghost" to="/projects">All projects</Link></div>
          <a className="cstrip" href="#claude"><i /> Built with Claude · <b>{(usage.tokens / 1e9).toFixed(2)}B</b> tokens · <b>{usage.activeDays}</b> days</a>
        </div>
        <div className="veil" aria-hidden="true" />
        <div className="pincap" aria-hidden="true"><span>Prompt in.</span> <span>Agent works.</span> <em className="serif">Shipped.</em></div>
        </div>
      </header>

      <main className="after">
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

      {/* BUILT WITH CLAUDE */}
      <section className="plate rev usage" id="claude" data-scene="plate">
        <div className="txt rv">
          <span className="fig">FIG. 06 · BUILT WITH CLAUDE</span>
          <div className="num" data-count={(usage.tokens / 1e9).toFixed(3)} data-dec="2" data-suf="B">{(usage.tokens / 1e9).toFixed(2)}B</div>
          <h2>Tokens of Claude, {Math.round((Date.parse(usage.to) - Date.parse(usage.from)) / 864e5) + 1} days</h2>
          <p>Counted from my own Claude Code usage logs, {fmtDay(usage.from)} to {fmtDay(usage.to)}. Most of it is Claude re-reading the project between steps; the part it actually wrote is below.</p>
          <div className="tiles">
            <div><b data-count={(usage.output / 1e6).toFixed(2)} data-dec="2" data-suf="M">{(usage.output / 1e6).toFixed(2)}M</b><span>tokens Claude wrote</span></div>
            <div><b data-count={usage.activeDays}>{usage.activeDays}</b><span>days of building</span></div>
            <div><b data-count={Math.round(usage.cost)} data-pre="$">${Math.round(usage.cost)}</b><span>at API list prices</span></div>
          </div>
          <p className="fine">Totals only, from <code>ccusage</code>. The dollar figure is an estimate at list prices, not a bill. Updated {fmtDay(usage.updated)}.</p>
        </div>
        <div className="art"><UsageChart data={usage} /></div>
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
      <footer>© 2026 Adish Shah · Mumbai · <Link to="/projects">All projects</Link></footer>
      </main>
    </div>
  )
}
