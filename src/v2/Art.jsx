/* Engraved paper-and-ink illustrations for /v2.
   Original vector art. Tone is built from fine hatching that fades across each shape (pattern fill + gradient mask),
   outlines are hairline, circuit traces carry flowing gold pulses, one gold accent throughout.
   Static ink sits in a light "rough" filter; animated strokes sit outside it. */

const INK = '#15140f'

export function Defs() {
  const grad = (id, x1, y1, x2, y2) => (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
  )
  const mask = (id, g) => <mask id={id} maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill={`url(#${g})`} /></mask>
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hF" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke={INK} strokeWidth=".6" /></pattern>
        <pattern id="hF2" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="3" stroke={INK} strokeWidth=".6" /></pattern>
        <pattern id="hD" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2" stroke={INK} strokeWidth=".8" /></pattern>
        <pattern id="hH" width="3" height="3" patternUnits="userSpaceOnUse"><line x1="0" y1="1" x2="3" y2="1" stroke={INK} strokeWidth=".55" /></pattern>
        <pattern id="hV" width="3" height="3" patternUnits="userSpaceOnUse"><line x1="1" y1="0" x2="1" y2="3" stroke={INK} strokeWidth=".55" /></pattern>
        <pattern id="hL" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="3" stroke="#e8e3d6" strokeWidth=".6" /></pattern>
        <pattern id="dotsP" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill={INK} /></pattern>
        <pattern id="dotsG" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1" fill="#8a6422" /></pattern>
        {grad('gR', 0, 0, 1, 0)}{grad('gL', 1, 0, 0, 0)}{grad('gB', 0, 0, 0, 1)}{grad('gT', 0, 1, 0, 0)}
        <radialGradient id="gC"><stop offset=".35" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
        <radialGradient id="gO"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        {mask('mR', 'gR')}{mask('mL', 'gL')}{mask('mB', 'gB')}{mask('mT', 'gT')}{mask('mC', 'gC')}{mask('mO', 'gO')}
        <filter id="rough" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" />
        </filter>
      </defs>
    </svg>
  )
}

/* ---------------------------------------------------------------- helpers */
/* a shape's own tone: hatch fill faded by a gradient across the shape */
const Sh = ({ d, t = 'hF', m = 'mR', o = 1, ...r }) => <path d={d} fill={`url(#${t})`} mask={`url(#${m})`} opacity={o} {...r} />

const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647

/* orthogonal circuit traces with pads, seeded so they are stable */
function traceSet(seed, w, h, n, step = 10) {
  const r = rng(seed), paths = [], pads = []
  for (let i = 0; i < n; i++) {
    let x = Math.round(r() * w / step) * step, y = Math.round(r() * h / step) * step, horiz = r() < .5
    let d = `M${x} ${y}`
    pads.push([x, y])
    for (let s = 0, k = 2 + Math.floor(r() * 3); s < k; s++) {
      const len = (2 + Math.floor(r() * 6)) * step * (r() < .5 ? -1 : 1)
      if (horiz) x = Math.max(0, Math.min(w, x + len)); else y = Math.max(0, Math.min(h, y + len))
      d += ` L${x} ${y}`
      if (s < k - 1) { const c = step * .6 * (r() < .5 ? -1 : 1); d += horiz ? ` l${Math.sign(c) * 4} ${Math.abs(c)}` : ` l${Math.abs(c)} ${Math.sign(c) * 4}`; if (horiz) y += Math.abs(c); else x += Math.abs(c) }
      horiz = !horiz
    }
    paths.push(d); pads.push([x, y])
  }
  return { paths, pads }
}
const CB = {}
const circuit = (seed, w, h, n) => CB[seed + '|' + w + '|' + h + '|' + n] || (CB[seed + '|' + w + '|' + h + '|' + n] = traceSet(seed, w, h, n))
function Circuit({ seed = 1, w = 200, h = 120, n = 12, cls = 'k hair' }) {
  const { paths, pads } = circuit(seed, w, h, n)
  return (
    <g>
      <g className={cls}>{paths.map((d, i) => <path key={i} d={d} />)}</g>
      {pads.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.7} className={i % 7 === 0 ? 'gf' : 'pf'} strokeWidth=".7" />)}
    </g>
  )
}

/* short parallel strokes that read as cloth folds / engraving */
const Folds = ({ x, y, n = 5, len = 40, dx = 4, bend = 8, rot = 0, cls = 'k hair' }) => (
  <g className={cls} transform={`rotate(${rot} ${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + i * dx} ${y} q${bend} ${len / 2} ${-bend * .4} ${len}`} />)}
  </g>
)

const ticks = (cx, cy, r1, r2, n, cls = 'k hair', a0 = 0, a1 = Math.PI * 2) => (
  <g className={cls}>{Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * (a1 - a0); return <line key={i} x1={cx + r1 * Math.cos(a)} y1={cy + r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy + r2 * Math.sin(a)} /> })}</g>
)

const gearPath = (cx, cy, r1, r2, teeth) => {
  const pts = []
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, w = Math.PI / teeth
    ;[[a - w * .5, r1], [a - w * .28, r2], [a + w * .28, r2], [a + w * .5, r1]].forEach(([t, r]) => pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]))
  }
  return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z'
}

/* a round porthole: bezel, bolts, dark glass */
const Bolts = ({ cx, cy, r, n = 12 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); return <g key={i}><circle cx={x} cy={y} r="2.1" className="pf" strokeWidth=".6" /><path className="k hair" d={`M${x - 1.2} ${y - 1.2} L${x + 1.2} ${y + 1.2}`} /></g> })}</g>
)

/* ---------------------------------------------------------------- hero figure */
const HEAD = 'M168 190 Q160 58 262 50 Q366 56 358 190 Q356 262 306 292 L218 292 Q172 262 168 190 Z'
const J = 'M0 620 L20 480 Q46 376 150 338 L205 322 L260 372 L315 322 L370 338 Q474 376 500 480 L520 620 Z'
const LAPEL = 'M205 322 L166 344 L178 394 L136 426 L190 450 L250 566 L240 440 L226 350 Z'
const L0 = [[176, 125], [176, 150], [176, 175]]
const L1 = [[205, 103], [205, 127], [205, 151], [205, 175], [205, 199]]
const L2 = [[234, 125], [234, 150], [234, 175]]
const EDGES = [...L0.flatMap((a) => L1.map((b) => [a, b])), ...L1.flatMap((a) => L2.map((b) => [a, b]))]
const HOT = [3, 7, 11, 16, 20, 24, 27]

