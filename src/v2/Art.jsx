/* Paper-and-ink illustrations for /v2. All original vector art: engraved-style hatching, one gold accent,
   circuit traces whose dashes flow. Static strokes sit in a "rough" filter group (hand-inked edge);
   animated strokes sit outside it so the filter is not recomputed every frame. */

export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="#15140f" strokeWidth="1.1" /></pattern>
        <pattern id="hatchL" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="5" stroke="#e8e3d6" strokeWidth=".9" /></pattern>
        <pattern id="cross" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="#15140f" strokeWidth=".7" /></pattern>
        <pattern id="dotsP" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.15" fill="#15140f" /></pattern>
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
        </filter>
      </defs>
    </svg>
  )
}

const gearPath = (cx, cy, r1, r2, teeth) => {
  const pts = []
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, w = Math.PI / teeth
    ;[[a - w * .5, r1], [a - w * .28, r2], [a + w * .28, r2], [a + w * .5, r1]].forEach(([t, r]) => pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]))
  }
  return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z'
}

/* ---------------------------------------------------------------- hero figure */
const HEAD = 'M165 175 Q160 55 262 48 Q365 52 360 170 Q358 245 300 275 L225 275 Q168 250 165 175 Z'
const L0 = [[176, 125], [176, 150], [176, 175]]
const L1 = [[205, 103], [205, 127], [205, 151], [205, 175], [205, 199]]
const L2 = [[234, 125], [234, 150], [234, 175]]
const EDGES = [...L0.flatMap((a) => L1.map((b) => [a, b])), ...L1.flatMap((a) => L2.map((b) => [a, b]))]
const HOT = [3, 7, 11, 16, 20, 24, 27]

