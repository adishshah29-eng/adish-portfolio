import { clamp, sm, tau } from './math'

/* Particle artwork for the home page. Each point has a destination in each of the six shapes:
   hero neural network, website windows, git graph, search magnifier, prompt-to-agent flow, rocket. */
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
  // Data flows as small packets along some of the connections; the rest of the network stays dim.
  // A connection carries packets only if its tint is above zero; its phase decides when the packet passes.
  const edgeInfo = netEdges.map((e, k) => {
    const h = (Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1, h2 = (Math.sin(k * 78.233 + 1.7) * 24634.6345) % 1
    return { on: Math.abs(h) < .42, off: Math.abs(h2) }
  })
  const orb = shape((i, u, v) => {
    if (i % 4 === 0) {
      const k = Math.floor(u * netNodes.length), n = netNodes[k]
      // neurons fire at their own moments, outputs a little brighter
      return blob(n[0], n[1], n[2], .06, n[3] === 4 ? .5 : .22, ((k * 0.381966) % 1) * .6)
    }
    const ek = Math.floor(u * netEdges.length), e = netEdges[ek], A = e[0], B = e[1], info = edgeInfo[ek]
    // phase runs backwards along the edge so the bright head leads and a short tail trails behind it
    const phase = (info.off * .95 + (1 - v) * .35) / 2
    return [A[0] + (B[0] - A[0]) * v + .004 * gauss(), A[1] + (B[1] - A[1]) * v + .004 * gauss(), A[2] + (B[2] - A[2]) * v + .004 * gauss(), pk(info.on ? .05 : 0, phase)]
  })

  // Scene 1: a stack of website windows. Twenty-six projects built.
  const wins = [[-.6, .42, -.55, 1.05, .72], [.55, .55, -.25, 1.05, .72], [-.5, -.46, .05, 1.05, .72], [.6, -.38, .4, 1.05, .72], [0, .02, .85, 1.3, .9]]
  const windows = shape((i, u, v) => {
    const m = i % 6, k = Math.floor(u * wins.length), [cx, cy, cz, w, h] = wins[k], hero = k === wins.length - 1
    const L = cx - w / 2, T = cy + h / 2
    if (m <= 1) { // frame
      const s2 = v * 4, q = s2 % 1, side = Math.floor(s2)
      const px = side === 0 ? L + w * q : side === 2 ? L + w * (1 - q) : side === 1 ? L + w : L
      const py = side === 1 ? T - h * q : side === 3 ? T - h * (1 - q) : side === 0 ? T : T - h
      return [px + .003 * gauss(), py + .003 * gauss(), cz + .003 * gauss(), pk(hero ? .4 : .08, (px - L) / w * .5 + k * .1)]
    }
    if (m === 2) return [L + w * v, T - .14 + .003 * gauss(), cz, pk(hero ? .6 : .2, v * .5)]                       // title bar
    if (m === 3) { const j = Math.floor(u * 7) % 3; return blob(L + .09 + j * .07, T - .07, cz, .014, j === 2 ? .9 : .3, j / 3) } // window dots
    if (m === 4) { // lines of content
      const r = Math.floor(random() * 4), len = [.8, .55, .7, .4][r] * w
      return [L + .1 + (len - .1) * v, T - .3 - r * .12 * (hero ? 1.1 : 1) + .003 * gauss(), cz, pk(hero ? .55 : .15, v * .6 + r * .1)]
    }
    const bx = L + .1 + random() * w * .4, by = T - .24 - random() * h * .3                                  // an image block
    return [bx, by - .22, cz + .004, pk(hero ? .85 : .1, random())]
  })

  // Scene 2: a git graph. Branches split off, commits pile up, branches merge back.
  const lanes = [[0, 0, -1.4, 1.4], [.58, .1, -.7, .5], [-.58, -.12, -.2, 1.0]]            // y, z, x from, x to
  const links = [[0, 1, -.95, -.7], [1, 0, .5, .75], [0, 2, -.45, -.2], [2, 0, 1.0, 1.25]]  // from lane, to lane, x from, x to
  const commitNodes = [].concat(
    Array.from({ length: 11 }, (_, n) => [-1.3 + n * .26, 0, 0]),
    Array.from({ length: 4 }, (_, n) => [-.55 + n * .3, .58, .1]),
    Array.from({ length: 4 }, (_, n) => [-.05 + n * .3, -.58, -.12]))
  const laneAt = (l, x) => [x, lanes[l][0], lanes[l][1]]
  const commits = shape((i, u, v) => {
    const m = i % 7
    if (m === 0 || m === 1) { // branch lines
      const l = u < .55 ? 0 : u < .78 ? 1 : 2, x = lanes[l][2] + (lanes[l][3] - lanes[l][2]) * v
      return [x + .003 * gauss(), lanes[l][0] + .003 * gauss(), lanes[l][1] + .003 * gauss(), pk(.06, (x + 1.4) / 2.8 * .5)]
    }
    if (m === 2) { // branch and merge curves
      const k = Math.floor(u * links.length), [a, b, x0, x1] = links[k], sv = v * v * (3 - 2 * v)
      return [x0 + (x1 - x0) * v, lanes[a][0] + (lanes[b][0] - lanes[a][0]) * sv, lanes[a][1] + (lanes[b][1] - lanes[a][1]) * sv, pk(.1, (x0 + (x1 - x0) * v + 1.4) / 2.8 * .5)]
    }
    if (m === 3 || m === 4) { const k = Math.floor(u * commitNodes.length), n = commitNodes[k]; return blob(n[0], n[1], n[2], .06, k === 10 ? 1 : .35, k / commitNodes.length * .6) }
    if (m === 5) { const a = u * tau, r = .1 * Math.sqrt(v) + .09, n = commitNodes[10]; return [n[0] + r * Math.cos(a), n[1] + r * Math.sin(a), n[2] + .01 * gauss(), pk(.9, .7)] }  // HEAD ring
    const x = -1.4 + 2.8 * u, off = (v - .5) * .5                                                              // faint commit ticks above the main line
    return [x, .09 + .03 * Math.abs(off), 0, pk(.04, (x + 1.4) / 2.8 * .5)]
  })

  // Scene 3: a magnifying glass over a rising line. Search impressions growing.
  const lens = [-.12, .18], LR = .74
  const trend = [[-.5, -.28], [-.3, -.08], [-.14, -.16], [.08, .12], [.22, .02], [.42, .42]]
  const search = shape((i, u, v) => {
    const m = i % 7
    if (m === 0 || m === 1) { const a = u * tau, r = m === 0 ? LR : LR - .07; return [lens[0] + r * Math.cos(a), lens[1] + r * Math.sin(a), (random() - .5) * .16, pk(.12, u)] }
    if (m === 2) { // handle
      const a = -Math.PI / 4, d = LR + v * .8, g = .06
      return [lens[0] + d * Math.cos(a) + g * gauss(), lens[1] + d * Math.sin(a) + g * gauss(), g * gauss(), pk(.25, v)]
    }
    if (m === 3) { const a = u * tau, r = LR * Math.sqrt(v) * .96; return [lens[0] + r * Math.cos(a), lens[1] + r * Math.sin(a), (random() - .5) * .05, pk(.03, v)] }  // glass
    if (m === 6) { const k = Math.min(trend.length - 1, Math.floor(u * trend.length)); return blob(lens[0] + trend[k][0], lens[1] + trend[k][1], 0, .045, k === 5 ? 1 : .6, k / 6) }
    const sv = v * (trend.length - 1), k = Math.min(trend.length - 2, Math.floor(sv)), f = sv - k
    const A = trend[k], B = trend[k + 1]
    return [lens[0] + A[0] + (B[0] - A[0]) * f + .006 * gauss(), lens[1] + A[1] + (B[1] - A[1]) * f + .006 * gauss(), .01 * gauss(), pk(.5 + .4 * v, v * .9)]
  })

  // Scene 4: prompt to agent to shipped work. Tokens stream into a glowing model core,
  // and three deliverables come out: a chart, a document and a checked badge.
  const pBars = [[.36, .6], [.12, .45], [-.12, .55], [-.36, .35]]            // y, length of each prompt line
  const outs = [[1.2, .5], [1.2, 0], [1.2, -.5]]
  const quad = (A, C, B, t) => { const q = 1 - t; return [q * q * A[0] + 2 * q * t * C[0] + t * t * B[0], q * q * A[1] + 2 * q * t * C[1] + t * t * B[1]] }
  const promptFlow = shape((i, u, v) => {
    const m = i % 12
    if (m <= 1) { // the prompt: lines of tokens
      const r = Math.floor(u * 4), [y, len] = pBars[r], tp = v * 4, tk = Math.floor(tp), fr = tp % 1
      return [-1.45 + (tk + fr * .78) * len / 4, y + .004 * gauss(), .004 * gauss(), pk(.25 + (r === 2 ? .3 : 0), (tk * len / 4) / 1.5 * .5)]
    }
    if (m <= 3) { // streams from the prompt into the core
      const r = Math.floor(u * 4), y = pBars[r][0], q = quad([-.84, y], [-.56, y], [-.36, y * .2], v)
      return [q[0] + .004 * gauss(), q[1] + .004 * gauss(), .004 * gauss(), pk(.05, .05 + v * .35)]
    }
    if (m <= 6) { // the core: a glowing shell, two tilted rings
      if (m === 4) { const gx = gauss(), gy = gauss(), gz = gauss(), n = Math.hypot(gx, gy, gz) || 1, rd = random() < .6 ? .34 : .34 * Math.cbrt(random()); return [gx / n * rd, gy / n * rd, gz / n * rd, pk(.7, .5)] }
      const a = u * tau, tilt = m === 5 ? .45 : -.45, rr = .5
      return [rr * Math.cos(a), rr * Math.sin(a) * Math.sin(tilt) * .6, rr * Math.sin(a) * Math.cos(tilt), pk(.3, a / tau * .5 + .3)]
    }
    if (m === 7) { // streams out to the three results
      const k = Math.floor(u * 3), y = outs[k][1], q = quad([.38, 0], [.72, y * .1], [.98, y], v)
      return [q[0] + .004 * gauss(), q[1] + .004 * gauss(), .004 * gauss(), pk(.05, .55 + v * .35)]
    }
    const k = Math.floor(u * 3), [cx, cy] = outs[k]
    if (k === 0) { // a bar chart
      const j = Math.floor(random() * 4), hh = [.1, .17, .13, .27][j], bx = cx - .15 + j * .1, side = Math.floor(random() * 3), q = random()
      const px = side === 0 ? bx : side === 1 ? bx + .07 : bx + .07 * q, py = side === 2 ? cy - .15 + hh : cy - .15 + hh * q
      return [px, py, .004 * gauss(), pk(j === 3 ? .95 : .4, .9)]
    }
    if (k === 1) { // a document with lines of text
      if (random() < .5) { const s2 = random() * 4, q = s2 % 1, side = Math.floor(s2), w = .3, h = .4
        const px = side === 0 ? -w / 2 + w * q : side === 2 ? w / 2 - w * q : side === 1 ? w / 2 : -w / 2, py = side === 1 ? -h / 2 + h * q : side === 3 ? h / 2 - h * q : side === 0 ? -h / 2 : h / 2
        return [cx + px, cy + py, .004 * gauss(), pk(.35, .9)] }
      const r = Math.floor(random() * 4), len = [.2, .16, .2, .1][r]
      return [cx - .1 + len * random(), cy + .1 - r * .07, .004 * gauss(), pk(.2, .9)]
    }
    if (random() < .55) { const a = random() * tau; return [cx + .2 * Math.cos(a), cy + .2 * Math.sin(a), .004 * gauss(), pk(.85, .9)] }   // a checked badge
    const t = random(), pts = [[-.09, 0], [-.02, -.08], [.1, .09]], seg2 = t < .35 ? 0 : 1, f = seg2 === 0 ? t / .35 : (t - .35) / .65
    return [cx + pts[seg2][0] + (pts[seg2 + 1][0] - pts[seg2][0]) * f, cy + pts[seg2][1] + (pts[seg2 + 1][1] - pts[seg2][1]) * f, .004 * gauss(), pk(1, .9)]
  })

  // Scene 5: a rocket. It ships.
  const rocket = shape((i, u, v) => {
    const m = i % 10, R = .28, Y0 = -.5, Y1 = .3, Y2 = .95, shift = .31
    if (m <= 2) { // body and nose surface, signals climb it
      const t = v, a = u * tau, y = Y0 + t * (Y2 - Y0)
      const r = y < Y1 ? R : R * Math.pow(1 - (y - Y1) / (Y2 - Y1), .7)
      return [r * Math.cos(a), y + shift, r * Math.sin(a), pk(.05, (y - Y0) / (Y2 - Y0) * .6)]
    }
    if (m === 3) { const a = u * tau, y = Y0 + Math.floor(v * 5) / 5 * (Y1 - Y0); return [R * 1.01 * Math.cos(a), y + shift, R * 1.01 * Math.sin(a), pk(.25, .3)] } // bands
    if (m === 4) { const a = u * tau; return [(.11 + .015 * random()) * Math.cos(a), .06 + shift + .11 * Math.sin(a), R + .01, pk(.95, .4)] }            // window
    if (m === 5) { // three fins
      const f = Math.floor(u * 3), a = f * tau / 3 + .4, r1 = random(), r2 = random() * (1 - r1)
      const P0 = [R, Y0 + .38], P1 = [R, Y0], P2 = [R + .36, Y0 - .24]
      const rad = P0[0] * r1 + P1[0] * r2 + P2[0] * (1 - r1 - r2), y = P0[1] * r1 + P1[1] * r2 + P2[1] * (1 - r1 - r2)
      return [rad * Math.cos(a) + .01 * gauss(), y + shift, rad * Math.sin(a) + .01 * gauss(), pk(.2 + .5 * (r2 > .6 ? 1 : 0), .5)]
    }
    // exhaust flame streaming down, flickering
    const t = Math.pow(v, 1.25), r = .21 * (1 - t) * Math.sqrt(random()), a = u * tau
    return [r * Math.cos(a), Y0 - .02 - t * 1.05 + shift, r * Math.sin(a), pk(.55 + .45 * (1 - t), t)]
  })

  const shapes = [orb, windows, commits, search, promptFlow, rocket]
  // The position attribute gives Three.js the vertex count and each point its own random seed.
  const jitter = Float32Array.from({ length: count * 3 }, random)
  return { shapes, jitter, random }
}
