const display = pet.getContext('2d')
const tile = document.createElement('canvas')
tile.width = 52
tile.height = 24
const brush = tile.getContext('2d')
const still = () => settings.reduced || motion.matches
function sprite(detail, time) {
  const profile = detail.profile || profileFor('')
  const override = settings.assignments[profile.provider]
  brush.clearRect(0, 0, 52, 24)
  scene(
    brush,
    detail.state,
    still() ? 0 : time * settings.speed,
    override ? { ...profile, provider: override } : profile,
    detail,
    settings,
  )
  return tile
}

const showcase = [...Object.keys(activityNames), ...new Set(idleSequence), 'sleep', 'wake']
const models = [
  'Claude Sonnet Low',
  'Codex High',
  'Gemini Flash Minimal',
  'Grok Fast Medium',
  'Local Medium',
  'Claude Opus Max',
  'Gemini Pro High',
  'Claude Haiku Low',
  'Codex Mini Medium',
]
let demoStart,
  current,
  idleSince = 0,
  lastTyping = -Infinity,
  pointer = 0
let transition, transitionUntil = 0
let route,
  until = 0,
  last = 'idle',
  available = 0
const actors = new Map()
function demo(now) {
  demoStart ??= now
  const step = Math.floor(((now - demoStart) * settings.speed) / 2200)
  const name = demoChoice || showcase[step % showcase.length]
  const idle = idleSequence.includes(name) || ['wake', 'sleep'].includes(name)
  const state = idle ? 'idle' : ({
    night: 'thinking', overtime: 'command', paperwork: 'read', band: 'audio',
  })[name] || name
  const team = ['agent', 'briefing', 'merged', 'band'].includes(name)
  return {
    state,
    demoName: name,
    idleAction: idle ? name : undefined,
    profile: profileFor(models[demoChoice ? 0 : step % models.length]),
    context: name === 'paperwork' ? 99 : undefined,
    night: name === 'night' ? 3 : 0,
    startedAt: name === 'overtime' ? Date.now() - 16 * 60000 : undefined,
    children: team
      ? (name === 'band' ? ['audio', 'audio'] : ['read', 'test', 'debug']).map((state, i) => ({
          id: 'demo' + i,
          state,
          profile: profileFor(models[i + 1]),
        }))
      : [],
  }
}

const instruments = ['bandGuitar', 'bandDrums', 'bandKeys']
function bandParts(members) {
  const musicians = members.filter(person => person.state === 'audio')
  return new Map(musicians.length < 2 ? [] :
    musicians.map((person, i) => [person, instruments[i % instruments.length]]))
}

// Only decorate the drawing. Inspectors keep the underlying tool activity.
function canJoin(person) {
  return !['approval','question','offline','error','fail','ciFail','limit','conflict'].includes(person.state)
}
let briefingUntil = 0, mergeUntil = 0, parts = new Map()
function updateTeam(detail, now, entering) {
  const live = new Set()
  for (const child of detail.children.slice(0, 8)) {
    live.add(child.id)
    const prev = actors.get(child.id)
    if ((!prev || prev.left) && !entering && !still() && !settings.demo) briefingUntil = now + 1050
    actors.set(child.id, { child, joined: prev?.left ? now : (prev?.joined ?? now) })
  }
  for (const [id, actor] of actors) {
    if (live.has(id)) continue
    const result = detail.completedChildren?.find((c) => c.id === id)
    if ((!result && (!settings.demo || demoChoice)) || still()) {
      actors.delete(id)
      continue
    }
    actor.left ??= now
    actor.outcome = result?.state ?? (id === 'demo2' ? 'fail' : 'pass')
    if (now - actor.left >= 1850) actors.delete(id)
  }
  const members = [detail, ...detail.children.slice(0, 8)]
  parts = bandParts(members)
  if (settings.demo) mergeUntil = 0
  if (members.some(person => person.state === 'merged')) mergeUntil = now + 1800
}

// Keep the whole instrument or tool in view when two agents share a desk.
// Plain characters still use the original close crop at small sizes.
function drawCompact(ctx, detail, time, x, y, width) {
  const image = sprite(detail, time)
  if (width === 52 || nativeStates.has(detail.state)) {
    ctx.drawImage(image, 0, 0, width, 24, x, y, width, 24)
  } else {
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(image, x, y + 24 - width / 2, width, width / 2)
  }
}