export function Bust() {
  return (
    <svg className="bust" viewBox="0 0 520 600" role="img" aria-label="Illustration: a figure in a suit whose head is a neural network">
      <defs><clipPath id="headClip"><path d={HEAD} /></clipPath></defs>
      {/* wires leaving the head */}
      <g className="k th flow">
        <path d="M165 140 C90 130 60 90 -40 96" /><path d="M170 165 C100 190 40 170 -60 210" />
        <path d="M200 70 C190 30 120 10 70 -20" /><path d="M356 120 C420 100 470 70 560 74" />
      </g>
      <g filter="url(#rough)">
        {/* jacket */}
        <path className="kf" d="M30 600 L52 430 Q85 350 170 325 L260 395 L350 325 Q435 350 468 430 L490 600 Z" />
        <path d="M30 600 L52 430 Q85 350 170 325 L260 395 L350 325 Q435 350 468 430 L490 600 Z" fill="url(#hatchL)" opacity=".4" />
        <path className="kp th" d="M205 322 L140 430 L212 480 M315 322 L380 430 L308 480" />
        <path className="kp th" d="M92 540 L140 482 L118 430 L172 392 M430 545 L388 492 L412 440 L350 400" opacity=".7" />
        {[[92, 540], [140, 482], [118, 430], [172, 392], [430, 545], [388, 492], [412, 440], [350, 400]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="3" className="pf" />)}
        {/* neck */}
        <path className="kf" d="M222 268 L300 268 L312 330 L210 330 Z" />
        <path className="kp th" d="M234 284 H252 V298 H274 V284 H290 M240 312 H266 V300" />
        {/* shirt, tie, pocket square */}
        <path className="pf k" d="M205 322 L260 470 L315 322 L292 304 L260 338 L228 304 Z" />
        <path className="kf" d="M250 342 L270 342 L282 372 L267 505 L253 505 L238 372 Z" />
        <path className="kp th" d="M244 372 L276 384 M243 392 L277 404 M247 414 L273 424 M250 438 L270 446" />
        <path className="pf k" d="M372 442 L424 432 L414 474 L374 482 Z" />
        <path className="k th" d="M384 446 L412 442 M382 458 L408 454" />
        <circle cx="146" cy="426" r="5" className="gf k th" />
        {/* head */}
        <path d={HEAD} fill="#f5f2e8" stroke="#15140f" strokeWidth="2.4" />
        <g clipPath="url(#headClip)">
          <path d="M310 40 L380 40 L380 300 L226 300 Q338 236 310 40 Z" fill="url(#hatch)" opacity=".5" />
          <circle cx="205" cy="151" r="58" className="kf" />
          <circle cx="205" cy="151" r="58" fill="none" stroke="#e8e3d6" strokeWidth=".8" strokeDasharray="2 4" />
          <g stroke="#e8e3d6" strokeWidth=".7" opacity=".55">{EDGES.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}</g>
        </g>
        <path className="k th" d="M214 66 Q262 86 268 150 M292 60 Q330 90 336 140 M180 214 Q205 246 250 262" />
        <path className="k" d="M226 244 Q264 264 304 244" />
        {/* visor with glitch streaks */}
        <path className="kf" d="M238 128 L352 124 L357 173 L242 177 Z" />
        <g className="kf"><rect x="357" y="130" width="120" height="4" /><rect x="357" y="140" width="80" height="3" /><rect x="357" y="150" width="150" height="5" /><rect x="357" y="161" width="60" height="3" /><rect x="357" y="170" width="105" height="4" /></g>
        <path className="kp th" d="M252 138 H280 V158 H300 M262 166 H312" />
        <circle cx="332" cy="150" r="4.5" className="gf" />
      </g>
      {/* the brain, firing */}
      <g clipPath="url(#headClip)">
        <g className="gs flow" fill="none" strokeWidth="1.5">{HOT.map((n) => <line key={n} x1={EDGES[n][0][0]} y1={EDGES[n][0][1]} x2={EDGES[n][1][0]} y2={EDGES[n][1][1]} />)}</g>
        {[...L0, ...L1, ...L2].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" className={i % 4 === 0 ? 'gf' : 'pf'} />)}
      </g>
    </svg>
  )
}

/* ---------------------------------------------------------------- small blueprint widgets */
export const Screen = ({ kind = 'bars', title = 'DATA' }) => (
  <svg viewBox="0 0 130 96" aria-hidden="true">
    <g filter="url(#rough)">
      <rect x="2" y="2" width="126" height="92" rx="4" className="pf k" />
      <rect x="2" y="2" width="126" height="16" rx="4" className="kf" />
      <circle cx="12" cy="10" r="2.5" className="pf" /><circle cx="21" cy="10" r="2.5" className="pf" /><text x="118" y="13" textAnchor="end" className="mono pfill">{title}</text>
      {kind === 'bars' && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={14 + i * 18} y={84 - [14, 24, 20, 38, 30, 52][i]} width="12" height={[14, 24, 20, 38, 30, 52][i]} fill={i === 5 ? '#c79a4a' : 'url(#hatch)'} stroke="#15140f" strokeWidth="1" />)}
      {kind === 'lines' && <g className="k th"><path d="M12 36 H118 M12 48 H96 M12 60 H108 M12 72 H70" /><rect x="12" y="78" width="30" height="8" className="gf" /></g>}
      {kind === 'warn' && <g><path className="k" d="M65 28 L96 82 H34 Z" /><path className="k" d="M65 46 V64" /><circle cx="65" cy="73" r="2.2" className="kf" /></g>}
    </g>
  </svg>
)
export const Dial = () => (
  <svg viewBox="0 0 80 80" aria-hidden="true">
    <g filter="url(#rough)"><circle cx="40" cy="40" r="36" className="pf k" /><circle cx="40" cy="40" r="26" className="k th" />
      {Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return <line key={i} x1={40 + 30 * Math.cos(a)} y1={40 + 30 * Math.sin(a)} x2={40 + 35 * Math.cos(a)} y2={40 + 35 * Math.sin(a)} className="k th" /> })}
    </g>
    <g className="needle"><path d="M40 40 L40 18" className="k" strokeWidth="2.4" /></g><circle cx="40" cy="40" r="4" className="gf k th" />
  </svg>
)
export const Chip = () => (
  <svg viewBox="0 0 90 90" aria-hidden="true">
    <g filter="url(#rough)">
      {Array.from({ length: 6 }, (_, i) => <g key={i} className="k th"><line x1={20 + i * 10} y1="4" x2={20 + i * 10} y2="18" /><line x1={20 + i * 10} y1="72" x2={20 + i * 10} y2="86" /><line x1="4" y1={20 + i * 10} x2="18" y2={20 + i * 10} /><line x1="72" y1={20 + i * 10} x2="86" y2={20 + i * 10} /></g>)}
      <rect x="16" y="16" width="58" height="58" rx="4" className="kf" /><rect x="28" y="28" width="34" height="34" fill="url(#hatchL)" stroke="#e8e3d6" strokeWidth="1" />
      <circle cx="45" cy="45" r="6" className="gf" />
    </g>
  </svg>
)
export const Plug = () => (
  <svg viewBox="0 0 110 70" aria-hidden="true">
    <g filter="url(#rough)"><rect x="2" y="2" width="106" height="66" rx="5" className="pf k" />
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={12 + (i % 6) * 16} y={14 + Math.floor(i / 6) * 17} width="10" height="10" rx="1.5" className={i === 8 ? 'gf k th' : i % 5 === 0 ? 'kf' : 'k th'} />)}</g>
  </svg>
)
export const Tag = ({ children }) => <span className="figtag">{children}</span>

