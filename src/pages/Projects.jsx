import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../App'
import { P, SHOTS, CATS, OUT, BEST } from '../data/projects'
import { WA, CV } from '../data/metrics'
import { Defs, Windows } from '../v2/Art'

const LABEL = { ai: 'AI agent', ml: 'Machine learning', crm: 'CRM and leads', fullstack: 'Full-stack app', web: 'Frontend', clubs: 'Hackathon / club' }
const BY_ID = Object.fromEntries(P.map((p) => [p.id, p]))
const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
const byRecent = (a, b) => b.date.localeCompare(a.date)
const LATEST = P.map((p) => p.date).sort().pop()
const NEWEST = P.slice().sort(byRecent).slice(0, 3).map((p) => p.id)
const FEATURED = P.find((p) => p.featured)
const TOP = P.filter((p) => p.mine).sort((a, b) => b.mine - a.mine).slice(0, 8)
const TEAM = [
  ['Parmar Properties (company)', 'Main site, listings and Meta CRM · 75+ commits'],
  ['Resunova.io (internship)', 'Cover letter builder, web and API · 11 commits'],
  ['DJSCE CodeAI', 'Club website and online IDE · 12 commits'],
  ['VisionQC', 'Team project · 9 commits'],
  ['TAPS2', 'Team project, 3D and deploy fixes · 8 commits'],
  ['PawsConnect', 'Team project, deploy and API paths · 7 commits'],
]

const Ext = ({ href, className, children }) => <a className={className} href={href} target="_blank" rel="noopener">{children}</a>
const Did = ({ items }) => <ul className="did">{items.map((d) => <li key={d}>{d}</li>)}</ul>
const Stack = ({ items }) => <div className="stack">{items.map((s) => <span key={s}>{s}</span>)}</div>

function Card({ p }) {
  const isNew = NEWEST.includes(p.id)
  let who = p.total
    ? <><b>{p.mine || 0}</b> of {p.total} commits mine{p.ai ? ` · ${p.ai} with Claude Code` : ''}</>
    : <><b>{p.mine}</b> commits in the company repo</>
  if (!p.mine && p.ai) who = <><b>{p.ai}</b> commits, all with Claude Code</>
  return (
    <article className={'card' + (p.featured || p.hot ? ' hot' : '')}>
      {SHOTS.includes(p.id)
        ? <a className="thumb" href={p.live || p.repo} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true"><img src={`/assets/shots/${p.id}.jpg`} alt="" loading="lazy" width="800" height="500" /></a>
        : <div className="thumb flowthumb" aria-hidden="true"><span className="tl">How it works</span><div className="fl">
          {(p.flow || [p.name]).map((x, i, a) => <b className="st" key={x}>{i > 0 && <i>→</i>}<span className={i === a.length - 1 ? 'end' : undefined}>{x}</span></b>)}
        </div></div>}
      <div className="top"><span className="cat">{LABEL[p.cat[0]]}</span><span className={isNew ? 'new' : undefined}>{isNew ? 'New · ' : ''}{fmt(p.date)}</span></div>
      <h4>{p.name}</h4><p className="what">{p.what}</p>
      <div className="lbl">What I did</div><Did items={p.did} />
      <div className="lbl">Used</div><Stack items={p.stack} />
      <div className="role"><span>{p.role}</span><span>{who}</span></div>
      <div className="foot">
        {p.live && <Ext className="live" href={p.live}>Live ↗</Ext>}
        <Ext href={p.repo}>Code ↗</Ext>
      </div>
    </article>
  )
}