export function Bust() {
  return (
    <>
    <svg className="bust" viewBox="0 0 520 620" role="img" aria-label="Illustration: a figure in a suit whose head is a robot with a neural network for a brain">
      <defs>
        <clipPath id="headClip"><path d={HEAD} /></clipPath>
        <clipPath id="domeClip"><circle cx="214" cy="168" r="50" /></clipPath>
        <clipPath id="jClip"><path d={J} /></clipPath>
      </defs>


      <g>
        {/* ---- jacket */}
        <path d={J} className="pf" strokeWidth="1.3" />
        <Sh d={J} t="hF" m="mR" o=".65" />
        <Sh d={J} t="hF2" m="mB" o=".35" />
        <Sh d={J} t="hD" m="mC" o=".4" />
        <g clipPath="url(#jClip)" opacity=".7">
          <g transform="translate(14 430)"><Circuit seed={7} w={130} h={170} n={9} /></g>
          <g transform="translate(386 440)"><Circuit seed={11} w={120} h={170} n={9} /></g>
        </g>
        <Folds x={64} y={448} n={6} len={46} dx={5} bend={9} rot={-14} />
        <Folds x={418} y={448} n={6} len={46} dx={-5} bend={-9} rot={14} />
        <Folds x={92} y={540} n={5} len={60} dx={5} bend={6} rot={-6} />
        <Folds x={420} y={540} n={5} len={60} dx={-5} bend={-6} rot={6} />
        <path className="k hair" d="M20 480 Q40 520 36 560 M500 480 Q480 520 484 560 M150 338 Q120 380 120 420 M370 338 Q400 380 400 420" />

        {/* ---- neck, ribbed with cables */}
        <path d="M222 284 H298 L306 336 H214 Z" className="pf" />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M226 ${290 + i * 9} H294 V${296 + i * 9} H226 Z`} className="pf k hair" />)}
        <Sh d="M222 284 H298 L306 336 H214 Z" t="hD" m="mR" o=".7" />
        <path className="kf" d="M238 288 C226 312 234 330 246 346" fill="none" strokeWidth="3.2" />
        <path className="kf" d="M282 288 C294 312 286 330 274 346" fill="none" strokeWidth="3.2" />

        {/* ---- shirt, collar, lapels, tie */}
        <path d="M214 326 L260 470 L306 326 L284 300 L260 340 L236 300 Z" className="pf" />
        <Sh d="M214 326 L260 470 L306 326 L284 300 L260 340 L236 300 Z" t="hH" m="mR" o=".6" />
        <path d="M236 300 L212 330 L240 356 L260 340 Z" className="pf" /><path d="M284 300 L308 330 L280 356 L260 340 Z" className="pf" />
        <Sh d="M284 300 L308 330 L280 356 L260 340 Z" t="hF" m="mR" o=".7" />
        <path className="k hair" d="M222 322 L238 340 M298 322 L282 340" />
        <path className="kf" d="M248 346 L272 346 L277 366 L243 366 Z" />
        <path className="kf" d="M243 366 L277 366 L292 540 L260 568 L228 540 Z" />
        <g className="kp th" opacity=".85"><path d="M243 380 L277 392 M241 400 L279 412 M240 422 L281 434 M238 446 L283 458 M237 470 L284 482 M236 494 L286 506" /></g>
        <path className="kp th" opacity=".6" d="M260 368 L260 560" />
        {/* lapels (mirrored) */}
        <g>
          <path d={LAPEL} className="pf" strokeWidth="1.3" /><Sh d={LAPEL} t="hD" m="mT" o=".55" /><Sh d={LAPEL} t="hF2" m="mL" o=".5" />
          <path className="k hair" d="M200 336 L190 376 M184 358 L196 416 M172 398 L214 424" />
        </g>
        <g transform="translate(520 0) scale(-1 1)">
          <path d={LAPEL} className="pf" strokeWidth="1.3" /><Sh d={LAPEL} t="hD" m="mT" o=".8" /><Sh d={LAPEL} t="hF2" m="mL" o=".6" />
          <path className="k hair" d="M200 336 L190 376 M184 358 L196 416 M172 398 L214 424" />
        </g>
        {/* lapel pin: gold circle with rings */}
        <circle cx="150" cy="420" r="8" className="gf" strokeWidth=".8" /><circle cx="150" cy="420" r="4.6" className="k hair" /><circle cx="150" cy="420" r="1.4" className="kf" />
        {/* pocket square */}
        <path d="M368 446 L424 434 L414 478 L372 488 Z" className="pf" /><path d="M368 446 L396 474 L414 478 M424 434 L396 462 L372 488" className="k hair" />
        <Sh d="M368 446 L424 434 L414 478 L372 488 Z" t="hF" m="mR" o=".55" />
        {/* buttons */}
        {[[236, 506], [250, 540]].map(([x, y]) => <g key={y}><circle cx={x} cy={y} r="6" className="pf" /><circle cx={x - 1.6} cy={y - 1.6} r=".9" className="kf" /><circle cx={x + 1.6} cy={y - 1.6} r=".9" className="kf" /><circle cx={x - 1.6} cy={y + 1.6} r=".9" className="kf" /><circle cx={x + 1.6} cy={y + 1.6} r=".9" className="kf" /></g>)}

        <g className="px head" style={{ '--d': 9 }}>
        <path d={HEAD} className="pf" strokeWidth="1.6" />
        <Sh d={HEAD} t="hF" m="mR" o=".75" />
        <Sh d={HEAD} t="hD" m="mC" o=".45" />
        <path d="M168 190 Q200 242 232 264 M358 190 Q340 242 318 264" className="k hair" />
        <path d="M200 284 Q262 304 324 284" className="k hair" />
        {/* brow plate with rivets */}
        <path d="M171 116 Q262 90 355 114 L356 134 Q262 110 170 138 Z" className="pf" /><Sh d="M171 116 Q262 90 355 114 L356 134 Q262 110 170 138 Z" t="hH" m="mB" o=".7" />
        {[190, 226, 262, 298, 334].map((x, i) => <g key={x}><circle cx={x} cy={[121, 113, 110, 113, 121][i]} r="2.4" className="pf" strokeWidth=".7" /><path className="k hair" d={`M${x - 1.4} ${[121, 113, 110, 113, 121][i] - 1.4} L${x + 1.4} ${[121, 113, 110, 113, 121][i] + 1.4}`} /></g>)}
        {/* ear cylinders */}
        <ellipse cx="166" cy="192" rx="9" ry="27" className="pf" /><ellipse cx="166" cy="192" rx="4" ry="17" className="k hair" /><circle cx="166" cy="192" r="3" className="gf" strokeWidth=".6" />
        <ellipse cx="360" cy="192" rx="9" ry="27" className="pf" /><Sh d="M351 165 Q369 165 369 192 Q369 219 351 219 Z" t="hD" m="mR" /><ellipse cx="360" cy="192" rx="4" ry="17" className="k hair" />
        {/* the cut-away dome: a porthole into the brain */}
        <circle cx="214" cy="168" r="60" className="pf" strokeWidth="1.3" /><circle cx="214" cy="168" r="55" className="k hair" />
        <Bolts cx={214} cy={168} r={57.5} n={14} />
        <circle cx="214" cy="168" r="50" className="kf" />
        <g clipPath="url(#domeClip)">
          <circle cx="214" cy="168" r="50" fill="url(#hL)" opacity=".28" mask="url(#mC)" />
          <g transform="translate(9 17)" stroke="#e8e3d6" strokeWidth=".55" opacity=".6">{EDGES.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}</g>
        </g>
        <path d="M168 168 A46 46 0 0 1 200 126" className="k hair" opacity="0" />
        {/* eye lens */}
        <circle cx="318" cy="168" r="32" className="pf" strokeWidth="1.3" /><circle cx="318" cy="168" r="28" className="k hair" />
        {ticks(318, 168, 28, 32, 40)}
        <circle cx="318" cy="168" r="24" className="kf" />
        <circle cx="318" cy="168" r="18" fill="none" stroke="#e8e3d6" strokeWidth=".7" /><circle cx="318" cy="168" r="12" fill="none" stroke="#e8e3d6" strokeWidth=".6" strokeDasharray="1.5 2.5" />
        <g className="px" style={{ '--d': 4 }}><circle cx="318" cy="168" r="8" className="gf" strokeWidth=".7" /><circle cx="318" cy="168" r="3.4" className="kf" /></g>
        <path d="M302 156 Q310 148 322 150" fill="none" stroke="#f4f0e5" strokeWidth="2.2" strokeLinecap="round" />
        <g className="kf"><rect x="352" y="146" width="130" height="2.4" /><rect x="352" y="153" width="84" height="1.8" /><rect x="352" y="160" width="160" height="3" /><rect x="352" y="168" width="64" height="1.8" /><rect x="352" y="175" width="112" height="2.4" /><rect x="352" y="183" width="40" height="1.6" /></g>
        {/* jaw vents */}
        <g className="k hair">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${240 + i * 2} ${252 + i * 7} H${288 - i * 2}`} />)}</g>
        <path d="M232 244 Q262 262 292 244" className="k hair" />
        {/* specular */}
        <path d="M206 66 Q244 52 286 58" fill="none" stroke="#fbf8ee" strokeWidth="2.4" strokeLinecap="round" />
        {/* callout leader lines */}
        <g className="k hair"><path d="M158 120 L116 86 H40" /><path d="M370 222 L420 262 H500" /></g>
        <circle cx="158" cy="120" r="2.4" className="gf" strokeWidth=".6" /><circle cx="370" cy="222" r="2.4" className="gf" strokeWidth=".6" />
        </g>
      </g>
      <text x="40" y="80" className="mono">NEURAL CORE</text><text x="40" y="94" className="mono sm">4 · 7 · 8 · 7 · 4</text>
      <text x="500" y="256" textAnchor="end" className="mono">VISION + TOOLS</text><text x="500" y="270" textAnchor="end" className="mono sm">REAL-TIME</text>

    </svg>
    {/* the animated bits live in their own layer so the engraving is not repainted every frame */}
    <svg className="bust bustfx" viewBox="0 0 520 620" aria-hidden="true" overflow="visible">
      {/* wires leaving the head, with pulses */}
      <g className="k th flow">
        <path d="M168 150 C100 140 60 96 -50 100" /><path d="M170 176 C110 200 40 176 -70 216" />
        <path d="M206 64 C196 26 130 6 70 -26" /><path d="M356 118 C424 98 474 64 570 70" />
      </g>
      {/* the brain, firing */}
      <g clipPath="url(#domeClip)">
        <g transform="translate(9 17)">
          <g className="gs flow" fill="none" strokeWidth="1.4">{HOT.map((n) => <line key={n} x1={EDGES[n][0][0]} y1={EDGES[n][0][1]} x2={EDGES[n][1][0]} y2={EDGES[n][1][1]} />)}</g>
          {[...L0, ...L1, ...L2].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.8" className={i % 4 === 0 ? 'gf' : 'pf'} strokeWidth=".6" />)}
        </g>
      </g>
    </svg>
    </>
  )
}

