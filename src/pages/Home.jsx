import { memo, useCallback, useEffect, useRef, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import Timeline from '../components/Timeline'
import { startStage } from '../lib/stage'
import { metrics, extras, bestWork, WA, CV } from '../data/metrics'

/* what the stage tells React: which result (-1 intro, 0..2 metrics, 3+ none) is on screen */
function createStore() {
  let v = -1
  const subs = new Set()
  return {
    get: () => v,
    set(n) { if (n !== v) { v = n; subs.forEach((f) => f()) } },
    subscribe(f) { subs.add(f); return () => subs.delete(f) },
  }
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Result({ store, onNext }) {
  const metric = useSyncExternalStore(store.subscribe, store.get)
  const has = metric >= 0 && metric < metrics.length
  const intro = metric === -1
  const m = has ? metrics[metric] : ['', '', '']
  const tip = matchMedia('(hover:hover)').matches ? 'Hover the network for my stack' : 'Tap the network for my stack'
  return (
    <div id="result" role="status" aria-live="polite" aria-atomic="true" data-intro={String(intro)} data-m={has ? metric : undefined}>
      <div id="metric" key={metric} className={reduceMotion() ? '' : 'pop'}>
        <span>{m[1]}</span><strong>{m[0]}</strong><p>{m[2]}</p>
        <em id="orbTip">{tip}</em>
        <button type="button" id="nextResult" onClick={onNext}>
          {intro ? 'Explore results ↓' : metric === 2 ? 'Explore my work ↓' : 'Next result ↓'}
        </button>
      </div>
      {has && extras[metric].map((x) => <Extras key={'x' + metric + x.side} x={x} />)}
    </div>
  )
}

/* The detail card that fills the other side of each result screen. */
function Extras({ x }) {
  return (
    <aside className={'mp mp-' + x.side + (reduceMotion() ? '' : ' pop')} aria-label={x.title}>
      <h3>{x.title}</h3>
      {x.steps && <ol>{x.steps.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ol>}
      {x.tiles && <div className="tiles">{x.tiles.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>}
      <div className="tags">{x.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
    </aside>
  )
}

const orbItems = [
  { s: '--x:79%;--y:45%;--mx:68%;--my:46%;--r:-7deg;--delay:145ms;--dx:8px;--dy:-10px', icon: 'claude', name: 'AI Agents', sub: 'Claude · Gemini · MCP', primary: true },
  { s: '--x:13%;--y:46%;--mx:24%;--my:50%;--r:6deg;--delay:195ms;--dx:-7px;--dy:9px', icon: 'nextjs', name: 'Next.js', sub: 'React · TypeScript' },
  { s: '--x:86%;--y:61%;--mx:74%;--my:60%;--r:4deg;--delay:230ms;--dx:9px;--dy:8px', icon: 'supabase', name: 'Supabase', sub: 'Postgres · RLS' },
  { s: '--x:24%;--y:66%;--mx:28%;--my:68%;--r:-5deg;--delay:265ms;--dx:-8px;--dy:-9px', icon: 'whatsapp', name: 'WhatsApp', sub: 'Lead bots' },
  { s: '--x:71%;--y:87%;--mx:60%;--my:73%;--r:3deg;--delay:300ms;--dx:7px;--dy:-8px', icon: 'n8n', name: 'n8n', sub: 'Automation' },
]
/* turn "--x:79%;--y:45%" into a React style object of custom properties */
const vars = (s) => Object.fromEntries(s.split(';').map((kv) => kv.split(':')))

/* Everything the scroll engine animates. Rendered once, never re-rendered: the engine owns its style. */
const Scene = memo(function Scene({ store, onNext }) {
  return (
    <>
      <div id="spacer" />
      <div id="stage">
        <div id="frame">
          <div id="glow" />
          <div id="hello" aria-hidden="true">
            <span className="intro">Hello, I’m</span>
            <span className="name">{'Adish'.split('').map((c, i) => <span key={i} className="ltr" style={{ animationDelay: (i * 70 + 150) + 'ms' }}>{c}</span>)}</span>
          </div>
          <canvas id="gl" role="img" aria-label="Results: 26 projects built, 519 commits, and 1,767 percent growth in Google impressions." />
          <button type="button" id="orbServices" hidden aria-expanded="false" aria-label="Explore my stack" aria-controls="orbLabels" />
          <span id="orbLabels" aria-hidden="true">
            {orbItems.map((o) => (
              <span key={o.name} className={'orbItem' + (o.primary ? ' primary' : '')} style={vars(o.s)}>
                <img src={`/assets/icons/${o.icon}.svg`} alt="" />{o.name}<small>{o.sub}</small>
              </span>
            ))}
          </span>
          <Result store={store} onNext={onNext} />

          <div id="s1">
            <div className="row"><span className="chip"><span className="dot" />Full stack + AI developer</span><span className="chip ghost">DJSCE · Mumbai</span></div>
            <h1>I build full-stack apps and AI agents. <span>Next.js, Supabase, Python and LLMs.</span></h1>
          </div>

          <div id="heroStats" aria-hidden="true">
            {[['26', 'projects'], ['519', 'commits'], ['19', 'live sites']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
          </div>
          <div id="cardTitle">
            <span className="chip"><span className="dot" />Work</span>
            <h2>From a prompt, <span>to an agent that ships.</span></h2>
          </div>
        </div>

        {/* PANELS (scene 2): drawn UI, no stock photos */}
        <div className="panel leads hide-m" data-i="0" data-dx="-140" data-dy="-20" data-depth="1" style={{ left: '12vw', top: '21vh' }}>
          <h3>Agent run</h3>
          <div><i />Planner wrote the plan</div>
          <div><i />Code ran in a sandbox</div>
          <div><i />Critic approved</div>
        </div>
        <div className="panel hook hide-m" data-i="1" data-dx="-120" data-dy="30" data-depth="0.7" style={{ left: '15.5vw', top: '44vh' }}>
          <h3>Tool call</h3>
          <code><b>POST</b> /analyze</code>
          <code>4 agents</code>
          <code><u>→ report ready</u></code>
        </div>
        <div className="panel pill-btn hide-m" data-i="2" data-dx="-160" data-dy="0" data-depth="1.2" style={{ left: '5vw', top: '40vh' }}>Add dataset <b>+</b></div>

        <div className="panel toolbar hide-m" data-i="3" data-dx="140" data-dy="-30" data-depth="1.1" style={{ left: '63vw', top: '22vh' }}>Plan<em>⌘P</em> Run<em>⌘R</em> Review<em>⌘E</em></div>
        <div className="panel channels" data-i="4" data-dx="150" data-dy="10" data-depth="0.8" style={{ left: '70.5vw', top: '30vh' }}>
          <h3>What I ship with</h3>
          {[['claude', 'Claude', 'Agents'], ['gemini', 'Gemini', 'Vision, tutor'], ['python', 'Python', 'ML, pandas'], ['nextjs', 'Next.js', 'Apps, CMS']].map(([i, n, d]) => (
            <div className="chrow" key={i}><img src={`/assets/icons/${i}.svg`} alt="" /><b>{n}</b><span>{d}</span></div>
          ))}
        </div>
        <div className="panel toast hide-m" data-i="5" data-dx="130" data-dy="40" data-depth="1.3" style={{ left: '65vw', top: '64vh' }}><i>✓</i>Report ready, 3 charts</div>
        <div className="panel composer" data-i="6" data-dx="0" data-dy="90" data-depth="0.5" style={{ left: '34vw', top: '69vh' }}>
          <div className="typed" id="typed" />
          <div className="bar">
            <span className="chip">+</span>
            <span className="chip"><img src="/assets/icons/claude.svg" alt="" />Claude</span>
            <span className="chip"><img src="/assets/icons/gemini.svg" alt="" />Gemini</span>
            <span className="send" aria-hidden="true">↑</span>
          </div>
        </div>

        {/* COLUMN 3: projects (globe on the left) */}
        <section className="col" id="col3" aria-label="Projects">
          <div className="chips" data-i="0"><span className="chip"><span className="dot" />Projects</span><span className="chip ghost">Built, tested, shipped</span></div>
          <h2 data-i="1">I build AI agents <span>and the apps around them.</span></h2>
          <p className="body" data-i="2">A few of the projects I am proudest of, one from each area. Every one has tests, guardrails or real users behind it.</p>
          <div className="card best" data-i="3">
            <h3>Best work</h3>
            <ul>{bestWork.map((b, i) => (
              <li key={b.name} className={i > 2 ? 'hide-m' : undefined}><i>{b.tag}</i><div><b>{b.name}</b><span>{b.line}</span></div></li>
            ))}</ul>
          </div>
          <Link className="bigbtn" data-i="4" to="/projects"><span>See all 26 projects</span><b>→</b></Link>
        </section>

        {/* COLUMN 4: experience (globe on the right) */}
        <section className="col" id="col4" aria-label="Experience">
          <div className="chips" data-i="0"><span className="chip"><span className="dot" />Experience</span><span className="chip ghost">2024 to now</span></div>
          <h2 data-i="1">Real clients. <span>Real results.</span></h2>
          <p className="body" data-i="2">While I study AI and ML, I build what a Mumbai real estate firm runs on every day: its listings site, CRM and lead automations. Plus a feature for a US startup.</p>
          <div className="keys" data-i="3"><span className="chip">Build<em>⌘1</em></span><span className="chip">Test<em>⌘2</em></span><span className="chip">Ship<em>⌘3</em></span></div>
          <div className="card" data-i="4">
            <h3>Timeline <span className="chip ghost">2024 to now</span></h3>
            <Timeline />
            <div className="rolelist">
              <div><b>Web Development Intern</b><span>Parmar Properties · Jun 2026 to now</span></div>
              <div><b>Full Stack Intern</b><span>Resunova.io · Jun to Aug 2026</span></div>
              <div><b>B.Tech, AI and ML</b><span>DJSCE · CGPA 8.01</span></div>
            </div>
          </div>
          <div className="card" data-i="5"><h3>Achievements</h3><div className="rolelist">
            <div><b>EPOCH 1.0 Hackathon</b><span>5th of 20 teams</span></div>
            <div><b>BITS Goa and Symbiosis Robo Wars</b><span>4th place</span></div></div></div>
        </section>

        {/* CLOSE */}
        <section id="close" aria-label="Contact">
          <h2>Let's build <span>something that ships.</span></h2>
          <p>Tell me what you want to build and I will reply with how I would approach it.</p>
          <div className="actions close-links" id="book">
            <a className="primary" href={WA} target="_blank" rel="noopener">Message me on WhatsApp</a>
            <a className="second" href="https://www.linkedin.com/in/adishshah29" target="_blank" rel="noopener">LinkedIn</a>
            <a className="second" href="https://github.com/adishshah29-eng" target="_blank" rel="noopener">GitHub</a>
            <Link className="second" to="/projects">All projects</Link>
            <a className="second" href={CV} download>Download CV</a>
          </div>
        </section>
        <div id="foot">© 2026 Adish Shah · Mumbai · Product names and logos are trademarks of their owners</div>
      </div>
    </>
  )
})

export default function Home() {
  const root = useRef(null)
  const engine = useRef(null)
  const storeRef = useRef(null)
  if (!storeRef.current) storeRef.current = createStore()

  useEffect(() => {
    engine.current = startStage(root.current, storeRef.current)
    return () => { engine.current.destroy(); engine.current = null }
  }, [])

  const go = (chapter) => (e) => { e.preventDefault(); engine.current && engine.current.goChapter(chapter) }
  const next = useCallback(() => engine.current && engine.current.nextResult(), [])

  return (
    <div className="pg-home" ref={root}>
      <nav id="pill" aria-label="Main">
        <div className="ico" aria-hidden="true"><b>{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</b></div>
        <span className="live">Mumbai, India</span>
        <nav aria-label="Sections">
          <button type="button" onClick={go(0.34)}>Work</button>
          <Link className="navlink" to="/projects">Projects</Link>
          <button type="button" onClick={go(0.85)}>Experience</button>
        </nav>
        <a className="btn cv" href={CV} download>Download CV</a>
        <a className="btn book" href={WA} target="_blank" rel="noopener">Get in touch</a>
      </nav>
      <Scene store={storeRef.current} onNext={next} />
    </div>
  )
}
