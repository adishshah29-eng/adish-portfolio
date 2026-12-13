import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../App'
import { buildGallery } from '../lib/galleryShapes'

const LV = [200, 184, 255], LM = [220, 244, 90], LEVELS = 10

/* Draws every card's points on a 2D canvas with a small perspective projection, only while on screen. */
function useGalleryLoop(canvases, models) {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const cards = canvases.current.map((c, idx) => ({ c, ctx: c.getContext('2d'), pts: models[idx].pts, tilt: models[idx].tilt, visible: true, off: idx * .7, d: 1 }))
    const io = new IntersectionObserver((es) => es.forEach((e) => { const k = cards.find((x) => x.c === e.target); if (k) k.visible = e.isIntersecting }))
    cards.forEach((k) => io.observe(k.c))
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2)
      cards.forEach((k) => { const r = k.c.getBoundingClientRect(); k.c.width = r.width * d; k.c.height = r.height * d; k.d = d })
    }
    size(); addEventListener('resize', size)
    const bucket = Array.from({ length: LEVELS }, () => [])
    let raf = 0
    function draw(now) {
      raf = requestAnimationFrame(draw)
      const t = reduce ? 0 : now / 1000
      cards.forEach((k) => {
        if (!k.visible) return
        const ctx = k.ctx, W = k.c.width, H = k.c.height, sc = Math.min(W, H) * .34
        const yaw = .5 * Math.sin(t * .35 + k.off) + .2, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(k.tilt), sp = Math.sin(k.tilt)
        ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#0e0e10'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'
        for (let b = 0; b < LEVELS; b++) bucket[b].length = 0
        for (let i = 0; i < k.pts.length; i++) {
          const p = k.pts[i], x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] * cp - z * sp, z2 = p[1] * sp + z * cp, f = 3.2 / (3.2 + z2)
          const fp = ((p[4] * 2 - t * .3) % 1 + 1) % 1, pulse = Math.min(1, (fp < .025 ? fp / .025 : 1) * Math.exp(-fp * 9) * 1.5), tint = Math.min(1, p[3] + pulse * .85)
          const lvl = Math.min(LEVELS - 1, Math.floor(tint * LEVELS))
          bucket[lvl].push(W / 2 + x * sc * f, H / 2 - y * sc * f, (.9 + pulse * .9) * k.d * f * (z2 < 0 ? 1.15 : .85))
        }
        for (let b = 0; b < LEVELS; b++) {
          const tt = b / (LEVELS - 1), r = Math.round(LV[0] + (LM[0] - LV[0]) * tt), g = Math.round(LV[1] + (LM[1] - LV[1]) * tt), bl = Math.round(LV[2] + (LM[2] - LV[2]) * tt)
          ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + bl + ',' + (.38 + .5 * tt) + ')'
          const a = bucket[b]
          for (let j = 0; j < a.length; j += 3) ctx.fillRect(a[j], a[j + 1], a[j + 2], a[j + 2])
        }
      })
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size) }
  }, [canvases, models])
}

export default function Shapes() {
  usePageMeta('Pick the shapes | Adish Shah')
  useEffect(() => {
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m)
    return () => m.remove()
  }, [])
  const models = useMemo(() => buildGallery(innerWidth < 700 ? 2600 : 4200), [])
  const canvases = useRef([])
  useGalleryLoop(canvases, models)
  return (
    <div className="pg-shapes">
      <header>
        <Link className="back" to="/">← Back to the portfolio</Link>
        <h1>Pick your shapes. <span>Reply with the numbers.</span></h1>
        <p>Fifteen particle models about generative and agentic AI. Each one moves the way it will on the site, with light packets travelling along its paths. Tell me which number goes in which scene.</p>
        <div className="now">
          <span>Hero: <b>1</b></span><span>40+ properties</span><span>600+ leads</span><span>+1,767% impressions</span><span>Projects scene</span><span>Close</span>
        </div>
      </header>
      <main className="grid" id="grid">
        {models.map((s, i) => (
          <article className="card" key={s.name}>
            <span className="num">{i + 1}</span><span className="tag">{s.tag}</span>
            <canvas ref={(el) => { canvases.current[i] = el }} />
            <div className="meta"><h2>{i + 1}. {s.name}</h2><p>{s.desc}</p></div>
          </article>
        ))}
      </main>
    </div>
  )
}