/* ---------------------------------------------------------------- small engraved scraps (hero collage) */
export const Screen = ({ kind = 'bars', title = 'DATA' }) => (
  <svg viewBox="0 0 130 96" aria-hidden="true">
    <g>
      <rect x="1.5" y="1.5" width="127" height="93" rx="3" className="pf" />
      <rect x="1.5" y="1.5" width="127" height="15" rx="3" className="kf" />
      <circle cx="10" cy="9" r="2" fill="#e8e3d6" /><circle cx="17" cy="9" r="2" fill="#e8e3d6" /><circle cx="24" cy="9" r="2" className="gf" strokeWidth=".4" />
      <text x="122" y="12" textAnchor="end" className="mono pfill">{title}</text>
      {kind === 'bars' && <g>
        <g className="k hair" opacity=".5">{[0, 1, 2, 3].map((i) => <path key={i} d={`M10 ${34 + i * 14} H120`} />)}</g>
        {[14, 24, 20, 38, 30, 52].map((h, i) => { const x = 14 + i * 17, y = 84 - h; return <g key={i}>
          <path d={`M${x} 84 V${y} H${x + 11} V84 Z`} className="pf" strokeWidth=".9" /><Sh d={`M${x} 84 V${y} H${x + 11} V84 Z`} t={i === 5 ? 'dotsG' : 'hF'} m="mR" />
          <path d={`M${x + 11} 84 V${y} L${x + 15} ${y - 3} V81 Z`} className="kf" strokeWidth=".4" />
          <path d={`M${x} ${y} L${x + 4} ${y - 3} H${x + 15} L${x + 11} ${y} Z`} className={i === 5 ? 'gf' : 'pf'} strokeWidth=".7" /></g> })}
      </g>}
      {kind === 'lines' && <g>
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><text x="8" y={30 + i * 11} className="mono sm">{i + 1}</text><path className="k hair" d={`M18 ${28 + i * 11} H${[70, 108, 54, 96, 82, 40][i]}`} /><rect x="18" y={29.5 + i * 11} width={[22, 34, 14, 28, 20, 12][i]} height="2.6" className={i === 3 ? 'gf' : 'kf'} strokeWidth=".3" /></g>)}
      </g>}
      {kind === 'warn' && <g>
        <path d="M65 24 L98 84 H32 Z" className="pf" strokeWidth="1.3" /><Sh d="M65 24 L98 84 H32 Z" t="hF" m="mR" /><path d="M65 38 V62" className="k" strokeWidth="3.2" /><circle cx="65" cy="72" r="2.8" className="kf" />
      </g>}
    </g>
  </svg>
)
export const Dial = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <g>
      <circle cx="40" cy="40" r="37" className="pf" /><circle cx="40" cy="40" r="32" className="k hair" />
      {ticks(40, 40, 32, 36, 60)}
      {ticks(40, 40, 26, 32, 12, 'k')}
      <path d="M40 40 L40 12 A28 28 0 0 1 64 54 Z" fill="url(#hF)" opacity=".7" />
      <circle cx="40" cy="40" r="20" className="k hair" strokeDasharray="1.5 2.5" />
    </g>
    <g className="needle"><path d="M40 40 L40 14" className="k" strokeWidth="1.6" /></g><circle cx="40" cy="40" r="4.2" className="gf" /><circle cx="40" cy="40" r="1.3" className="kf" />
  </svg>
)
export const Chip = () => (
  <svg viewBox="0 0 90 90" aria-hidden="true">
    <g>
      {Array.from({ length: 7 }, (_, i) => <g key={i} className="k hair"><line x1={14 + i * 10} y1="2" x2={14 + i * 10} y2="18" /><line x1={14 + i * 10} y1="72" x2={14 + i * 10} y2="88" /><line x1="2" y1={14 + i * 10} x2="18" y2={14 + i * 10} /><line x1="72" y1={14 + i * 10} x2="88" y2={14 + i * 10} /></g>)}
      <rect x="16" y="16" width="58" height="58" rx="3" className="kf" />
      <rect x="22" y="22" width="46" height="46" fill="url(#hL)" stroke="#e8e3d6" strokeWidth=".6" />
      <circle cx="45" cy="45" r="13" fill="none" stroke="#e8e3d6" strokeWidth=".6" /><circle cx="45" cy="45" r="6.5" className="gf" strokeWidth=".6" />
      <circle cx="26" cy="26" r="1.8" fill="#e8e3d6" />
    </g>
  </svg>
)
export const Plug = () => (
  <svg viewBox="0 0 110 70" aria-hidden="true">
    <g>
      <rect x="1.5" y="1.5" width="107" height="67" rx="4" className="pf" />
      <Sh d="M1.5 1.5 H108.5 V68.5 H1.5 Z" t="dotsP" m="mO" o=".35" />
      <Circuit seed={3} w={96} h={56} n={11} />
      <g transform="translate(6 6)" />
    </g>
  </svg>
)
export const Tag = ({ children }) => <span className="figtag">{children}</span>

