import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending, Points,
} from 'three'
import { clamp, seg, sm, lerp, tau } from './math'
import { buildHeroShapes } from './heroShapes'
import { vertexShader, fragmentShader } from './shaders'
import { metrics } from '../data/metrics'

const TYPE = 'Turn sales.csv into charts and a written summary'

/* The scroll-driven stage: one fixed frame, a particle cloud that morphs between six shapes, and the
   panels / columns that fade in and out as you scroll. React renders every element once; this engine
   only drives their style each frame (opacity, transform, clip-path) and the WebGL canvas.
   `root` is the page wrapper; `store` tells React which result is showing; returns { goTo, nextResult, destroy }. */
export function startStage(root, store) {
  const $ = (s, r) => (r || root).querySelector(s)
  const $$ = (s, r) => [].slice.call((r || root).querySelectorAll(s))
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const offs = []
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); offs.push(() => target.removeEventListener(type, fn, opts)) }

  /* ---- elements (all rendered by React) ---- */
  const canvas = $('#gl'), result = $('#result')
  const orbButton = $('#orbServices'), orbLabels = $('#orbLabels')
  const frame = $('#frame'), glow = $('#glow'), hello = $('#hello'), s1 = $('#s1')
  const cardTitle = $('#cardTitle'), pill = $('#pill'), heroStats = $('#heroStats')
  const panels = $$('.panel'), col3 = $('#col3'), col4 = $('#col4'), close = $('#close'), foot = $('#foot'), typed = $('#typed')
  const col3i = $$('[data-i]', col3), col4i = $$('[data-i]', col4)

  /* ---- particle artwork ---- */
  const count = innerWidth < 800 ? 16000 : 32000
  const { shapes, jitter, random } = buildHeroShapes(count)
  let W = innerWidth, Hh = innerHeight, DPR = 1
  let renderer = null, scene, camera, points, geometry, material, uniforms, attributes
  let activePair = -1
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false })
    renderer.setClearColor(0x000000, 0)
    scene = new Scene()
    camera = new PerspectiveCamera(30, 1, .1, 60)
    camera.position.z = 8
    geometry = new BufferGeometry()
    attributes = shapes.map((data) => new BufferAttribute(data, 4))
    geometry.setAttribute('position', new BufferAttribute(jitter, 3))
    uniforms = { progress: { value: 0 }, time: { value: 0 }, density: { value: 1 }, pixelRatio: { value: 1 }, ripple: { value: 0 }, spread: { value: 0 }, scatter: { value: 0 } }
    material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending })
    points = new Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)
  } catch (error) {
    renderer = null
    root.classList.add('nogl')
    console.warn('Particle graphics unavailable', error)
  }

  /* Hero results occupy the first 36% of scroll. Later chapters keep their original timings. */
  const resultsEnd = .36
  const chapterPosition = (scroll) => scroll < resultsEnd ? scroll * .20 / resultsEnd : .20 + (scroll - resultsEnd) * .80 / (1 - resultsEnd)
  const scrollPosition = (chapter) => chapter < .20 ? chapter * resultsEnd / .20 : resultsEnd + (chapter - .20) * (1 - resultsEnd) / .80

  /* ---- hover / tap on the network reveals my stack ---- */
  let orbOpen = false, orbSpread = 0
  function revealServices(open) {
    if (orbOpen === open) return
    orbOpen = open
    const tip = $('#orbTip') // re-created by React whenever the result changes
    if (tip) tip.style.opacity = open ? 0 : 1
    orbButton.setAttribute('aria-expanded', String(open))
    orbLabels.setAttribute('aria-hidden', String(!open))
    orbLabels.classList.toggle('open', open)
    if (open) orbButton.setAttribute('aria-describedby', 'orbLabels')
    else orbButton.removeAttribute('aria-describedby')
  }
  on(orbButton, 'pointerenter', (event) => { if (event.pointerType === 'mouse' || event.pointerType === 'pen') revealServices(true) })
  on(orbButton, 'pointerleave', (event) => { if (event.pointerType !== 'touch') revealServices(false) })
  on(orbButton, 'click', (event) => {
    if (event.detail === 0 || event.pointerType === 'touch' || !matchMedia('(hover:hover)').matches) revealServices(!orbOpen)
  })
  on(orbButton, 'blur', () => revealServices(false))
  on(document, 'pointerdown', (event) => { if (!orbButton.contains(event.target)) revealServices(false) }, { passive: true })
  on(document, 'keydown', (event) => { if (event.key === 'Escape') revealServices(false) })
  on(window, 'blur', () => revealServices(false))

  /* Service labels roam the whole window while the sphere is hovered. */
  const roamers = $$('.orbItem', orbLabels).map((el, i) => {
    const a = random() * tau
    return { el, x: 0, y: 0, vx: Math.cos(a), vy: Math.sin(a), sp: .8 + .5 * random(), ph: random() * tau, rot: (random() - .5) * 14, placed: false, i }
  })
  const roamBounds = () => innerWidth <= 800 ? [innerWidth * .23, innerWidth * .77, innerHeight * .36, innerHeight * .74] : [innerWidth * .12, innerWidth * .88, innerHeight * .4, innerHeight * .86]
  function roamPlace() {
    const b = roamBounds()
    roamers.forEach((r) => {
      const u = (r.i * .382 + .11) % 1, v = (r.i * .618 + .17) % 1
      r.x = lerp(b[0], b[1], u); r.y = lerp(b[2], b[3], v); r.placed = true
    })
  }
  function roamStep(dt, time) {
    const b = roamBounds(), mobile = innerWidth <= 800, speed = mobile ? 32 : 56
    roamers.forEach((r) => {
      r.x += (r.vx * speed * r.sp + Math.sin(time * .6 + r.ph) * 9) * dt
      r.y += (r.vy * speed * r.sp + Math.cos(time * .5 + r.ph) * 7) * dt
      if (r.x < b[0]) { r.x = b[0]; r.vx = Math.abs(r.vx) } if (r.x > b[1]) { r.x = b[1]; r.vx = -Math.abs(r.vx) }
      if (r.y < b[2]) { r.y = b[2]; r.vy = Math.abs(r.vy) } if (r.y > b[3]) { r.y = b[3]; r.vy = -Math.abs(r.vy) }
    })
    const rx = innerWidth * (mobile ? .3 : .17), ry = innerHeight * (mobile ? .085 : .15)
    for (let i = 0; i < roamers.length; i++) for (let j = i + 1; j < roamers.length; j++) {
      const a = roamers[i], c = roamers[j], dx = a.x - c.x, dy = a.y - c.y
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) < 1) {
        const nx = dx >= 0 ? 1 : -1, ny = dy >= 0 ? 1 : -1
        a.vx = Math.abs(a.vx) * nx; c.vx = -Math.abs(c.vx) * nx; a.vy = Math.abs(a.vy) * ny; c.vy = -Math.abs(c.vy) * ny
        a.x += nx * .6; c.x -= nx * .6; a.y += ny * .6; c.y -= ny * .6
      }
    }
    roamers.forEach((r) => {
      r.el.style.left = r.x + 'px'; r.el.style.top = r.y + 'px'
      r.el.style.setProperty('--r', (r.rot + Math.sin(time * .4 + r.ph) * 4) + 'deg')
    })
  }
  const heroPose = () => {
    const aspect = W / Hh
    return [.5, W <= 800 ? .52 : .54, Math.min(aspect * .375, W <= 800 ? .15 : .34)]
  }
  function updateServices(scroll, dt, time) {
    if (!roamers[0].placed) { roamPlace(); roamStep(0, 0) }
    if (orbOpen && !reduce) roamStep(dt, time)
    const available = scroll < .018
    if (orbButton.hidden === available) {
      orbButton.hidden = !available
      if (!available) revealServices(false)
    }
    const goal = orbOpen ? 1 : 0
    orbSpread = reduce ? 0 : lerp(orbSpread, goal, 1 - Math.exp(-dt * (orbOpen ? 6 : 9)))
    if (Math.abs(orbSpread - goal) < .001) orbSpread = goal
    if (renderer) uniforms.spread.value = orbSpread * (1 - sm(seg(scroll, .018, .043)))
  }

  /* ---- artwork: which shape pair, where it sits, how it turns ---- */
  let previousMetric = -2, yaw = 0, pitch = 0
  const acrossGlobe = (chapter) => reduce ? 0 : .5 * sm(seg(chapter, .48, .91))
  function updateArtwork(scroll, chapter, dt, time) {
    const transitions = [[.018, .084], [.119, .183], [.219, .283], [.335, .414], [.948, .988]]
    let pair = 0
    while (pair < 4 && scroll >= transitions[pair + 1][0]) pair++
    const [start, end] = transitions[pair]
    const blend = seg(scroll, start, end)
    const mix = reduce ? Math.round(blend) : sm(blend)
    const state = pair + (blend >= .5 ? 1 : 0)
    const metric = state - 1
    const hasMetric = metric >= 0 && metric < metrics.length
    const intro = state === 0
    const showInformation = intro || hasMetric
    if (metric !== previousMetric) {
      previousMetric = metric
      store.set(metric)
      canvas.setAttribute('aria-label', hasMetric
        ? metrics[metric][0] + ' ' + metrics[metric][1]
        : intro ? 'Interactive particle network. Hover for my stack, scroll for results.' : 'Particle artwork')
    }
    // Keep the information readable throughout each transition.
    result.style.opacity = showInformation ? 1 : 0
    result.style.visibility = showInformation ? 'visible' : 'hidden'
    updateServices(scroll, dt, time)
    if (!renderer) return
    if (activePair !== pair) {
      geometry.setAttribute('sourceShape', attributes[pair])
      geometry.setAttribute('targetShape', attributes[pair + 1])
      activePair = pair
    }
    const compact = W <= 800
    const aspect = W / Hh
    const small = Math.min(1, aspect)
    // Each pose is [horizontal centre, vertical centre, radius as fraction of viewport height].
    const hero = heroPose()
    const standard = [.5, .44, Math.min(.229, aspect * .355)]
    const service = [.5, .53, Math.min(compact ? .12 : .19, compact ? aspect * .36 : aspect * .26)]
    const finish = compact ? [.5, .78, .12] : [.5, .72, Math.min(.2, aspect * .3)]
    void standard
    // the three result screens keep the shape in the middle, text on one side and a detail card on the other
    const rr = (r, c) => Math.min(compact ? c : r, aspect * .3)
    const poses = [hero,
      compact ? [.5, .34, rr(0, .19)] : [.5, .54, rr(.27, 0)],
      compact ? [.5, .6, rr(0, .15)] : [.5, .54, rr(.25, 0)],
      compact ? [.5, .36, rr(0, .19)] : [.5, .68, rr(.27, 0)],
      service, finish]
    const current = poses[pair].map((value, i) => lerp(value, poses[pair + 1][i], mix))
    if (pair === 4 || (pair === 3 && blend === 1)) {
      const expanded = sm(seg(chapter, .452, .574)) * (1 - sm(seg(chapter, .914, .967)))
      const across = sm(seg(chapter, .71, .80))
      const centreX = compact ? .5 : lerp(.265, .735, across)
      const centreY = compact ? .31 : .50
      const radius = compact ? Math.min(.14, small * .27) : Math.min(.3, aspect * .17)
      current[0] = lerp(current[0], centreX, expanded)
      current[1] = lerp(current[1], centreY, expanded)
      current[2] = lerp(current[2], radius, expanded)
    }
    const [x, y, radius] = current
    const worldHeight = 16 * Math.tan(Math.PI / 12)
    const scale = radius * worldHeight
    points.position.set((x - .5) * aspect * worldHeight, (.5 - y) * worldHeight, 0)
    points.scale.setScalar(scale)
    const angle = .8 * Math.sin(time * .25)
    const rotations = [
      [.06 + .04 * Math.sin(time * .33), .2 * Math.sin(time * .25) - .1, -.02],
      [.14, -.34 + .2 * Math.sin(time * .4), 0],
      [.1, -.2 + .2 * Math.sin(time * .3), 0],
      [.06, -.12 + .12 * Math.sin(time * .35), 0],
      [.12, angle * .5 + acrossGlobe(chapter), 0],
      [.08, -.2 + .1 * Math.sin(time * .3), -.42],
    ]
    const rotation = rotations[pair].map((value, i) => {
      const delta = rotations[pair + 1][i] - value
      return value + mix * Math.atan2(Math.sin(delta), Math.cos(delta))
    })
    const follow = reduce ? 0 : Math.min(1, dt * 4)
    yaw += ((hasPtr ? mx : 0) * .24 - yaw) * follow
    pitch += ((hasPtr ? -my : 0) * .17 - pitch) * follow
    points.rotation.set(rotation[0] + pitch, rotation[1] + yaw, rotation[2], 'YXZ')
    uniforms.progress.value = reduce ? mix : blend
    uniforms.time.value = time
    uniforms.density.value = scale
    uniforms.pixelRatio.value = DPR * clamp(radius * Hh / 218, compact ? .85 : .48, 1.6)
    uniforms.ripple.value = pair === 0 ? 1 - mix : 0
    uniforms.scatter.value = pair === 0 ? .1 * (1 - mix * .6) : 0
    renderer.render(scene, camera)
  }

  /* ---- sizing ---- */
  function resize() {
    W = innerWidth; Hh = innerHeight; DPR = Math.min(devicePixelRatio || 1, innerWidth <= 800 ? 1.5 : 2)
    const [, centre, radius] = heroPose()
    orbButton.style.top = (centre * Hh) + 'px'
    orbButton.style.width = (2.6 * radius * Hh) + 'px'
    if (renderer) {
      renderer.setPixelRatio(DPR)
      renderer.setSize(W, Hh, false)
      camera.aspect = W / Hh
      camera.updateProjectionMatrix()
    }
  }
  on(window, 'resize', resize); resize()

  /* ---- pointer ---- */
  let mx = 0, my = 0, hasPtr = false
  on(window, 'pointermove', (e) => { hasPtr = true; mx = e.clientX / W * 2 - 1; my = -(e.clientY / Hh * 2 - 1) }, { passive: true })

  /* ---- scroll: smooth wheel + soft snap to each scene ---- */
  let target = 0, p = 0
  const maxY = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
  let sy = scrollY, ty = scrollY, lastInput = 0, dir = 1, snapping = false, ownScroll = false, holdUntil = 0
  const RESTS = [0, .10, .20, .30, ...[.36, .64, .87, 1].map(scrollPosition)]
  const ZONES = [[.018, .084], [.119, .183], [.219, .283], [.335, scrollPosition(.31)],
    ...[[.41, .59], [.69, .83], [.92, .995]].map((zone) => zone.map(scrollPosition))]
  function readScroll() {
    target = clamp(scrollY / maxY(), 0, 1)
    if (Math.abs(scrollY - sy) > 3 && !ownScroll) {
      dir = scrollY > sy ? 1 : -1
      sy = ty = scrollY
      snapping = false
    }
    ownScroll = false
  }
  on(window, 'scroll', readScroll, { passive: true }); readScroll()
  if (!reduce) {
    on(window, 'wheel', (e) => {
      if (e.ctrlKey) return
      e.preventDefault()
      let d = e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? innerHeight : 1)
      d = clamp(d, -140, 140)
      if (performance.now() < holdUntil) d *= .3
      ty = clamp(ty + d * 1.1, 0, maxY()); dir = d > 0 ? 1 : -1; lastInput = performance.now(); snapping = false
    }, { passive: false })
    on(window, 'keydown', (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].indexOf(e.key) > -1) {
        lastInput = performance.now()
        dir = (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') ? -1 : 1
        snapping = false
      }
    })
    on(window, 'touchmove', () => { lastInput = performance.now() + 600; snapping = false }, { passive: true })
  }
  function goTo(g) { ty = clamp(g, 0, 1) * maxY(); snapping = true; if (reduce) scrollTo(0, ty) }
  function scrollStep(now, dt) {
    if (reduce) return
    /* after the wheel rests inside a transition, finish it toward the next scene */
    if (!snapping && now - lastInput > 260 && Math.abs(ty - sy) < 2) {
      const q = sy / maxY()
      for (let z = 0; z < ZONES.length; z++) {
        if (q > ZONES[z][0] && q < ZONES[z][1]) {
          const rest = dir > 0 ? RESTS.filter((r) => r > q)[0] : RESTS.filter((r) => r < q).pop()
          if (rest !== undefined) { ty = rest * maxY(); snapping = true }
          break
        }
      }
    }
    const k = snapping ? Math.min(1, dt * 3.2) : Math.min(1, dt * 9)
    if (Math.abs(ty - sy) > .5) { sy += (ty - sy) * k; ownScroll = true; scrollTo(0, sy) }
    else if (snapping) { sy = ty; snapping = false; holdUntil = now + 550 }
  }

  const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden' }
  function stagger(list, enter, exit) {
    const n = list.length
    list.forEach((el, i) => {
      const l = sm(clamp(enter * (1 + .12 * n) - i * .12, 0, 1)) * (1 - sm(exit))
      el.style.opacity = l; el.style.transform = 'translateY(' + ((1 - l) * 22) + 'px)'
    })
  }

  /* ---- main loop ---- */
  let clock = 0, last = performance.now(), scrollProgress = 0, raf = 0
  function frameLoop(now) {
    raf = requestAnimationFrame(frameLoop)
    if (document.hidden) return
    const dt = Math.min((now - last) / 1000, .05); last = now; clock += dt
    scrollStep(now, dt)
    scrollProgress = reduce ? target : lerp(scrollProgress, target, Math.min(1, dt * 7))
    if (Math.abs(target - scrollProgress) < .00005) scrollProgress = target
    p = chapterPosition(scrollProgress)

    /* card shrink: 1 hero -> card -> back to full */
    const c = sm(seg(p, .20, .262)) * (1 - sm(seg(p, .452, .515)))
    const mobileCard = W < 800
    const insT = c * Hh * (mobileCard ? .2 : .2), insB = c * Hh * (mobileCard ? .26 : .22)
    const insX = c * W * (mobileCard ? .06 : .21)
    frame.style.clipPath = 'inset(' + insT + 'px ' + insX + 'px ' + insB + 'px ' + insX + 'px round ' + (c * 18) + 'px)'
    document.body.style.background = 'rgb(' + Math.round(lerp(7, 232, c)) + ',' + Math.round(lerp(7, 231, c)) + ',' + Math.round(lerp(7, 238, c)) + ')'
    pill.style.background = c > .5 ? 'rgba(40,40,44,.86)' : 'rgba(40,40,44,.72)'

    /* hero copy leaves */
    const hOut = reduce ? Number(scrollProgress >= .051) : sm(seg(scrollProgress, .018, .069))
    const heroO = 1 - hOut
    hello.style.opacity = heroO; hello.style.filter = 'blur(' + (hOut * 14) + 'px)'
    heroStats.style.opacity = heroO; heroStats.style.visibility = heroO > .01 ? 'visible' : 'hidden'
    s1.style.opacity = heroO; s1.style.filter = 'blur(' + (hOut * 10) + 'px)'; s1.style.visibility = heroO > .01 ? 'visible' : 'hidden'
    const ct = sm(seg(p, .235, .272)) * (1 - sm(seg(p, .425, .45)))
    cardTitle.style.opacity = ct
    glow.style.opacity = lerp(.18 + .55 * heroO, .65, c) * (1 - sm(seg(p, .5, .58))) + sm(seg(p, .93, .99)) * .9

    /* panels */
    const w2 = sm(seg(p, .275, .345)) * (1 - sm(seg(p, .425, .47)))
    const px = hasPtr ? mx : Math.sin(clock * .4) * .5, py = hasPtr ? my : Math.cos(clock * .3) * .3
    panels.forEach((el) => {
      const i = +el.dataset.i, dx = +el.dataset.dx, dy = +el.dataset.dy, d = +el.dataset.depth
      const l = sm(clamp(w2 * (1 + .16 * panels.length) - i * .16, 0, 1))
      el.style.opacity = l; el.style.visibility = l > .01 ? 'visible' : 'hidden'
      el.style.transform = 'translate(' + ((1 - l) * dx + px * 7 * d) + 'px,' + ((1 - l) * dy - py * 5 * d) + 'px)'
      el.style.filter = l < .995 ? 'blur(' + ((1 - l) * 10) + 'px)' : 'none'
    })
    const tl = Math.floor(sm(seg(p, .30, .40)) * TYPE.length)
    if (typed.dataset.n != tl) { typed.dataset.n = tl; typed.textContent = TYPE.slice(0, tl) }

    /* columns and close */
    const e3 = seg(p, .555, .625), x3 = seg(p, .715, .752)
    show(col3, e3 > 0 && x3 < 1 ? 1 : 0); stagger(col3i, e3, x3)
    const e4 = seg(p, .80, .865), x4 = seg(p, .915, .942)
    show(col4, e4 > 0 && x4 < 1 ? 1 : 0); stagger(col4i, e4, x4)
    const e5 = sm(seg(p, .945, .985))
    show(close, e5); close.style.transform = 'translateY(' + ((1 - e5) * 24) + 'px)'
    show(foot, sm(seg(p, .965, 1)))

    updateArtwork(scrollProgress, p, dt, reduce ? 0 : clock)
  }
  raf = requestAnimationFrame(frameLoop)

  return {
    /* jump to a place on the page; `chapter` is in the original chapter units (0.34 = Work, …) */
    goChapter(chapter) { lastInput = performance.now(); goTo(scrollPosition(chapter)) },
    nextResult() {
      const destination = scrollProgress < .051 ? .10 : scrollProgress < .151 ? .20 : scrollProgress < .251 ? .30 : scrollPosition(.36)
      lastInput = performance.now()
      goTo(destination)
    },
    destroy() {
      cancelAnimationFrame(raf)
      offs.forEach((off) => off())
      document.body.style.background = ''
      if (renderer) { geometry.dispose(); material.dispose(); renderer.dispose() }
    },
  }
}