function paintTeam(now) {
  if (!current || !pet.isConnected) return
  const frozen = still()
  const elapsed = (now - idleSince) * settings.speed
  const walking =
    current.state === 'idle' &&
    !actors.size &&
    !frozen &&
    (current.idleAction === 'walk' || (!settings.demo && elapsed >= 25000 && elapsed < 30000))
  const distance = Math.min(260, Math.max(0, available - pet.width * 2 * settings.size - 30))
  const step = settings.demo
    ? (((now - demoStart) * settings.speed) % 2200) / 2200
    : (elapsed - 25000) / 5000
  pet.style.left = 18 + (walking ? Math.round(distance * Math.sin(step * Math.PI) ** 2) : 0) + 'px'
  display.clearRect(0, 0, pet.width, 24)
  const celebrating = [...actors.values()].some((a) => a.left && a.outcome === 'pass' && now - a.left > 650)
  const merging = now < mergeUntil
  const briefing = !frozen && now < briefingUntil && current.children.length
  let state = parts.get(current) ?? current.state
  if (canJoin(current)) {
    if (merging) state = 'merged'
    else if (briefing) state = 'briefing'
    else if (celebrating && !parts.has(current)) state = 'done'
    else if (current.waiting && current.state === 'thinking') state = 'waiting'
  }
  display.drawImage(
    sprite({ ...current, state, mouseX: pointer, typing: now - lastTyping < 1200, idleMs: elapsed }, now),
    0,
    0,
  )
  for (const actor of actors.values()) {
    if (actor.x == null) continue
    const { child, x, left, joined, width } = actor
    const age = now - (left || joined)
    const travel = frozen ? 0 : left ? Math.max(0, (age - 1200) / 600) : Math.max(0, 1 - age / 750)
    const offset = Math.round(travel * width)
    display.save()
    display.beginPath()
    display.rect(x, 0, width, 24)
    display.clip()
    display.translate(x + (left ? offset : -offset), travel && !frozen ? -Math.round(Math.abs(Math.sin(age / 80)) * 2) : 0)
    if (child.profile || parts.has(child)) {
      const pose = left ? actor.outcome : merging && canJoin(child) ? 'merged' : parts.get(child) ?? child.state
      drawCompact(display, { ...child, state:pose }, now, 0, 0, width)
    } else {
      display.fillStyle = pink
      display.fillRect(1, 15, 9, 8)
      display.fillStyle = ink
      for (const eye of [3, 7]) display.fillRect(eye, 17, 1, 2)
    }
    if (left && age > 700) {
      display.fillStyle = light
      display.fillRect(20, 11 + Math.round(Math.sin(age / 80) * 2), 3, 4)
    }
    display.restore()
    if (!frozen && age < 800) {
      const progress = left ? 1 - age / 800 : age / 800
      const px = Math.round(16 + (x - 8) * progress),
        py = 6 - Math.round(5 * Math.sin(progress * Math.PI))
      display.fillStyle = light
      display.fillRect(px, py, 7, 5)
      display.fillRect(px + 2, py + 1, 4, 2)
      display.fillStyle = left ? ink : mint
      display.fillRect(px + 1, py + 3, left ? 5 : 2, 1)
    }
  }
}