/* ---------------------------------------------------------------- scene plates */
const Cube = ({ x, y, s = 14, gold }) => (
  <g>
    <path d={`M${x} ${y} L${x + s} ${y - s * .5} L${x + s * 2} ${y} L${x + s} ${y + s * .5} Z`} className={gold ? 'gf' : 'pf'} strokeWidth=".7" />
    <path d={`M${x} ${y} L${x + s} ${y + s * .5} V${y + s * 1.5} L${x} ${y + s} Z`} className="pf" strokeWidth=".7" /><Sh d={`M${x} ${y} L${x + s} ${y + s * .5} V${y + s * 1.5} L${x} ${y + s} Z`} t="hF" m="mR" />
    <path d={`M${x + s * 2} ${y} L${x + s} ${y + s * .5} V${y + s * 1.5} L${x + s * 2} ${y + s} Z`} className="kf" strokeWidth=".5" />
  </g>
)

function WinBody({ kind, w, h, hero }) {
  const top = 26
  if (kind === 'land') return (
    <g>
      <g className="k hair"><path d={`M12 ${top + 6} H40 M52 ${top + 6} H76 M${w - 52} ${top + 6} H${w - 14}`} /></g>
      <path d={`M12 ${top + 20} H${w * .5} M12 ${top + 30} H${w * .42}`} className="k" strokeWidth="3.4" /><path d={`M12 ${top + 44} H${w * .46} M12 ${top + 51} H${w * .38}`} className="k hair" />
      <rect x="12" y={top + 62} width="38" height="11" rx="2" className="kf" />
      <g transform={`translate(${w * .56} ${top + 10})`}>
        <rect width={w * .38} height="64" className="pf" strokeWidth=".8" />
        <circle cx={w * .26} cy="20" r="9" className="gf" strokeWidth=".7" />
        <path d={`M0 64 L${w * .1} 38 L${w * .17} 50 L${w * .24} 30 L${w * .38} 64 Z`} className="pf" strokeWidth=".8" /><Sh d={`M0 64 L${w * .1} 38 L${w * .17} 50 L${w * .24} 30 L${w * .38} 64 Z`} t="hF" m="mR" />
      </g>
    </g>
  )
  if (kind === 'dash') return (
    <g>
      <g className="k hair" opacity=".5">{[0, 1, 2, 3].map((i) => <path key={i} d={`M14 ${top + 16 + i * 17} H${w - 14}`} />)}</g>
      {[22, 34, 28, 48, 40, 62].map((v, i) => <g key={i}><path d={`M${16 + i * ((w - 40) / 6)} ${top + 70} v${-v} h${(w - 40) / 6 - 8} v${v} Z`} className="pf" strokeWidth=".8" /><Sh d={`M${16 + i * ((w - 40) / 6)} ${top + 70} v${-v} h${(w - 40) / 6 - 8} v${v} Z`} t={i === 5 ? 'dotsG' : 'hF'} m="mR" /></g>)}
      <path className="gs" strokeWidth="1.6" fill="none" d={`M16 ${top + 52} L${w * .3} ${top + 42} L${w * .5} ${top + 46} L${w * .7} ${top + 28} L${w - 20} ${top + 16}`} />
    </g>
  )
  if (kind === 'shop') return (
    <g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${12 + i * ((w - 20) / 3)} ${top + 6})`}><rect width={(w - 20) / 3 - 8} height="46" className="pf" strokeWidth=".8" /><Cube x={(w - 20) / 6 - 18} y={20} s={9} gold={i === 1} /><path d={`M4 40 H${(w - 20) / 3 - 16}`} className="k hair" /></g>)}
      <rect x="12" y={top + 60} width="40" height="10" rx="2" className="kf" /><path d={`M60 ${top + 65} H${w - 14}`} className="k hair" />
    </g>
  )
  if (kind === 'chat') return (
    <g>
      <rect x="12" y={top + 6} width={w * .55} height="18" rx="9" className="pf" strokeWidth=".8" /><path className="k hair" d={`M22 ${top + 15} H${w * .5}`} />
      <rect x={w * .34} y={top + 30} width={w * .56} height="22" rx="9" className="kf" /><path className="kp th" d={`M${w * .34 + 10} ${top + 38} H${w * .8} M${w * .34 + 10} ${top + 45} H${w * .6}`} />
      <rect x="12" y={top + 58} width={w - 24} height="12" rx="6" className="pf" strokeWidth=".8" /><circle cx={w - 22} cy={top + 64} r="4" className="gf" strokeWidth=".6" />
    </g>
  )
  /* hero: property site with an engraved skyline */
  return (
    <g>
      <g className="k hair"><path d="M12 32 H36 M48 32 H70 M82 32 H104" /></g>
      <g transform="translate(12 42)">
        <rect width={w - 24} height="62" className="pf" strokeWidth=".9" />
        <circle cx={w - 62} cy="20" r="14" className="gf" strokeWidth=".8" /><circle cx={w - 62} cy="20" r="18" className="k hair" />
        {[[8, 30, 18], [28, 18, 22], [52, 36, 16], [72, 22, 24], [100, 30, 20], [124, 14, 26], [152, 34, 18]].map(([x, y, bw], i) => <g key={i}><path d={`M${x} 62 V${y} h${bw} V62 Z`} className="pf" strokeWidth=".8" /><Sh d={`M${x} 62 V${y} h${bw} V62 Z`} t={i % 2 ? 'hF2' : 'hF'} m="mR" /><g className="k hair">{[0, 1, 2].map((r) => <path key={r} d={`M${x + 3} ${y + 5 + r * 8} h${bw - 6}`} />)}</g></g>)}
        <text x="10" y="14" className="big sm2">Home</text>
      </g>
      <g className="k"><path d="M12 116 H92" strokeWidth="3" /><path className="hair" d={`M12 126 H${w * .7}`} /></g>
      <rect x={w - 70} y="114" width="56" height="16" rx="3" className="kf" />
      <g>{[0, 1, 2].map((c) => <rect key={c} x={12 + c * ((w - 24) / 3)} y={h - 34} width={(w - 24) / 3 - 8} height="24" className={c === 1 ? 'gf' : 'pf'} strokeWidth=".8" />)}</g>
    </g>
  )
}
const WIN = [
  { x: 14, y: 40, w: 190, h: 140, r: -5, kind: 'land' },
  { x: 250, y: 14, w: 190, h: 140, r: 4, kind: 'dash' },
  { x: 56, y: 206, w: 180, h: 130, r: 3, kind: 'shop' },
  { x: 270, y: 196, w: 180, h: 140, r: -3, kind: 'chat' },
  { x: 116, y: 76, w: 236, h: 188, r: 0, kind: 'hero' },
]
/* scroll-story helper: the element gets --a/--b (the slice of the scene's progress it plays in) */
const st = (a, b, extra = {}) => ({ '--a': a, '--b': b, ...extra })

export function Windows() {
  const FLY = [[-170, 10, -12], [20, -150, 9], [-110, 130, -9], [170, 70, 11], [0, 170, 0]]
  const DEP = [6, 11, -5, -9, 18]
  return (
    <svg viewBox="0 0 470 360" role="img" aria-label="Illustration: a stack of website windows">
      <g className="k th flow sd sd-fade" style={st(.55, .7)}><path d="M210 110 C240 90 250 90 250 70" /><path d="M240 250 C250 230 260 220 270 230" /><path d="M130 180 C110 170 110 160 120 150" /></g>
      <g>
        {WIN.map((w, i) => (
          <g key={i} transform={`translate(${w.x} ${w.y}) rotate(${w.r} ${w.w / 2} ${w.h / 2})`} className="sd sd-fly" style={st(.03 + i * .11, .26 + i * .11, { '--dx': FLY[i][0] + 'px', '--dy': FLY[i][1] + 'px', '--dr': FLY[i][2] + 'deg' })}>
            <g className="px" style={{ '--d': DEP[i] }}>
              <path d={`M5 5 H${w.w + 5} V${w.h + 5} H5 Z`} fill="url(#hD)" opacity=".8" />
              <rect width={w.w} height={w.h} rx="5" className="pf" strokeWidth="1.5" />
              <rect width={w.w} height="19" rx="5" className="kf" />
              <circle cx="11" cy="9.5" r="2.6" fill="#e8e3d6" /><circle cx="21" cy="9.5" r="2.6" fill="#e8e3d6" /><circle cx="31" cy="9.5" r="2.6" className={w.kind === 'hero' ? 'gf' : ''} fill={w.kind === 'hero' ? undefined : '#e8e3d6'} strokeWidth=".4" />
              <rect x="46" y="4.5" width={w.w - 62} height="10" rx="5" fill="#2c2a22" /><path d={`M54 9.5 H${Math.min(110, w.w - 70)}`} stroke="#e8e3d6" strokeWidth=".7" />
              <WinBody kind={w.kind} w={w.w} h={w.h} hero={w.kind === 'hero'} />
              <g className="sd sd-pop" style={st(.3 + i * .11, .42 + i * .11)}><rect x={w.w - 38} y="-9" width="40" height="14" rx="7" className="gf" strokeWidth=".8" /><text x={w.w - 18} y="1" textAnchor="middle" className="mono" style={{ fontSize: 7 }}>LIVE</text></g>
            </g>
          </g>
        ))}
      </g>
      <text x="450" y="352" textAnchor="end" className="mono">26 BUILT / 19 LIVE</text>
    </svg>
  )
}

export function Commits() {
  const main = 'M20 190 H520', f1 = 'M110 190 C130 190 130 90 150 90 H330 C350 90 350 190 370 190', f2 = 'M190 190 C210 190 210 290 230 290 H410 C430 290 430 190 450 190'
  const tube = (d, a, b) => (
    <g fill="none" strokeLinecap="round" className="sd sd-draw2" style={st(a, b)}>
      <path d={d} stroke={INK} strokeWidth="9" pathLength="1" /><path d={d} stroke="#f4f0e5" strokeWidth="6" pathLength="1" />
    </g>
  )
  const nodes = [...Array.from({ length: 11 }, (_, i) => [40 + i * 40, 190, .02 + i * .03]), ...[0, 1, 2, 3, 4].map((i) => [158 + i * 42, 90, .3 + i * .045]), ...[0, 1, 2, 3, 4].map((i) => [238 + i * 42, 290, .5 + i * .045])]
  return (
    <svg viewBox="0 0 540 380" role="img" aria-label="Illustration: a git graph with branches that split and merge">
      <g>{tube(main, .0, .4)}{tube(f1, .28, .6)}{tube(f2, .48, .8)}</g>
      <g fill="none" strokeLinecap="round" className="sd sd-fade" style={st(.55, .8)}><path d={main} className="gs flow" strokeWidth="2" /><path d={f1} className="gs flow" strokeWidth="2" /><path d={f2} className="gs flow" strokeWidth="2" /></g>
      <g>
        {nodes.map(([x, y, a], i) => <g key={i} className="sd sd-pop" style={st(a, a + .1)}><circle cx={x} cy={y} r="8.5" className="pf" strokeWidth="1.4" /><circle cx={x} cy={y} r="3" className={i % 4 === 0 ? 'gf' : 'kf'} strokeWidth=".6" /></g>)}
        <g transform="translate(480 190)"><g className="sd sd-pop" style={st(.78, .95)}>
          <g className="px" style={{ '--d': 8 }}><circle r="22" className="gf" strokeWidth="1.2" /><circle r="26" className="k hair" />{ticks(0, 0, 26, 31, 36)}<circle r="13" fill="none" stroke={INK} strokeWidth=".7" strokeDasharray="1.5 2.5" /><circle r="5" className="kf" /></g>
        </g></g>
        <g transform="translate(30 316)"><g className="sd sd-fly" style={st(.55, .85, { '--dy': '70px' })}><g className="px" style={{ '--d': 12 }}>
          <rect width="214" height="54" rx="4" className="kf" />
          {['a3f9c21  add lead webhook', '7be40d8  fix: retry on 429', '19c7aa5  ship dashboard'].map((t, i) => <text key={i} x="10" y={16 + i * 13} className="mono tiny lt sd sd-fade" style={st(.6 + i * .08, .7 + i * .08)}>{t}</text>)}
          <circle cx="200" cy="10" r="2.5" className="gf" strokeWidth=".4" />
        </g></g></g>
      </g>
      <g className="sd sd-fade" style={st(.5, .7)}>
        <text x="480" y="236" textAnchor="middle" className="mono">HEAD</text>
        <text x="244" y="58" textAnchor="middle" className="mono">FEATURE BRANCH</text>
        <text x="324" y="332" textAnchor="middle" className="mono">FIX BRANCH</text>
      </g>
    </svg>
  )
}

export function Growth() {
  const H = [14, 18, 25, 36, 55, 86, 135, 212]
  const bx = (i) => 54 + i * 52
  return (
    <svg viewBox="0 0 540 390" role="img" aria-label="Illustration: bars that climb, under a magnifying glass">
      <g>
        <g className="k hair" opacity=".4">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M40 ${36 + i * 32} H500`} />)}</g>
        <path className="k" strokeWidth="1.8" d="M40 24 V330 H508" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} className="k hair" d={`M36 ${36 + i * 32} h4`} />)}
        {H.map((h, i) => {
          const x = bx(i), y = 324 - h, g = i === 7
          return (
            <g key={i} className="sd sd-grow" style={st(.04 + i * .075, .26 + i * .075)}>
              <path d={`M${x} 324 V${y} H${x + 34} V324 Z`} className="pf" strokeWidth="1.2" /><Sh d={`M${x} 324 V${y} H${x + 34} V324 Z`} t={g ? 'dotsG' : 'hF'} m="mR" /><Sh d={`M${x} 324 V${y} H${x + 34} V324 Z`} t="hF2" m="mB" o=".35" />
              <path d={`M${x + 34} 324 V${y} L${x + 44} ${y - 7} V317 Z`} className="kf" strokeWidth=".6" />
              <path d={`M${x} ${y} L${x + 10} ${y - 7} H${x + 44} L${x + 34} ${y} Z`} className={g ? 'gf' : 'pf'} strokeWidth="1" />
            </g>
          )
        })}
      </g>
      <path className="gs flow sd sd-fade" style={st(.35, .75)} fill="none" strokeWidth="2" d={'M' + H.map((h, i) => `${bx(i) + 22} ${312 - h}`).join(' L')} />
      {H.map((h, i) => <circle key={i} cx={bx(i) + 22} cy={312 - h} r="3.2" className={'sd sd-pop ' + (i === 7 ? 'kf' : 'pf')} style={st(.2 + i * .075, .32 + i * .075)} strokeWidth=".8" />)}
      <g className="sd sd-fly" style={st(.5, .92, { '--dx': '190px', '--dy': '-70px', '--dr': '24deg' })}>
        <g className="px" style={{ '--d': 15 }}>
          <path d="M452 152 L506 216" stroke={INK} strokeWidth="19" strokeLinecap="round" />
          <path d="M452 152 L506 216" stroke="#f4f0e5" strokeWidth="16" strokeLinecap="round" />
          <path d="M452 152 L506 216" stroke="url(#hV)" strokeWidth="16" strokeLinecap="round" opacity=".7" />
          <path d="M470 168 l-10 12" className="k" strokeWidth="2" /><path d="M492 196 l-10 12" className="k" strokeWidth="2" />
          <circle cx="404" cy="104" r="70" className="kf" /><circle cx="404" cy="104" r="64" className="pf" strokeWidth="1" /><circle cx="404" cy="104" r="64" fill="#f9f6ec" fillOpacity=".78" stroke="none" />
          <circle cx="404" cy="104" r="58" fill="none" stroke="#c79a4a" strokeWidth="2.4" />
          <g className="k hair" opacity=".5"><path d="M358 78 L384 52 M350 96 L400 46 M350 112 L416 46" /></g>
          <path d="M356 88 Q364 62 388 52" fill="none" stroke={INK} strokeWidth="1" opacity=".6" />
          <text x="404" y="102" textAnchor="middle" className="big" data-count="1767" data-pre="+" data-suf="%">+1,767%</text>
          <text x="404" y="122" textAnchor="middle" className="mono">IMPRESSIONS · 28 DAYS</text>
        </g>
      </g>
    </svg>
  )
}