export default function Projects() {
  usePageMeta('Projects | Adish Shah', 'Projects by Adish Shah: AI agents, CRMs, lead pipelines, full-stack apps and websites, chosen from 55 GitHub repositories.')
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState('recent')
  const list = useMemo(() => {
    const l = P.filter((p) => cat === 'all' || p.cat.includes(cat))
    return l.sort(sort === 'recent' ? byRecent : (a, b) => (b.mine || 0) - (a.mine || 0))
  }, [cat, sort])
  const f = FEATURED, max = TOP[0].mine
  useEffect(() => { const prev = document.body.style.background; document.body.style.background = '#e8e3d6'; return () => { document.body.style.background = prev } }, [])

  return (
    <div className="pg-v2 pg-projects">
      <Defs />
      <nav id="pill" aria-label="Main">
        <Link className="ico" to="/" aria-label="Home"><b>{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</b></Link>
        <Link to="/">Home</Link>
        <Link to="/projects" aria-current="page">Projects</Link>
        <a className="btn ghost" href={CV} download>Download CV</a>
        <Ext className="btn solid" href={WA}>Get in touch</Ext>
      </nav>

      <main className="wrap">
        <header className="ph">
          <div>
          <span className="chip"><span className="dot" />Projects</span>
          <h1>Everything I've built. <span>Minus the duplicates.</span></h1>
          <p className="lede">Chosen from my 55 GitHub repositories. Copies, forks, empty repos and coursework are merged or left out (the full list is at the bottom). Each card says what it is, what I did, what I used, and how many of the commits are mine. Some commits were written with Claude Code in my sessions; the cards say so.</p>
          <div className="stats" id="stats">
            {[[P.length, 'Projects'], ['55', 'Repositories'], ['519', 'My commits'], [fmt(LATEST), 'Last push']].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}
          </div>
          </div>
          <div className="art ph-art"><Windows /></div>
        </header>

        {/* most contributed */}
        <div className="feat">
          <article className="panel" id="featured">
            <a className="fthumb" href={f.live} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true"><img src="/assets/shots/parmar.jpg" alt="" width="800" height="500" /></a>
            <span className="chip"><span className="dot" />Most contributed</span>
            <h2>{f.name}. <span>My biggest project.</span></h2>
            <p>{f.what}</p>
            <Did items={f.did} />
            <div className="bignum"><b>{f.mine}</b><span>commits in the main repository, the most of any project I have worked on.</span></div>
            <Stack items={f.stack} />
            <div className="links">
              <Ext className="go" href={f.live}>Visit site ↗</Ext>
              {f.extra.map(([name, url]) => <Ext key={name} href={url}>{name} ↗</Ext>)}
              <Ext href={f.repo}>Code ↗</Ext>
            </div>
          </article>
          <aside className="panel">
            <h3>Where my commits go <span>top 8</span></h3>
            <div className="rank" id="rank">
              {TOP.map((p, i) => <div key={p.id}><em>{p.name}</em><i style={{ width: (p.mine / max * 100) + '%', animationDelay: (i * 60) + 'ms' }} /><b>{p.mine}</b></div>)}
            </div>
          </aside>
        </div>

        <nav className="jump" aria-label="Jump to a category">
          <span>Best of</span>
          {BEST.map((b) => <a key={b.id} href={'#' + b.id}>{b.title}</a>)}
          <a href="#all">All {P.length}</a>
        </nav>

        {BEST.map((b) => (
          <section className="best" id={b.id} key={b.id}>
            <div className="bh"><h2>{b.title}</h2><p>{b.blurb}</p></div>
            <div className="grid">{b.ids.map((id) => <Card key={id} p={BY_ID[id]} />)}</div>
          </section>
        ))}

        <div className="bh all" id="all"><h2>All {P.length} projects</h2><p>Filter by area, or sort by how much of the work is mine.</p></div>
        <div className="bar" role="toolbar" aria-label="Filter projects">
          <div className="grp" id="filters">
            {CATS.map(([id, label]) => (
              <button key={id} type="button" className="f" aria-pressed={cat === id} onClick={() => setCat(id)}>
                {label}<small>{id === 'all' ? P.length : P.filter((p) => p.cat.includes(id)).length}</small>
              </button>
            ))}
          </div>
          <div className="sort" role="group" aria-label="Sort">
            <button type="button" aria-pressed={sort === 'recent'} onClick={() => setSort('recent')}>Most recent</button>
            <button type="button" aria-pressed={sort === 'commits'} onClick={() => setSort('commits')}>Most commits</button>
          </div>
        </div>
        <div className="grid" id="grid" aria-live="polite">
          {list.length ? list.map((p) => <Card key={p.id} p={p} />) : <p className="empty">Nothing here yet.</p>}
        </div>

        <section className="more">
          <h2>Team and internship work. <span>In other people's repositories.</span></h2>
          <p>Commits I made to repositories owned by a team, a company or a classmate.</p>
          <div className="team">{TEAM.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}</div>
        </section>

        <section className="more">
          <h2>Merged or left out. <span>So you only see the good ones.</span></h2>
          <details>
            <summary>See the 29 repositories that are not shown as their own card</summary>
            <div className="out" id="out">{OUT.map(([a, b]) => <div key={a}><b>{a}</b><span>{b}</span></div>)}</div>
          </details>
        </section>

        <footer className="pfoot">
          <span>© 2026 Adish Shah · Mumbai</span>
          <span><Ext href="https://github.com/adishshah29-eng">GitHub</Ext> · <Ext href="https://www.linkedin.com/in/adishshah29">LinkedIn</Ext> · <Link to="/">Home</Link></span>
        </footer>
      </main>
    </div>
  )
}