/* ---------------------------------------------------------------- scene plates */
const WIN = [
  { x: 20, y: 40, w: 190, h: 140, r: -5, hero: false },
  { x: 250, y: 20, w: 190, h: 140, r: 4, hero: false },
  { x: 60, y: 200, w: 180, h: 130, r: 3, hero: false },
  { x: 270, y: 190, w: 180, h: 140, r: -3, hero: false },
  { x: 130, y: 100, w: 220, h: 170, r: 0, hero: true },
]
export function Windows() {
  return (
    <svg viewBox="0 0 470 360" role="img" aria-label="Illustration: a stack of website windows">
      <g className="k th flow"><path d="M210 110 C240 90 250 90 250 70" /><path d="M240 250 C250 230 260 220 270 230" /><path d="M130 180 C110 170 110 160 120 150" /></g>
      <g filter="url(#rough)">
        {WIN.map((w, i) => (
          <g key={i} transform={`translate(${w.x} ${w.y}) rotate(${w.r} ${w.w / 2} ${w.h / 2})`}>
            <rect width={w.w} height={w.h} rx="6" className="pf k" strokeWidth="2" />
            <rect width={w.w} height="20" rx="6" className="kf" /><circle cx="12" cy="10" r="3" className="pf" /><circle cx="23" cy="10" r="3" className="pf" /><circle cx="34" cy="10" r="3" className={w.hero ? 'gf' : 'pf'} />
            <rect x="12" y="30" width={w.w * .5} height={w.hero ? 52 : 32} fill={w.hero ? '#c79a4a' : 'url(#hatch)'} stroke="#15140f" strokeWidth="1.2" />
            <g className="k th"><path d={`M${w.w * .58} 38 H${w.w - 14} M${w.w * .58} 50 H${w.w - 24} M${w.w * .58} 62 H${w.w - 14} M12 ${w.hero ? 98 : 78} H${w.w - 14} M12 ${w.hero ? 112 : 90} H${w.w * .7}`} /></g>
            <g>{[0, 1, 2].map((c) => <rect key={c} x={12 + c * ((w.w - 40) / 3 + 8)} y={w.h - (w.hero ? 52 : 38)} width={(w.w - 40) / 3} height={w.hero ? 40 : 26} className={c === 1 && w.hero ? 'kf' : 'k th'} />)}</g>
          </g>
        ))}
      </g>
      <text x="450" y="352" textAnchor="end" className="mono">26 BUILT / 19 LIVE</text>
    </svg>
  )
}