/* a compact version of the robot head, used in the agent diagram */
const MiniHead = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-36 8 Q-38 -36 0 -40 Q38 -36 36 6 Q34 36 12 42 L-12 42 Q-34 34 -36 8 Z" className="pf" strokeWidth="1.6" />
    <Sh d="M-36 8 Q-38 -36 0 -40 Q38 -36 36 6 Q34 36 12 42 L-12 42 Q-34 34 -36 8 Z" t="hF" m="mR" o=".8" />
    <path d="M-35 -14 Q0 -28 35 -14 L35 -4 Q0 -18 -35 -4 Z" className="pf" strokeWidth=".8" />
    <circle cx="-15" cy="6" r="14" className="kf" /><circle cx="-15" cy="6" r="14" fill="url(#hL)" opacity=".4" />
    <path d="M-25 0 L-5 12 M-25 12 L-5 0 M-15 -6 V18" stroke="#c79a4a" strokeWidth=".8" />
    <circle cx="17" cy="8" r="12" className="pf" strokeWidth="1" /><circle cx="17" cy="8" r="9" className="kf" /><circle cx="17" cy="8" r="4" className="gf" strokeWidth=".6" />
    <path className="k hair" d="M-10 30 H10 M-8 34 H8" />
  </g>
)
export function Tools() {
  const spots = [[8, 12, 'DATABASE', 3, -7], [366, 12, 'WEB', 7, 6], [8, 312, 'CODE', -5, -9], [366, 312, 'AUTOMATION', -8, 8]]
  const lit = [.3, .4, .5, .6]
  return (
    <svg viewBox="0 0 520 420" role="img" aria-label="A lead comes in, the agent works it with its tools, and a qualified result comes out">
      <g className="k th flow">
        {['M222 168 C170 130 150 110 112 96', 'M298 168 C350 130 370 110 408 96', 'M222 252 C170 290 150 310 112 324', 'M298 252 C350 290 370 310 408 324'].map((d, i) => <path key={i} d={d} className="sd sd-fade" style={st(lit[i] - .08, lit[i] + .04)} />)}
      </g>
      <g>
        <g className="px" style={{ '--d': -5 }}>
          <circle cx="260" cy="210" r="80" className="pf" strokeWidth="1.5" /><Sh d="M180 210 a80 80 0 1 0 160 0 a80 80 0 1 0 -160 0" t="hF" m="mC" o=".6" />
          <circle cx="260" cy="210" r="70" className="k hair" strokeDasharray="2 4" />{ticks(260, 210, 80, 86, 48)}
        </g>
        <g className="px" style={{ '--d': 9 }}><g transform="translate(260 212)"><g className="sd sd-nod" style={st(.18, .34)}><MiniHead s={1.35} /></g></g></g>
        {spots.map(([x, y, l, dx, dy], i) => (
          <g key={l} transform={`translate(${x} ${y})`}>
            <g className="px" style={{ '--d': dx }}>
              <path d="M4 4 H150 V100 H4 Z" fill="url(#hD)" opacity=".6" />
              <rect width="146" height="96" rx="6" className="pf" strokeWidth="1.5" />
              <g transform="translate(73 40)">
                {i === 0 && <g>
                  {[22, 6, -10].map((y2, k) => <g key={k}><path d={`M-28 ${y2} V${y2 + 12} Q0 ${y2 + 24} 28 ${y2 + 12} V${y2}`} className="pf" strokeWidth="1" /><Sh d={`M-28 ${y2} V${y2 + 12} Q0 ${y2 + 24} 28 ${y2 + 12} V${y2} Z`} t="hF" m="mR" /><ellipse cx="0" cy={y2} rx="28" ry="9" className="pf" strokeWidth="1" /></g>)}
                  <circle cx="16" cy="12" r="2" className="gf" strokeWidth=".4" /><circle cx="16" cy="28" r="2" className="gf" strokeWidth=".4" />
                </g>}
                {i === 1 && <g>
                  <circle r="28" className="pf" strokeWidth="1.2" /><Sh d="M-28 0 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0" t="hF" m="mR" />
                  <ellipse rx="12" ry="28" className="k hair" /><ellipse rx="22" ry="28" className="k hair" /><path className="k hair" d="M-28 0 H28 M-24 -14 H24 M-24 14 H24" />
                  <path d="M-14 -10 q6 -8 14 -4 q4 8 -2 12 q-8 4 -12 -8 Z M8 6 q8 -4 12 4 q-4 8 -10 4 Z" className="gf" strokeWidth=".5" />
                </g>}
                {i === 2 && <g>
                  <rect x="-34" y="-24" width="68" height="50" rx="3" className="kf" />
                  {['const run = async () =>', '  agent.plan(task)', '  await tools.call()', '  return report'].map((t, k) => <text key={k} x="-29" y={-12 + k * 11} className="mono tiny lt">{t}</text>)}
                  <circle cx="26" cy="-18" r="2" className="gf" strokeWidth=".4" />
                </g>}
                {i === 3 && <g>
                  <path d={gearPath(-8, 0, 23, 29, 11)} className="pf" strokeWidth="1.2" /><Sh d={gearPath(-8, 0, 23, 29, 11)} t="hF" m="mR" /><circle cx="-8" cy="0" r="9" className="gf" strokeWidth=".8" /><circle cx="-8" cy="0" r="3" className="kf" />
                  <path d={gearPath(25, -17, 11, 15, 8)} className="pf" strokeWidth="1" /><circle cx="25" cy="-17" r="4" className="kf" />
                </g>}
              </g>
              <text x="73" y="88" textAnchor="middle" className="mono">{l}</text>
              {/* lights up gold when the agent calls it */}
              <rect width="146" height="96" rx="6" fill="#c79a4a" className="sd sd-lit" style={st(lit[i], lit[i] + .1)} />
              <g className="sd sd-pop" style={st(lit[i] + .02, lit[i] + .12)}><circle cx="132" cy="14" r="8" className="gf" strokeWidth=".8" /><path d="M128 14 l3 3 l6 -6" className="k" strokeWidth="1.6" /></g>
            </g>
          </g>
        ))}
        {/* the lead drops in from above, and is absorbed by the agent */}
        <g transform="translate(180 6)"><g className="sd sd-out" style={st(.2, .34, { '--dy': '96px', '--s': .3 })}><g className="sd sd-fly" style={st(0, .16, { '--dy': '-90px' })}><g className="px" style={{ '--d': 14 }}>
          <rect x="3" y="3" width="160" height="62" fill="url(#hD)" opacity=".7" /><rect width="160" height="62" rx="5" className="pf" strokeWidth="1.4" /><rect width="160" height="14" rx="5" className="kf" />
          <text x="10" y="10" className="mono tiny lt">NEW LEAD · WHATSAPP</text><circle cx="148" cy="7" r="2.6" className="gf" strokeWidth=".4" />
          <circle cx="22" cy="38" r="11" className="pf" strokeWidth="1" /><Sh d="M11 38 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0" t="hF" m="mR" />
          <text x="42" y="34" className="mono" style={{ fontSize: 9 }}>Priya M.</text><text x="42" y="46" className="mono sm">2 BHK · Bandra · 1.8 Cr</text>
          <path className="k hair" d="M10 58 H150" />
        </g></g></g></g>
        {/* the finished result rises out of the agent */}
        <g transform="translate(176 336)"><g className="sd sd-fly" style={st(.7, .92, { '--dy': '-80px' })}><g className="px" style={{ '--d': 12 }}>
          <rect x="3" y="3" width="168" height="62" fill="url(#hD)" opacity=".7" /><rect width="168" height="62" rx="5" className="pf" strokeWidth="1.4" /><rect width="168" height="14" rx="5" className="gf" strokeWidth=".8" />
          <text x="10" y="10" className="mono tiny">QUALIFIED · FOLLOW-UP SENT</text>
          <circle cx="24" cy="38" r="12" className="gf" strokeWidth="1" /><path className="k sd sd-draw" style={st(.78, .92)} pathLength="1" strokeWidth="2.2" d="M17 38 l5 5 l9 -11" />
          <text x="46" y="34" className="mono" style={{ fontSize: 9 }}>Site visit booked</text><text x="46" y="46" className="mono sm">SAT · 11:00 · CRM UPDATED</text>
        </g></g></g>
      </g>
    </svg>
  )
}

