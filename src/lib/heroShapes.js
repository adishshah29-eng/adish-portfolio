import { clamp, sm, tau } from './math'

/* Particle artwork for the home page. Each point has a destination in each of the six shapes:
   hero neural network, skyline, lead funnel, search magnifier, agent with tools, rocket. */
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

  // Scene 1: a skyline of towers. Listings going live: windows light up, signals climb the edges.
  const towers = [[-1.15, -.2, .26, .75], [-.75, .25, .22, 1.35], [-.35, -.3, .28, 1.0], [.05, .2, .3, 1.7], [.45, -.25, .24, 1.15], [.85, .25, .27, 1.5], [1.2, -.15, .22, .8], [-.55, .62, .2, .55], [.6, .62, .2, .65]]
  const GY = -.85, hash = (a, b, c, d) => Math.abs((Math.sin(a * 12.9898 + b * 78.233 + c * 37.719 + d * 4.581) * 43758.5453) % 1)
  const skyline = shape((i, u, v) => {
    const m = i % 6, k = Math.floor(u * towers.length), [cx, cz, w, h] = towers[k]
    if (m === 0) { // vertical edges
      const c = Math.floor(random() * 4)
      return [cx + (c & 1 ? w : -w), GY + h * v, cz + (c & 2 ? w : -w), pk(.05, .25 + v * .5)]
    }
    if (m === 1) { // floor outlines
      const f = Math.floor(random() * Math.round(h * 6)) / Math.round(h * 6), s2 = random() * 4, q = s2 % 1, side = Math.floor(s2)
      const px = side === 0 ? -w + 2 * w * q : side === 2 ? w - 2 * w * q : side === 1 ? w : -w
      const pz = side === 1 ? -w + 2 * w * q : side === 3 ? w - 2 * w * q : side === 0 ? -w : w
      return [cx + px, GY + h * f, cz + pz, pk(.08, f * .5)]
    }
    if (m === 4) { // ground grid
      const gx = -1.6 + 3.2 * u, gz = -.95 + 1.9 * v, line = random() < .5
      return line ? [Math.round(gx * 4) / 4, GY, gz, pk(.04, Math.hypot(gx, gz) / 2)] : [gx, GY, Math.round(gz * 4) / 4, pk(.04, Math.hypot(gx, gz) / 2)]
    }
    // windows on the faces; about a third are lit, each flickering on its own
    const cols = Math.max(2, Math.round(w * 9)), rows = Math.max(3, Math.round(h * 7))
    const c = Math.floor(random() * cols), r = Math.floor(random() * rows), face = Math.floor(random() * 4)
    const fx = -w + (c + .5) * 2 * w / cols, fy = GY + (r + .5) * h / rows
    const lit = hash(k, c, r, face) < .38
    const pos = face === 0 ? [cx + fx, fy, cz - w] : face === 1 ? [cx + fx, fy, cz + w] : face === 2 ? [cx - w, fy, cz + fx] : [cx + w, fy, cz + fx]
    return [pos[0], pos[1], pos[2], pk(lit ? .75 : .02, hash(r, c, k, face))]
  })

  // Scene 2: a lead funnel. Five ad accounts pour leads in, the funnel narrows, one saved lead drops out.
  const fr = (t) => .14 + .86 * Math.pow(1 - t, 1.5)          // funnel radius at t (0 top .. 1 bottom)
  const fy = (t) => .75 - 1.5 * t
  const funnel = shape((i, u, v) => {
    const m = i % 8
    if (m === 0) { const t = Math.floor(v * 7) / 7, a = u * tau; return [fr(t) * Math.cos(a), fy(t), fr(t) * Math.sin(a), pk(.1, t)] }       // rings
    if (m === 1) { const a = Math.floor(u * 40) / 40 * tau; return [fr(v) * Math.cos(a), fy(v), fr(v) * Math.sin(a), pk(.05, v * .6)] }       // ribs
    if (m === 2 || m === 3) { // leads dropping inside the funnel
      const t = v, a = u * tau, r = fr(t) * Math.sqrt(random()) * .92
      return [r * Math.cos(a), fy(t), r * Math.sin(a), pk(random() < .3 ? .8 : .12, t * .6 + random() * .1)]
    }
    if (m === 4) { // five ad accounts above the rim
      const k = Math.floor(u * 5), a = k / 5 * tau + .3
      return blob(1.25 * Math.cos(a), 1.12, 1.25 * Math.sin(a), .1, .55, k / 5)
    }
    if (m === 5) { // streams from each account into the funnel
      const k = Math.floor(u * 5), a = k / 5 * tau + .3, t = v, q = 1 - t
      const x0 = 1.25 * Math.cos(a), z0 = 1.25 * Math.sin(a), x1 = .9 * Math.cos(a), z1 = .9 * Math.sin(a)
      return [q * q * x0 + 2 * q * t * x0 * .8 + t * t * x1 + .012 * gauss(), q * q * 1.12 + 2 * q * t * 1.12 + t * t * .75 + .012 * gauss(), q * q * z0 + 2 * q * t * z0 * .8 + t * t * z1 + .012 * gauss(), pk(.05, t * .5)]
    }
    if (m === 6) { const y = -.75 - v * .35; return [.02 * gauss(), y, .02 * gauss(), pk(.3 + .5 * v, v)] }  // the lead drops out
    return blob(0, -1.22, 0, .1, 1, .9)                                                                          // saved lead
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

  // Scene 4: an agent that calls tools. A core with a database, the web, code and a gear around it.
  const tools = [[.95, .62, .4], [-.95, .62, -.4], [.95, -.62, -.4], [-.95, -.62, .4]]
  const agentTools = shape((i, u, v) => {
    const m = i % 8, k = Math.floor(u * 4), c = tools[k], s2 = .3
    if (m === 0) return blob(0, 0, 0, .27, .85, 0)
    if (m === 1 || m === 2) return [c[0] * (.2 + .6 * v) + .008 * gauss(), c[1] * (.2 + .6 * v) + .008 * gauss(), c[2] * (.2 + .6 * v) + .008 * gauss(), pk(.08, v * .5 + k * .12)]
    const a = random() * tau
    if (k === 0) { const r = Math.floor(random() * 3); return [c[0] + s2 * Math.cos(a), c[1] - .15 + r * .15, c[2] + s2 * Math.sin(a), pk(r === 1 ? .8 : .2, .7)] }       // database
    if (k === 1) { const b = Math.acos(2 * random() - 1), on = Math.abs(Math.cos(b * 4)) > .9 || Math.abs(Math.sin(a * 4)) > .95; return [c[0] + s2 * Math.sin(b) * Math.cos(a), c[1] + s2 * Math.cos(b), c[2] + s2 * Math.sin(b) * Math.sin(a), pk(on ? .6 : .08, .7)] } // web
    if (k === 2) { const e = Math.floor(random() * 12), f = random() * 2 - 1, ax = e % 3, s1 = (e >> 2) & 1 ? 1 : -1, s3 = (e >> 3) & 1 ? 1 : -1, q = [0, 0, 0]; q[ax] = f; q[(ax + 1) % 3] = s1; q[(ax + 2) % 3] = s3 * ((e & 2) ? 1 : -1); return [c[0] + q[0] * s2 * .8, c[1] + q[1] * s2 * .8, c[2] + q[2] * s2 * .8, pk(.3, .7)] } // code cube
    const rr = s2 * (Math.floor(a / tau * 24) % 2 ? 1 : 1.25); return [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + (random() - .5) * .08, pk(.5, .7)] // gear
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

  const shapes = [orb, skyline, funnel, search, agentTools, rocket]
  // The position attribute gives Three.js the vertex count and each point its own random seed.
  const jitter = Float32Array.from({ length: count * 3 }, random)
  return { shapes, jitter, random }
}