function refresh() {
  if (document.hidden) return
  const form = document.querySelector('[data-chat-composer-form]')
  const anchor = form?.closest('[data-chat-composer-stack]') ?? form
  if (pet.parentElement && pet.parentElement !== anchor) {
    pet.parentElement.removeAttribute('data-busy-agents-anchor')
    pet.parentElement.style.removeProperty('--busy-space')
    pet.remove()
  }
  const rect = anchor?.getBoundingClientRect()
  if (!rect || rect.width < 200 || rect.top < 0) {
    anchor?.removeAttribute('data-busy-agents-anchor')
    pet.remove()
    current = null
    actors.clear()
    return
  }
  const now = performance.now()
  const selected = document.querySelector('[data-thread-item] [data-sidebar-row][aria-current="page"]')
  const thread = threadFor(form, 'activeThread')
  if (!settings.demo) demoStart = undefined
  const key = location.href + '|' + thread?.id + '|' + (settings.demo ? demoChoice || 'cycle' : 'live')
  const entering = key !== route
  if (entering) {
    actors.clear()
    briefingUntil = mergeUntil = 0
    until = 0
    last = 'idle'
    transitionUntil = 0
    idleSince = now
    route = key
  }
  const next = settings.demo
    ? demo(now)
    : { ...signals(form, anchor, thread, selected), profile: identity(form) }
  if (!settings.demo) {
    const picker = form.querySelector('[data-chat-provider-model-picker]')
    next.modelName = thread?.modelSelection?.model || picker?.getAttribute('aria-label')?.split(',')[0]
  }
  // Only fill a thinking pause. Fresh work and blocking cards take priority.
  if (!settings.demo && !entering && next.state === 'thinking') {
    if (last === 'question' || (current?.modelName && next.modelName && current.modelName !== next.modelName)) {
      transition = last === 'question' ? 'clarified' : 'modelSwitch'
      transitionUntil = now + 1300
    }
    if (now < transitionUntil) next.state = transition
  } else transitionUntil = 0
  if (next.state !== 'idle') {
    until = 0
    idleSince = now
  } else if (!['idle','interrupted','longDone','error','denied','timeout','unavailable','repeatedFail','fail','ciFail'].includes(last) && !settings.demo) until = now + 1450
  last = next.state
  current = next
  if (now < until) current.state = 'done'
  updateTeam(current, now, entering)
  cue(current.state)
  if (
    !settings.idle &&
    !settings.demo &&
    current.state === 'idle' &&
    !actors.size &&
    now - lastTyping > 1200
  ) {
    anchor.removeAttribute('data-busy-agents-anchor')
    pet.remove()
    return
  }
  available = rect.width
  const hasSprite = actor => actor.child.profile || parts.has(actor.child)
  const team = [...actors.values()]
  let width = (team.some(hasSprite) && !still()) || parts.has(current) ? 52 : 44
  let remaining = team.reduce((sum, actor) => sum + (hasSprite(actor) ? 24 : 12), 0)
  for (const actor of team) {
    const space = (available - 18) / (2 * settings.size) - width
    remaining -= hasSprite(actor) ? 24 : 12
    actor.width = hasSprite(actor) ? (!still() && space >= 52 + remaining ? 52 : 24) : 12
    actor.x = space >= actor.width ? width : null
    if (actor.x !== null) width += actor.width
  }
  width = Math.max(52, width)
  if (pet.width !== width) pet.width = width
  pet.style.width = width * 2 * settings.size + 'px'
  pet.style.height = 48 * settings.size + 'px'
  anchor.style.setProperty('--busy-space', 16 + 48 * settings.size + 'px')
  if (pet.parentNode !== anchor) {
    anchor.setAttribute('data-busy-agents-anchor', '')
    anchor.append(pet)
  }
  pet.dataset.busyAgents = current.state
  for (const [key, value] of Object.entries(current.profile))
    if (pet.dataset[key] !== value) pet.dataset[key] = value
  paintTeam(now)
}
document.addEventListener(
  'pointermove',
  (e) => {
    pointer = Math.sign(e.clientX - pet.getBoundingClientRect().left - 22)
  },
  { passive: true },
)
document.addEventListener(
  'input',
  (e) => {
    if (e.target.closest?.('[data-chat-composer-form]')) {
      lastTyping = idleSince = performance.now()
    }
  },
  true,
)
pet.onclick = (e) => {
  e.stopPropagation()
  const x = e.offsetX / (2 * settings.size)
  const actor = [...actors.values()].find((a) => a.x != null && x >= a.x && x < a.x + a.width)
  if (actor && openChild(actor.child)) return
  showDetails(pet, () => current)
}
pet.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    e.stopPropagation()
    showDetails(pet, () => current)
  }
}

const icons = new Map()
function sidebar() {
  if (document.hidden) return
  const entries = [],
    live = new Set()
  const now = performance.now()
  for (const row of document.querySelectorAll('[data-thread-item] [data-sidebar-row]')) {
    const title = row.querySelector('span.text-start.text-sm')
    if (!title) continue
    if (!settings.sidebar && !settings.office) break
    const selected = row.matches('[aria-current="page"]') && current && !settings.demo
    const thread = threadFor(row, 'thread')
    let detail = backgroundSignals(row, title, thread)
    if (selected && last !== 'idle') detail = current
    else if (selected && current.children.length) detail = { ...current, state: 'agent' }
    if (detail.state === 'idle') continue
    entries.push({ row, detail, title, thread })
    const bounds = row.getBoundingClientRect()
    if (
      !settings.sidebar ||
      !bounds.width ||
      !bounds.height ||
      bounds.bottom < 0 ||
      bounds.top > innerHeight
    )
      continue
    live.add(row)
    let icon = icons.get(row)
    if (!icon) {
      icon = document.createElement('canvas')
      icon.setAttribute('aria-hidden', 'true')
      icon.width = 52
      icon.height = 24
      icon.style.cssText =
        'pointer-events:none;flex:none;margin-left:auto;align-self:center;width:39px;height:18px;image-rendering:pixelated'
      icons.set(row, icon)
    }
    const line = title.parentElement
    if (line.lastElementChild !== icon) line.append(icon)
    icon.dataset.busySidebar = detail.state
    icon.dataset.provider = detail.profile.provider
    const target = icon.getContext('2d')
    target.clearRect(0, 0, 52, 24)
    target.drawImage(sprite(detail, now), 0, 0)
  }
  for (const [row, icon] of icons)
    if (!live.has(row)) {
      icon.remove()
      icons.delete(row)
    }
  syncOffice(entries)
  drawOffice(still() ? 0 : now)
}
// Repaint the frozen pose immediately, before the animation timer is skipped.
motion.addEventListener('change', () => {
  refresh()
  sidebar()
})
refresh()
sidebar()
setInterval(refresh, 180)
// Avoid sampling only even frames of the 150 ms sprite beat.
setInterval(sidebar, 250)
setInterval(() => {
  if (!document.hidden && !still()) paintTeam(performance.now())
}, 80)