export function Rocket() {
  const BODY = 'M160 22 Q222 84 222 196 L222 256 L98 256 L98 196 Q98 84 160 22 Z'
  return (
    <svg viewBox="0 0 320 440" role="img" aria-label="Illustration: a rocket lifting off">
      <defs><clipPath id="rClip"><path d={BODY} /></clipPath></defs>
      <g className="px" style={{ '--d': -12 }}>{[[34, 60], [286, 90], [40, 220], [290, 250], [270, 360], [30, 330]].map(([x, y], i) => <path key={i} className="k sd sd-pop" style={st(.1 + i * .05, .3 + i * .05)} d={`M${x - 7} ${y} H${x + 7} M${x} ${y - 7} V${y + 7}`} />)}</g>
      <ellipse cx="160" cy="260" rx="150" ry="40" className="k th flow" fill="none" opacity=".5" />
      <g className="sd sd-lift">
        <g className="px" style={{ '--d': 8 }}>
          <Circuit seed={5} w={60} h={90} n={4} />
          <path d="M98 196 L44 292 L98 272 Z" className="pf" strokeWidth="1.3" /><Sh d="M98 196 L44 292 L98 272 Z" t="hD" m="mL" />
          <path d="M222 196 L276 292 L222 272 Z" className="pf" strokeWidth="1.3" /><Sh d="M222 196 L276 292 L222 272 Z" t="hD" m="mR" />
          <path d="M160 200 L160 276 L146 292 L146 214 Z" className="pf" strokeWidth="1" />
          <path d={BODY} className="pf" strokeWidth="1.8" />
          <Sh d={BODY} t="hF" m="mR" o=".85" /><Sh d={BODY} t="hF2" m="mB" o=".3" />
          <g clipPath="url(#rClip)"><path d="M98 196 H222 V210 H98 Z" className="gf" strokeWidth=".8" /><path d="M98 226 H222 V232 H98 Z" className="kf" /></g>
          <path className="k hair" d="M98 196 H222 M98 210 H222 M98 226 H222 M98 232 H222" />
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={104 + i * 8.6} cy="203" r="1.3" className="kf" strokeWidth=".3" />)}
          <circle cx="160" cy="130" r="32" className="pf" strokeWidth="1.5" /><Bolts cx={160} cy={130} r={29} n={12} />
          <circle cx="160" cy="130" r="22" className="kf" /><circle cx="160" cy="130" r="16" fill="url(#hL)" opacity=".5" /><circle cx="160" cy="130" r="9" className="gf" strokeWidth=".8" />
          <path d="M150 122 Q154 116 162 116" fill="none" stroke="#f4f0e5" strokeWidth="2" strokeLinecap="round" />
          <path className="k hair" d="M130 164 Q160 174 190 164" />
          <rect x="114" y="256" width="92" height="14" rx="2" className="kf" />
        </g>
        <g className="sd sd-flame" style={st(.05, .6)}><g className="flame"><path d="M118 270 L160 408 L202 270 Z" className="gf" strokeWidth="1.4" /><path d="M138 270 L160 350 L182 270 Z" className="pf" strokeWidth=".8" />
          <path className="k hair" d="M130 276 L158 384 M190 276 L162 384" /></g></g>
      </g>
      <g className="px" style={{ '--d': -6 }}>
        <g className="k hair sd sd-smoke" style={st(.1, .8)} fill="none"><circle cx="150" cy="420" r="9" /><circle cx="178" cy="428" r="6" /><circle cx="130" cy="432" r="5" /><circle cx="108" cy="418" r="7" /><circle cx="204" cy="418" r="7" /><circle cx="160" cy="436" r="11" /></g>
      </g>
    </svg>
  )
}