export function Chat() {
  const cards = [0, 1, 2, 3, 4]
  return (
    <svg viewBox="0 0 540 390" role="img" aria-label="Illustration: five ad accounts feed a phone where a bot answers a lead">
      <g className="k th flow">{cards.map((i) => <path key={i} d={`M92 ${42 + i * 70} C150 ${42 + i * 70} 150 195 210 195`} />)}<path d="M356 195 H448" /></g>
      <g filter="url(#rough)">
        {cards.map((i) => (
          <g key={i} transform={`translate(10 ${22 + i * 70})`}>
            <rect width="82" height="40" rx="5" className="pf k" /><circle cx="16" cy="20" r="8" className={i === 0 ? 'gf k th' : 'kf'} />
            <path className="k th" d="M32 15 H72 M32 26 H62" />
          </g>
        ))}
        {/* phone */}
        <rect x="210" y="10" width="146" height="366" rx="24" className="pf k" strokeWidth="2.6" />
        <rect x="222" y="22" width="122" height="342" rx="16" fill="url(#dotsP)" opacity=".12" />
        <path className="kf" d="M226 24 H340 Q344 24 344 34 V58 H222 V34 Q222 24 226 24 Z" /><circle cx="240" cy="42" r="8" className="gf" /><path className="kp th" d="M256 38 H300 M256 48 H286" />
        <g><rect x="230" y="72" width="94" height="34" rx="10" className="pf k" /><path className="k th" d="M240 84 H310 M240 94 H290" />
          <rect x="248" y="118" width="92" height="40" rx="10" className="kf" /><path className="kp th" d="M258 132 H326 M258 144 H300" />
          <rect x="230" y="172" width="104" height="34" rx="10" className="pf k" /><path className="k th" d="M240 184 H322 M240 194 H300" />
          <rect x="236" y="220" width="104" height="44" rx="10" className="gf k" /><path className="k th" d="M246 234 H328 M246 246 H306" />
        </g>
        <rect x="230" y="280" width="62" height="30" rx="14" className="pf k" />
        {/* database drum */}
        <g transform="translate(448 150)"><ellipse cx="38" cy="14" rx="38" ry="12" className="pf k" /><path className="pf k" d="M0 14 V76 Q0 90 38 90 Q76 90 76 76 V14" /><path className="k th" d="M0 40 Q38 54 76 40 M0 62 Q38 76 76 62" /><path d="M0 14 V76 Q0 90 38 90 Q76 90 76 76 V14 Q38 28 0 14" fill="url(#hatch)" opacity=".35" /><circle cx="60" cy="40" r="3" className="gf" /></g>
      </g>
      <g className="dots"><circle cx="246" cy="295" r="3.5" className="kf" /><circle cx="261" cy="295" r="3.5" className="kf" /><circle cx="276" cy="295" r="3.5" className="kf" /></g>
      <text x="486" y="270" textAnchor="middle" className="mono">SAVED</text>
      <text x="45" y="378" textAnchor="middle" className="mono">5 AD ACCOUNTS</text>
    </svg>
  )
}

