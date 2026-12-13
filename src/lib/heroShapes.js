import { clamp, sm, tau } from './math'

/* Particle artwork for the home page. Each point has a destination in each of the six shapes:
   hero network, database, pipeline, bars, agent loop, paper plane. */
export function buildHeroShapes(count) {
  let seed = 57
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function shape(sample) {
    const data = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) data.set(sample(i, random(), random()), 4 * i)
    return data
  }
  function gauss() { return (random() + random() + random() - 1.5) * .8 }

  // Each point stores a tint and a phase packed in one number. The phase says how far along its path
  // the point sits, so light packets can travel along the real streams, edges and rings.
  function pk(tint, phase) { return Math.round(tint * 60) + 64 * Math.round(clamp(phase, 0, 1) * 1000) }
  function blob(cx, cy, cz, r, tint, phase) {
    const gx = gauss(), gy = gauss(), gz = gauss(), n = Math.hypot(gx, gy, gz) || 1, rad = random() < .55 ? r : r * Math.cbrt(random())
    return [cx + gx / n * rad, cy + gy / n * rad, cz + gz / n * rad, pk(tint, phase)]
  }

  // Hero: a layered neural network. Every node joins every node in the next layer.
  const netLayers = (() => {
    const sizes = [4, 7, 8, 7, 4], xs = [-1.5, -.75, 0, .75, 1.5]
    return sizes.map((n, L) => {
      const layer = []
      for (let k = 0; k < n; k++) {
        const t = (k + .5) / n
        layer.push([xs[L], (t - .5) * (n > 5 ? 1.7 : 1.25), Math.sin(k * 2.4 + L * 1.3) * .34])
      }
      return layer
    })
  })()
  const netNodes = [].concat(...netLayers.map((l, L) => l.map((n) => n.concat(L))))
  const netEdges = (() => {
    const edges = []
    for (let L = 0; L < netLayers.length - 1; L++)
      netLayers[L].forEach((a) => { netLayers[L + 1].forEach((b) => { edges.push([a, b, L]) }) })
    return edges
  })()
  const orb = shape((i, u, v) => {
    if (i % 4 === 0) {
      const k = Math.floor(u * netNodes.length), n = netNodes[k]
      return blob(n[0], n[1], n[2], .06, n[3] === 4 ? 1 : (k % 7 === 0 ? .9 : .3), n[3] / 4)
    }
    const e = netEdges[Math.floor(u * netEdges.length)], A = e[0], B = e[1]
    return [A[0] + (B[0] - A[0]) * v + .004 * gauss(), A[1] + (B[1] - A[1]) * v + .004 * gauss(), A[2] + (B[2] - A[2]) * v + .004 * gauss(), pk(.05, (e[2] + v) / 4)]
  })

  // Extrude the outlines from both sides, keeping the fine edges visible on tilt.
  function emblem(outline, depth) {
    const path = new Path2D(outline)
    const ctx = document.createElement('canvas').getContext('2d')
    const inside = (x, y) => ctx.isPointInPath(path, x, y)
    const samples = [], edge = []
    for (let y = 0; y < 200; y += .8) {
      for (let x = 0; x < 200; x += .8) {
        if (!inside(x, y)) continue
        samples.push([x, y])
        if (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1)) edge.push([x, y])
      }
    }
    return shape((i, u, v) => {
      const side = i % 4 === 0
      const pool = side ? edge : samples
      const [x, y] = pool[Math.floor(u * pool.length)]
      const z = side ? 2 * v - 1 : (v < .22 ? -1 : 1)
      return [(x - 100 + random() - .5) / 100, (100 - y + random() - .5) / 100, z * depth, pk(side ? .85 : .04, x / 200)]
    })
  }

  // Scene 1: a database. Plates, columns and one glowing row of records.
  const db = shape((i, u, v) => {
    const R = .8, H = .75, m = i % 4
    if (m === 0) { const r = Math.floor(v * 4), a = u * tau; return [R * Math.cos(a), H - r * .5 + .006 * gauss(), R * Math.sin(a), pk(r === 1 ? .95 : .12, u)] }
    if (m === 1) { const a = Math.floor(u * 48) / 48 * tau; return [R * Math.cos(a), H - 1.5 * v, R * Math.sin(a), pk(.05, v)] }
    if (m === 2) { // record dashes on the glowing row
      const a = Math.floor(u * 24) / 24 * tau + .05 * v; return [R * 1.02 * Math.cos(a), .25 + .1 * gauss() * .3, R * 1.02 * Math.sin(a), pk(.9, u)]
    }
    const r = (Math.floor(u * 7) + 1) / 7 * R, a = v * tau
    return [r * Math.cos(a), H, r * Math.sin(a), pk(.2, r / R)]
  })

  // Scene 2: five ad accounts stream into one webhook and out to the pipeline.
  const srcY = [-.8, -.4, 0, .4, .8]
  const pipe = shape((i, u, v) => {
    const m = i % 8, k = Math.floor(u * 5), y0 = srcY[k], z0 = (k - 2) * .1
    if (m === 0) return blob(-1, y0, z0, .1, .35, 0)
    if (m === 1) return blob(0, 0, 0, .14, 1, .5)
    if (m >= 6) return [v * 1.05, .03 * gauss(), .03 * gauss(), pk(.25 + .75 * sm(v), .5 + .5 * v)]
    const t = v, q = 1 - t
    const x = -q * q * q - 1.35 * q * q * t - .9 * q * t * t
    const y = y0 * (q * q * q + 3 * q * q * t + .3 * q * t * t)
    return [x + .02 * gauss(), y + .02 * gauss(), z0 * q + .02 * gauss(), pk(.05, .5 * t)]
  })

  // Scene 3: bars that climb, with a trend line over the tops.
  const barH = [.18, .24, .32, .46, .68, 1.0, 1.45]
  const bars = shape((i, u, v) => {
    const m = i % 6, ph = (x) => (x + 1.05) / 2.1
    if (m === 0) {
      const sv = v * 6, k = Math.min(5, Math.floor(sv)), f = sv - k, bx = (n) => -.9 + n * .3
      const x = bx(k) + (bx(k + 1) - bx(k)) * f
      return [x + .015 * gauss(), -.6 + barH[k] + (barH[k + 1] - barH[k]) * f + .015 * gauss(), .015 * gauss(), pk(.9, ph(x))]
    }
    if (m === 1) { const x = -1.05 + 2.1 * v; return [x, -.7, .015 * gauss(), pk(.05, ph(x))] }
    const k = Math.floor(u * 7), h = barH[k], rows = Math.max(2, Math.round(h * 14)), x = -.9 + k * .3 + (random() - .5) * .17
    return [x, -.7 + h * Math.floor(v * rows) / rows, (random() - .5) * .14, pk(k === 6 ? 1 : k >= 4 ? .35 : .1, ph(x))]
  })

  // Scene 4: the agent loop. Planner, Executor, Critic and Synthesizer around a shared core.
  const loopShape = shape((i, u, v) => {
    const R = .8, q = Math.PI / 2, m = i % 10
    if (m === 0 || m === 5) { const k = Math.floor(u * 4), a = k * q; return blob(R * Math.cos(a), 0, R * Math.sin(a), .14, k === 3 ? 1 : .25, k / 4) }
    if (m === 1 || m === 2 || m === 7) { const k = Math.floor(u * 4), a = (k + v) * q; return [R * Math.cos(a) + .02 * gauss(), .02 * gauss(), R * Math.sin(a) + .02 * gauss(), pk(.06, (k + v) / 4)] }
    if (m === 6) { // arrowheads pointing round the loop
      const k = Math.floor(u * 4), a = (k + .55) * q, side = random() < .5 ? -1 : 1, len = .16 * v
      const tx = -Math.sin(a), tz = Math.cos(a), rx = Math.cos(a), rz = Math.sin(a)
      return [R * rx + (-tx * .8 + side * rx * .6) * len, .02 * gauss(), R * rz + (-tz * .8 + side * rz * .6) * len, pk(.9, (k + .55) / 4)]
    }
    if (m === 3 || m === 8) { const k = Math.floor(u * 4), a = k * q; return [R * v * Math.cos(a), .02 * gauss(), R * v * Math.sin(a), pk(.12 + .2 * v, k / 4 + v * .2)] }
    if (m === 4) { const a = u * tau; return [1.16 * Math.cos(a), .35 * Math.cos(a) + .19 * Math.sin(a), 1.12 * Math.sin(a), pk(.99, u)] }
    return blob(0, 0, 0, .16, .7, 0)
  })

  // Scene 5: a paper plane. It ships.
  const plane = emblem('M16 96 L184 16 L144 184 L98 126 Z', .09)

  const shapes = [orb, db, pipe, bars, loopShape, plane]
  // The position attribute gives Three.js the vertex count and each point its own random seed.
  const jitter = Float32Array.from({ length: count * 3 }, random)
  return { shapes, jitter, random }
}