/* thin concentric HUD rings behind the hero */
export function Hud() {
  return (
    <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
      <g fill="none" stroke={INK}>
        <circle r="470" strokeWidth=".7" /><circle r="440" strokeWidth=".4" strokeDasharray="2 6" /><circle r="380" strokeWidth=".5" />
        <g strokeWidth=".6">{Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2, l = i % 10 === 0 ? 22 : 9; return <line key={i} x1={470 * Math.cos(a)} y1={470 * Math.sin(a)} x2={(470 - l) * Math.cos(a)} y2={(470 - l) * Math.sin(a)} /> })}</g>
        <path d="M-470 0 A470 470 0 0 1 0 -470" strokeWidth="3" opacity=".7" />
      </g>
      <g className="mono" fill={INK} style={{ fontSize: 13 }}><text x="-24" y="-478">N</text><text x="478" y="5">E</text><text x="-24" y="498">S</text><text x="-492" y="5">W</text></g>
    </svg>
  )
}

/* daily Claude tokens as engraved bars, one per day of the span, plus the model split by estimated spend */
export function UsageChart({ data }) {
  const t0 = Date.parse(data.from), DAY = 864e5
  const span = Math.round((Date.parse(data.to) - t0) / DAY) + 1
  const max = Math.max(...data.days.map((d) => d[1])), X = (o) => 44 + o * (452 / (span - 1)), BW = 452 / span * .74, BASE = 286, HMAX = 210
  const fam = Object.entries(data.families).sort((a, b) => b[1].cost - a[1].cost), tot = fam.reduce((a, [, f]) => a + f.cost, 0)
  let acc = 0
  const peak = data.days.reduce((a, d) => (d[1] > a[1] ? d : a))
  const ticks = [0, 15, 31, span - 1].filter((o, i, arr) => arr.indexOf(o) === i)
  const lab = (o) => new Date(t0 + o * DAY).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase()
  return (
    <svg viewBox="0 0 540 380" role="img" aria-label={`Illustration: bars of Claude tokens used per day over ${span} days`}>
      <g className="k hair" opacity=".4">{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M36 ${BASE - i * 35} H504`} />)}</g>
      <path className="k" strokeWidth="1.6" d={`M36 ${BASE - HMAX - 10} V${BASE} H508`} />
      {data.days.map(([d, tk], i) => {
        const o = Math.round((Date.parse(d) - t0) / DAY), h = Math.max(6, tk / max * HMAX), x = X(o), y = BASE - h, g = d === peak[0], a = .04 + o / span * .6
        const body = `M${x} ${BASE} V${y} H${x + BW} V${BASE} Z`
        return (
          <g key={d} className="sd sd-grow" style={st(a, a + .22)}>
            <path d={body} className="pf" strokeWidth=".9" /><Sh d={body} t={g ? 'dotsG' : 'hF'} m="mR" /><Sh d={body} t="hF2" m="mB" o=".35" />
            <path d={`M${x + BW} ${BASE} V${y} L${x + BW + 3} ${y - 2.4} V${BASE - 2.4} Z`} className="kf" strokeWidth=".4" />
            <path d={`M${x} ${y} L${x + 3} ${y - 2.4} H${x + BW + 3} L${x + BW} ${y} Z`} className={g ? 'gf' : 'pf'} strokeWidth=".7" />
          </g>
        )
      })}
      {ticks.map((o) => <g key={o}><path className="k hair" d={`M${X(o) + BW / 2} ${BASE} v6`} /><text x={X(o) + BW / 2} y={BASE + 18} textAnchor="middle" className="mono">{lab(o)}</text></g>)}
      <g className="sd sd-fade" style={st(.55, .8)}>
        <path className="k hair" d={`M${X(Math.round((Date.parse(peak[0]) - t0) / DAY)) + 12} ${BASE - HMAX + 4} L${X(Math.round((Date.parse(peak[0]) - t0) / DAY)) + 60} ${BASE - HMAX - 8}`} />
        <text x={X(Math.round((Date.parse(peak[0]) - t0) / DAY)) + 64} y={BASE - HMAX - 6} className="mono">PEAK DAY</text>
        <text x={X(Math.round((Date.parse(peak[0]) - t0) / DAY)) + 64} y={BASE - HMAX + 6} className="mono sm">{Math.round(peak[1] / 1e6)}M TOKENS</text>
      </g>
      {/* model split by estimated spend */}
      <g transform="translate(36 322)" className="sd sd-fade" style={st(.5, .8)}>
        <rect width="468" height="16" className="pf" strokeWidth="1.2" />
        {fam.map(([n, f], i) => { const w = f.cost / tot * 468, x = acc; acc += w; return <g key={n}><rect x={x} width={w} height="16" fill={i === 0 ? 'url(#hD)' : i === 1 ? 'url(#hF)' : i === 2 ? '#c79a4a' : '#f4f0e5'} stroke={INK} strokeWidth=".8" /></g> })}
        {(() => { let a2 = 0; return fam.filter(([, f]) => f.cost / tot > .02).map(([n, f]) => { const w = f.cost / tot * 468, x = a2; a2 += w; return <text key={n} x={x + 4} y="34" className="mono sm" style={{ opacity: 1 }}>{n.toUpperCase()} {Math.round(f.cost / tot * 100)}%</text> }) })()}
      </g>
    </svg>
  )
}

/* an original ink "spark" (radiating, tapered rays around a gold hub), one for the total and one per model */
const spark = (cx, cy, r, n = 12, hub = .22) => {
  const rays = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + .12, len = r * (i % 2 ? .62 : 1) * (i % 5 === 0 ? 1.08 : 1), w = .2 - (i % 2 ? .05 : 0)
    const p = (ang, rr) => `${(cx + rr * Math.cos(ang)).toFixed(1)} ${(cy + rr * Math.sin(ang)).toFixed(1)}`
    rays.push(`M${p(a - w, r * hub)} L${p(a, len)} L${p(a + w, r * hub)} Z`)
  }
  return rays
}
export function ClaudeSparks({ u }) {
  const tot = Object.values(u.families).reduce((a, f) => a + f.cost, 0)
  const fam = Object.entries(u.families).sort((a, b) => b[1].cost - a[1].cost).slice(0, 3)
  const big = spark(70, 62, 52, 14, .2)
  return (
    <div className="cc">
      <svg viewBox="0 0 250 124" aria-hidden="true">
        <g>
          {big.map((d, i) => <path key={i} d={d} className="kf" strokeWidth=".6" />)}
          <path d={big.filter((_, i) => i % 2 === 0).join(' ')} fill="url(#hL)" opacity=".5" />
          <circle cx="70" cy="62" r="13" className="gf" strokeWidth="1" /><circle cx="70" cy="62" r="18" fill="none" stroke={INK} strokeWidth=".6" strokeDasharray="1.5 2.5" />
        </g>
        {fam.map(([n, f], i) => {
          const cx = 136 + (i % 2) * 44, cy = 28 + i * 34 - (i % 2) * 0, r = 11 + f.cost / tot * 16
          return (
            <g key={n}>
              {spark(cx, cy, r, 10, .22).map((d, k) => <path key={k} d={d} className="kf" strokeWidth=".4" />)}
              <circle cx={cx} cy={cy} r="3" className="gf" strokeWidth=".6" />
              <text x={cx + r + 6} y={cy - 1} className="mono" style={{ fontSize: 7.5 }}>{n.toUpperCase()}</text>
              <text x={cx + r + 6} y={cy + 8} className="mono sm">{Math.round(f.cost / tot * 100)}% SPEND</text>
            </g>
          )
        })}
      </svg>
      <div className="ccn"><b>{(u.tokens / 1e9).toFixed(2)}B</b><span>tokens of Claude</span></div>
      <div className="ccs"><span><b>{(u.output / 1e6).toFixed(1)}M</b> written</span><span><b>{u.activeDays}</b> days building</span></div>
    </div>
  )
}