export function Growth() {
  const H = [14, 18, 25, 36, 55, 86, 135, 212]
  const bx = (i) => 54 + i * 52
  return (
    <svg viewBox="0 0 540 390" role="img" aria-label="Illustration: bars that climb, under a magnifying glass">
      <g filter="url(#rough)">
        <g className="k th" opacity=".35">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M40 ${36 + i * 32} H500`} />)}{Array.from({ length: 10 }, (_, i) => <path key={'v' + i} d={`M${40 + i * 46} 36 V324`} />)}</g>
        <path className="k" strokeWidth="2.2" d="M40 24 V330 H508" />
        {H.map((h, i) => <rect key={i} x={bx(i)} y={324 - h} width="38" height={h} fill={i === 7 ? '#c79a4a' : 'url(#hatch)'} stroke="#15140f" strokeWidth="1.6" />)}
        {/* magnifier */}
        <path d="M455 150 L512 214" stroke="#15140f" strokeWidth="15" strokeLinecap="round" />
        <circle cx="404" cy="104" r="68" fill="#f3efe4" fillOpacity=".7" stroke="#15140f" strokeWidth="5" />
        <circle cx="404" cy="104" r="59" fill="none" stroke="#c79a4a" strokeWidth="2.5" />
      </g>
      <path className="gs flow" fill="none" strokeWidth="2.4" d={'M' + H.map((h, i) => `${bx(i) + 19} ${316 - h}`).join(' L')} />
      {H.map((h, i) => <circle key={i} cx={bx(i) + 19} cy={316 - h} r="3.4" className={i === 7 ? 'kf' : 'pf k th'} />)}
      <text x="404" y="100" textAnchor="middle" className="big">+1,767%</text>
      <text x="404" y="120" textAnchor="middle" className="mono">IMPRESSIONS, 28 DAYS</text>
    </svg>
  )
}

const Head = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-34 6 Q-36 -34 0 -38 Q36 -34 34 4 Q32 34 12 40 L-12 40 Q-32 32 -34 6 Z" className="pf k" strokeWidth="2.2" />
    <path d="M18 -34 Q40 -10 12 40 L34 30 Q38 -10 18 -34Z" fill="url(#hatch)" opacity=".5" />
    <rect x="-26" y="-6" width="56" height="16" className="kf" /><rect x="30" y="-1" width="26" height="3" className="kf" /><rect x="30" y="5" width="16" height="2" className="kf" /><circle cx="18" cy="2" r="2.8" className="gf" />
    <circle cx="-14" cy="-18" r="10" className="kf" /><path className="gs" fill="none" strokeWidth="1" d="M-20 -18 L-8 -14 M-20 -14 L-8 -20" />
  </g>
)
export function Tools() {
  const spots = [[10, 14, 'DATABASE'], [364, 14, 'WEB'], [10, 316, 'CODE'], [364, 316, 'AUTOMATION']]
  return (
    <svg viewBox="0 0 520 420" role="img" aria-label="Illustration: an agent connected to a database, the web, code and automation">
      <g className="k th flow">
        <path d="M222 168 C170 130 150 110 112 96" /><path d="M298 168 C350 130 370 110 408 96" />
        <path d="M222 252 C170 290 150 310 112 324" /><path d="M298 252 C350 290 370 310 408 324" />
      </g>
      <g filter="url(#rough)">
        <circle cx="260" cy="210" r="76" className="pf k" strokeWidth="2.4" /><circle cx="260" cy="210" r="66" className="k th" strokeDasharray="3 5" />
        <g transform="translate(260 214)"><Head s={1.25} /></g>
        {spots.map(([x, y, l], i) => (
          <g key={l} transform={`translate(${x} ${y})`}>
            <rect width="146" height="96" rx="10" className="pf k" strokeWidth="2" /><path d="M0 70 H146 V86 Q146 96 136 96 H10 Q0 96 0 86 Z" fill="url(#hatch)" opacity=".28" />
            <g transform="translate(73 38)">
              {i === 0 && <g><ellipse cx="0" cy="-16" rx="26" ry="8" className="pf k" /><path className="pf k" d="M-26 -16 V16 Q-26 26 0 26 Q26 26 26 16 V-16" /><path className="k th" d="M-26 0 Q0 10 26 0" /><circle cx="14" cy="8" r="2.4" className="gf" /></g>}
              {i === 1 && <g><circle r="26" className="pf k" /><ellipse rx="11" ry="26" className="k th" /><ellipse rx="22" ry="26" className="k th" /><path className="k th" d="M-26 0 H26 M-22 -13 H22 M-22 13 H22" /><circle cx="14" cy="-12" r="3" className="gf" /></g>}
              {i === 2 && <g><rect x="-30" y="-22" width="60" height="44" rx="4" className="pf k" /><rect x="-30" y="-22" width="60" height="9" rx="3" className="kf" /><text y="12" textAnchor="middle" className="mono" style={{ fontSize: 17 }}>{'</>'}</text></g>}
              {i === 3 && <g><path d={gearPath(0, 0, 21, 27, 10)} className="pf k" /><circle r="9" className="gf k th" /></g>}
            </g>
            <text x="73" y="87" textAnchor="middle" className="mono">{l}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

export function Rocket() {
  return (
    <svg viewBox="0 0 320 440" role="img" aria-label="Illustration: a rocket lifting off">
      <defs><clipPath id="rClip"><path d="M160 22 Q220 84 220 196 L220 256 L100 256 L100 196 Q100 84 160 22 Z" /></clipPath></defs>
      <ellipse cx="160" cy="260" rx="150" ry="40" className="k th flow" fill="none" opacity=".5" />
      <g filter="url(#rough)">
        {[[34, 60], [286, 90], [40, 220], [290, 250], [270, 360]].map(([x, y], i) => <path key={i} className="k" d={`M${x - 7} ${y} H${x + 7} M${x} ${y - 7} V${y + 7}`} />)}
        <path className="kf" d="M100 200 L48 290 L100 270 Z" /><path className="kf" d="M220 200 L272 290 L220 270 Z" />
        <path d="M160 22 Q220 84 220 196 L220 256 L100 256 L100 196 Q100 84 160 22 Z" className="pf k" strokeWidth="2.6" />
        <g clipPath="url(#rClip)"><path d="M178 10 L240 10 L240 270 L166 270 Q214 150 178 10 Z" fill="url(#hatch)" opacity=".55" /></g>
        <circle cx="160" cy="130" r="27" className="kf" /><circle cx="160" cy="130" r="20" className="gf" /><path className="k th" d="M160 110 V150 M140 130 H180" />
        <path className="k" d="M100 205 H220 M100 220 H220" /><rect x="116" y="256" width="88" height="14" rx="3" className="kf" />
        <g className="k th"><path d="M130 160 Q160 170 190 160" /></g>
      </g>
      <g className="flame"><path d="M120 270 L160 400 L200 270 Z" className="gf k" strokeWidth="2" /><path d="M138 270 L160 346 L182 270 Z" className="pf" /></g>
      <g className="k th" fill="none" opacity=".7"><circle cx="150" cy="418" r="8" /><circle cx="176" cy="426" r="5" /><circle cx="132" cy="430" r="4" /></g>
    </svg>
  )
}
