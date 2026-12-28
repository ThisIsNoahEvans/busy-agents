// Use the same project identity as the T3 row, including the environment.
function projectDesk(row, title, thread) {
  let props
  for (let node = currentFiber(row); node; node = node.return) {
    if (node.memoizedProps?.thread === thread && thread) {
      props = node.memoizedProps
      break
    }
  }
  const project = props?.project
  const id = thread?.projectId ?? project?.id
  const env = thread?.environmentId ?? project?.environmentId
  const name = props?.projectDisplayName || project?.title || 'Unassigned'
  const key = id == null ? row.closest('[data-thread-item]')?.dataset.threadItem || row : JSON.stringify([env, id])
  const badge = project?.projectIcon
  const image = row.querySelector('img.object-contain[alt=""]')
  const svg = badge?.kind === 'lucide' && row.querySelector('span.size-4[aria-hidden] > svg')
  return {
    key,
    name,
    env: props?.environmentLabel,
    icon: badge?.emoji || badge?.text || name.slice(0, 1).toUpperCase(),
    image: image?.currentSrc || image?.src,
    svg,
    title: thread?.title || title.firstChild?.textContent || 'Thread',
  }
}

const office = document.createElement('li')
office.dataset.busyOffice = ''
office.style.cssText = 'list-style:none;margin:2px 8px 8px;min-width:0;flex:none'
const room = document.createElement('div')
office.append(room)
const interior = room.attachShadow({ mode: 'open' })
interior.innerHTML = `<style>
:host{display:block;border-radius:9px;overflow:hidden;background:#24213c;color:#eee;font:12px system-ui}
canvas{width:100%;display:block;image-rendering:pixelated}
header{display:flex;align-items:center;gap:5px;background:#19182b;padding:5px 8px;font:600 11px system-ui}
strong{margin-right:auto}span{color:#b8b3d6;font-variant-numeric:tabular-nums}
button{background:transparent;color:inherit;border:0;cursor:pointer;font:inherit;padding:2px 5px}
button:disabled{cursor:default}
button:enabled:hover,button:focus-visible{background:#ffffff16;outline:1px solid #ae9ae0;outline-offset:-1px;border-radius:5px}
section{position:relative}
nav{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);position:absolute;inset:18.333% 0 0}
nav button{position:relative;min-width:0;padding:0}
nav b{position:absolute;bottom:1%;left:4%;width:92%;font:550 clamp(9px,3.8cqw,13px)/1.3 system-ui;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
nav i,nav em{position:absolute;top:3%;left:7%;display:grid;place-items:center;background:#19182b;border-radius:4px;font:650 10px system-ui;min-width:16px;height:16px}
nav em{left:auto;right:7%;padding:0 3px;color:#85efd2}
i img,i svg{width:14px;height:14px;object-fit:contain}
section{container-type:inline-size}
</style><header><strong>Office</strong><span></span><button aria-label="Previous floor">‹</button><button aria-label="Next floor">›</button></header>
<section><canvas width="180" height="180" aria-hidden="true"></canvas><nav aria-label="Working projects"></nav></section>`
const floor = interior.querySelector('canvas').getContext('2d')
const desks = interior.querySelector('nav')
const arrows = [...interior.querySelectorAll('header button')]
let projects = [],
  floorIndex = 0,
  activeDesk,
  hideTimer
const pageSize = 9
const deskAt = (i) => projects[floorIndex * pageSize + i]
function badgeFor(project) {
  const badge = document.createElement('i')
  badge.setAttribute('aria-hidden', 'true')
  badge.textContent = project.icon
  if (project.image) {
    const img = document.createElement('img')
    img.alt = ''
    img.onerror = () => img.replaceWith(project.icon)
    img.src = project.image
    badge.replaceChildren(img)
  } else if (project.svg) {
    const copy = project.svg.cloneNode(true)
    copy.style.color = getComputedStyle(project.svg).color
    badge.replaceChildren(copy)
  }
  return badge
}

// The top layer keeps the inspector outside the scrolling shelf's clipping area.
const card = document.createElement('div')
card.setAttribute('popover', 'manual')
card.dataset.busyProject = ''
card.style.cssText =
  'position:fixed;inset:auto;margin:0;width:min(344px,calc(100vw - 20px));max-height:calc(100dvh - 20px);padding:0;overflow:auto;overscroll-behavior:contain;border:1px solid #464458;border-radius:13px;background:#1c1b29;color:#faf9ff;box-shadow:0 14px 40px #0006'
const panel = card.attachShadow({ mode: 'open' })
panel.innerHTML = `<style>
header{position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:14px;background:#242337;border-bottom:1px solid #39384a;font:650 15px system-ui;overflow-wrap:anywhere}
i{font:600 17px system-ui;display:grid;place-items:center;border-radius:7px;width:30px;height:30px;background:#38364d;flex:none}
img,svg{width:22px;height:22px}
small{display:block;font:12px/1.45 system-ui;color:#bcbacb;margin-top:3px}
button{display:flex;align-items:center;gap:10px;width:100%;padding:12px 14px;text-align:left;background:none;border:0;border-bottom:1px solid #323143;color:inherit;font:550 13px/1.4 system-ui;overflow-wrap:anywhere;cursor:pointer}
button:hover,button:focus-visible{background:#343148;outline-offset:-2px}
canvas{width:52px;height:24px;image-rendering:pixelated;flex:none}
b{font-weight:600;color:#82e9cb}
</style><header></header><div></div>`
const list = panel.querySelector('div')
let switchTimer
function closeDesk() {
  clearTimeout(switchTimer)
  clearTimeout(hideTimer)
  activeDesk = undefined
  if (card.isConnected) {
    card.hidePopover()
    card.remove()
  }
}
function leaveDesk() {
  clearTimeout(switchTimer)
  clearTimeout(hideTimer)
  hideTimer = setTimeout(closeDesk, 320)
}
card.onpointerenter = () => {
  clearTimeout(switchTimer)
  clearTimeout(hideTimer)
}
card.onpointerleave = leaveDesk
card.onfocusin = () => clearTimeout(hideTimer)
card.onfocusout = () => {
  if (!panel.activeElement) leaveDesk()
}
card.onkeydown = (e) => {
  if (e.key === 'Escape') {
    activeDesk?.button.focus()
    closeDesk()
    e.stopPropagation()
  }
}
function updateCard() {
  if (!activeDesk) return
  const { button, key } = activeDesk
  const project = button.project
  if (project?.key !== key || !button.isConnected) return closeDesk()
  const { members } = project
  const heading = panel.querySelector('header')
  const summary = [project.env, members.length + ' active thread' + (members.length === 1 ? '' : 's')]
    .filter(Boolean)
    .join(' · ')
  if (activeDesk.heading !== summary + project.name) {
    const name = document.createElement('div'),
      meta = document.createElement('small')
    meta.textContent = summary
    name.append(project.name, meta)
    heading.replaceChildren(badgeFor(project), name)
    activeDesk.heading = summary + project.name
  }
  const remaining = new Map(Array.from(list.children, action => [action.threadKey, action]))
  members.forEach(({ row, detail, title, thread }) => {
    const threadKey = thread?.id ?? row
    let action = remaining.get(threadKey)
    remaining.delete(threadKey)
    if (!action) {
      action = document.createElement('button')
      action.innerHTML =
        '<canvas width="52" height="24" aria-hidden="true"></canvas><div><span></span><small><b></b> · <span></span></small></div>'
      action.threadKey = threadKey
      list.append(action)
    }
    action.onclick = () => {
      closeDesk()
      row.click()
    }
    const { provider, model, effort } = detail.profile
    const values = [
      title,
      activityLabel(detail.state),
      [
        detail.modelName ||
          thread?.modelSelection?.model ||
          [avatars[provider], model !== 'standard' && model].filter(Boolean).join(' '),
        effort,
      ]
        .filter(Boolean)
        .join(' · '),
    ]
    action.querySelectorAll('span,b').forEach((el, i) => {
      if (el.textContent !== values[i]) el.textContent = values[i]
    })
    const ctx = action.firstChild.getContext('2d')
    ctx.clearRect(0, 0, 52, 24)
    ctx.drawImage(sprite(detail, performance.now()), 0, 0)
  })
  for (const action of remaining.values()) action.remove()
  const rect = button.getBoundingClientRect()
  const edge = office.getBoundingClientRect()
  const x =
    edge.right + card.offsetWidth + 16 < innerWidth
      ? edge.right + 6
      : edge.left > card.offsetWidth + 16
        ? edge.left - card.offsetWidth - 6
        : rect.right + card.offsetWidth + 16 < innerWidth
          ? rect.right + 6
          : rect.left - card.offsetWidth - 6
  card.style.left = Math.max(8, x) + 'px'
  card.style.top = Math.max(8, Math.min(rect.top - 12, innerHeight - card.offsetHeight - 10)) + 'px'
}
document.addEventListener(
  'pointerdown',
  (event) => {
    if (
      activeDesk &&
      !event.composedPath().includes(card) &&
      !event.composedPath().includes(activeDesk.button)
    )
      closeDesk()
  },
  true,
)
function showDesk(button) {
  clearTimeout(switchTimer)
  if (!button.project) return
  clearTimeout(hideTimer)
  activeDesk = { key: button.project.key, button }
  if (!card.isConnected) {
    document.body.append(card)
    card.showPopover()
  }
  card.scrollTop = 0
  updateCard()
}
for (let i = 0; i < pageSize; i++) {
  const button = document.createElement('button')
  button.onfocus = () => showDesk(button)
  button.onpointerenter = () => {
    if (!button.project) return
    clearTimeout(hideTimer)
    clearTimeout(switchTimer)
    // Give the pointer time to cross adjacent desks on its way to the card.
    if (activeDesk) switchTimer = setTimeout(() => showDesk(button), 250)
    else showDesk(button)
  }
  button.onpointerleave = button.onblur = leaveDesk
  button.onkeydown = (e) => {
    if (e.key === 'Escape') closeDesk()
  }
  button.onclick = () => {
    if (button.project.members.length === 1) {
      closeDesk()
      button.project.members[0].row.click()
    } else {
      showDesk(button)
      list.firstChild.focus({ preventScroll: true })
    }
  }
  desks.append(button)
}
arrows.forEach(
  (button, i) =>
    (button.onclick = () => {
      closeDesk()
      const pages = Math.ceil(projects.length / pageSize)
      floorIndex = (floorIndex + pages + (i ? 1 : -1)) % pages
      seat()
      drawOffice(still() ? 0 : performance.now())
    }),
)
function seat() {
  const pages = Math.ceil(projects.length / pageSize)
  floorIndex = Math.min(floorIndex, pages - 1)
  const total = projects.reduce((sum, p) => sum + (p?.members.length ?? 0), 0)
  const label = total + ' active' + (pages > 1 ? ' · Floor ' + (floorIndex + 1) + ' / ' + pages : '')
  const count = interior.querySelector('span')
  if (count.textContent !== label) count.textContent = label
  for (const button of arrows) button.hidden = pages < 2
  Array.from(desks.children).forEach((button, i) => {
    const p = deskAt(i)
    button.project = p
    const name = p ? p.name + ' · ' + p.members.length + ' active' : 'Empty desk'
    const signature = JSON.stringify([p?.name, p?.icon, p?.image, p?.svg?.outerHTML])
    if (button.getAttribute('aria-label') !== name) button.setAttribute('aria-label', name)
    if (signature !== button.signature) {
      button.signature = signature
      button.disabled = !p
      button.replaceChildren()
      if (p) {
        const title = document.createElement('b')
        title.textContent = p.name
        button.append(badgeFor(p), title)
      }
    }
    if (!p) return
    const number = button.querySelector('em')
    if (p.members.length < 2) number?.remove()
    else {
      const counter = number || document.createElement('em')
      const text = '×' + p.members.length
      if (counter.textContent !== text) counter.textContent = text
      if (!number) button.append(counter)
    }
  })
  updateCard()
}
// T3 can replace the Working list between sidebar polls. Restore the painted
// canvas before the next frame, without rebuilding desks or their hover card.
let officeHeader, emptySince
function mountOffice(header) {
  officeHeader = header
  if (!header || header.nextElementSibling === office) return
  if (office.isConnected && header.parentNode.moveBefore)
    header.parentNode.moveBefore(office, header.nextSibling)
  else header.after(office)
}
const officeObserver = new MutationObserver(() => {
  if (officeHeader?.isConnected && officeHeader.nextElementSibling === office) return
  mountOffice(document.querySelector('[data-testid="sidebar-working-header"]'))
})
function syncOffice(entries) {
  const header = document.querySelector('[data-testid="sidebar-working-header"]')
  const groups = new Map()
  if (settings.office && header && !header.querySelector('[aria-expanded="false"]')) {
    for (const entry of entries) {
      if (!entry.row.closest('[data-sidebar-section="working"]')) continue
      const p = projectDesk(entry.row, entry.title, entry.thread)
      if (!groups.has(p.key)) groups.set(p.key, { ...p, members: [] })
      groups.get(p.key).members.push({ ...entry, title: p.title })
    }
  }
  // Allow two missed samples during a refresh. Explicit collapse still wins.
  if (!groups.size && projects.length && settings.office && !header?.querySelector('[aria-expanded="false"]')) {
    emptySince ??= performance.now()
    if (performance.now() - emptySince < 600) return
  }
  emptySince = undefined
  // Keep the visible floor when a trailing floor disappears. Only displaced
  // projects and new arrivals need a vacancy, even if T3 reordered every row.
  const capacity = Math.ceil(groups.size / pageSize) * pageSize
  if (capacity && floorIndex * pageSize >= capacity) {
    const visible = projects.slice(floorIndex * pageSize, (floorIndex + 1) * pageSize)
    visible.forEach((project, i) => {
      if (project && groups.has(project.key)) projects[capacity - pageSize + i] = project
    })
    floorIndex = capacity / pageSize - 1
  }
  const slots = Array(capacity).fill(null)
  for (const [index, previous] of projects.entries()) {
    if (!previous) continue
    const group = groups.get(previous.key)
    if (!group) continue
    const order = new Map(previous.members.map((entry, i) => [entry.thread?.id ?? entry.row, i]))
    const rank = (entry) => order.get(entry.thread?.id ?? entry.row) ?? Infinity
    group.members.sort((a, b) => rank(a) - rank(b))
    group.nextRotation = previous.nextRotation
    group.lead = previous.lead
    if (index < capacity) {
      slots[index] = group
      groups.delete(previous.key)
    }
  }
  let vacancy = 0
  for (const group of groups.values()) {
    while (slots[vacancy]) vacancy++
    slots[vacancy++] = group
  }
  projects = slots
  if (!projects.length) {
    floorIndex = 0
    closeDesk()
    officeObserver.disconnect()
    officeHeader = null
    office.remove()
    return
  }
  if (!officeHeader) officeObserver.observe(document.body, { childList:true, subtree:true })
  mountOffice(header)
  seat()
}
// Only connect desks for explicit parent/child links on the visible floor.
// Environment IDs keep threads from different runtimes separate.
function floorCast() {
  const entries = projects.slice(floorIndex * pageSize, (floorIndex + 1) * pageSize)
    .flatMap((group, desk) => group ? group.members.map(({thread, detail}) => ({
      thread, detail, desk,
    })) : [])
  const key = (env, id) => JSON.stringify([env, id])
  const byThread = new Map()
  for (const entry of entries) {
    const {thread} = entry
    if (thread?.id != null) byThread.set(key(thread.environmentId, thread.id), entry)
  }
  const poses = bandParts(entries.map(entry => entry.detail))
  const links = []
  for (const {thread, detail, desk} of entries) {
    const team = [detail]
    for (const child of detail.children ?? []) {
      team.push(child)
      if (child.threadId == null) continue
      const helper = byThread.get(key(child.environmentId ?? thread?.environmentId, child.threadId))
      if (helper) {
        team.push(helper.detail)
        links.push([desk, helper.desk])
      }
    }
    if (team.some(person => person.state === 'merged')) {
      for (const person of team) if (canJoin(person)) poses.set(person, 'merged')
    }
  }
  return { poses, links }
}

let launchStart, launching = false
function officeEvents(r, time, links) {
  const success = detail => detail?.state === 'deployed' || detail?.children?.some(child => child.state === 'deployed')
  const deployed = !!success(current) || projects.some(group => group?.members.some(entry => success(entry.detail)))
  if (deployed && !launching) launchStart = performance.now()
  launching = deployed
  const age = (performance.now() - launchStart) * settings.speed
  if (age < 3300) {
    // Rocket crosses the skyline, clear of project badges and desk labels.
    const t = time ? age / 3300 : 0.5
    const x = Math.round(196 * t) - 12, y = 20 - Math.round(13 * Math.sin(t * Math.PI))
    r(x - 7, y + 2, 8, 3, pink)
    r(x - 4, y + 3, 5, 1, gold)
    r(x, y, 4, 7, pink)
    r(x + 2, y + 1, 9, 5, light)
    r(x + 6, y + 2, 3, 3, '#6885cf')
    r(x + 11, y + 2, 2, 3, pink)
    r(x + 13, y + 3, 1, 1, pink)
  }
  if (!links.length || !time) return
  const turn = time * settings.speed / 3600
  const t = (turn % 1) * 1.8
  if (t > 1) return
  let [from, to] = links[Math.floor(turn) % links.length]
  if (Math.floor(turn / links.length) % 2) [from, to] = [to, from]
  const x = Math.round(14 + 60 * ((from % 3) * (1 - t) + (to % 3) * t) + (from === to ? 25 * t : 0))
  const y = Math.round(48 + 49 * (Math.floor(from / 3) * (1 - t) + Math.floor(to / 3) * t) - 13 * Math.sin(t * Math.PI))
  r(x - 1, y - 1, 10, 9, ink)
  r(x, y, 8, 7, light)
  r(x + 1, y + 1, 6, 1, pink)
  r(x + 1, y + 3, 5, 1, ink)
  r(x + 1, y + 5, 3, 1, ink)
}

function drawOffice(time) {
  if (!office.isConnected) return
  const r = (x, y, w, h, c) => {
    floor.fillStyle = c
    floor.fillRect(x, y, w, h)
  }
  const { poses, links } = floorCast()
  const night = nightShift(new Date().getHours())
  const tick = Math.floor(time / 350)
  r(0, 0, 180, 180, '#302d50')
  // Skyline with three panes, distant stars and a train.
  r(32, 3, 116, 30, '#181a33')
  const sky = night ? ['#191936','#272650','#363463','#474576'] : ['#464684','#625b9f','#a476a3','#ed9c88']
  for (let i = 0; i < 4; i++) r(34, 5 + 6 * i, 112, 6, sky[i])
  for (let i = 0; i < 13; i++) r(36 + ((i * 41) % 108), 6 + (i % 6), 1, 1, '#ffeab7')
  r(117, 7, 6, 6, '#ffe7a4')
  if (night) r(119, 6, 5, 5, sky[0])
  for (let i = 0; i < 16; i++) {
    const h = 5 + ((i * 11) % 12)
    r(34 + 7 * i, 30 - h, 7, h, '#282b52')
    for (let j = 0; j < h - 3; j += 4) r(36 + 7 * i, 32 - h + j, 2, 1, (i + j) % 3 ? '#64688c' : '#ffc582')
  }
  r(35 + (tick % 93), 25, 17, 2, '#c5bde9')
  for (const x of [69, 108]) r(x, 4, 2, 27, '#181a33')
  r(30, 31, 120, 2, '#746389')
  // Bookcase, trailing plant and clock.
  for (let i = 0; i < 6; i++) r(4 + i * 4, 6 + (i % 3) * 2, 3, 10 - (i % 3) * 2, [mint, pink, gold][i % 3])
  r(2, 16, 28, 2, '#ac785c')
  r(9, 24, 7, 7, '#bf725e')
  for (let i = 0; i < 4; i++) r(5 + 3 * i, 22 - (i % 2) * 3, 6, 4, i % 2 ? '#58c399' : '#379586')
  r(158, 5, 12, 12, ink)
  r(159, 6, 10, 10, '#fff1ce')
  r(163, 8, 1, 4, ink)
  r(163, 11, 4, 1, ink)
  for (let i = 0; i < 9; i++) {
    const x = 60 * (i % 3) + 4,
      y = 33 + 49 * Math.floor(i / 3),
      group = deskAt(i)
    r(x - 4, y, 60, 49, '#272541')
    r(x - 4, y + 34, 60, 15, '#19192c')
    r(x + 2, y + 28, 4, 9, '#60485b')
    r(x + 46, y + 28, 4, 9, '#60485b')
    r(x, y + 28, 52, 3, '#cd916b')
    r(x, y + 31, 52, 2, '#895763')
    if (group) {
      const members = group.members
      // A membership change must not reset the rotation of unrelated desks.
      const identity = (entry) => entry.thread?.id ?? entry.row
      let offset = Math.max(0, members.findIndex(entry => identity(entry) === group.lead))
      if (members.length > 2 && time) {
        group.nextRotation ??= time + 3000 + i * 330
        if (time >= group.nextRotation) {
          offset = (offset + 1) % members.length
          group.nextRotation = time + 3000
        }
      }
      group.lead = identity(members[offset])
      for (let j = 0; j < Math.min(2, members.length); j++) {
        const { detail } = members[(offset + j) % members.length]
        const pose = poses.get(detail)
        const tile = sprite(pose ? { ...detail, state: pose } : detail, time)
        if (members.length === 1) floor.drawImage(tile, x + 4, y + 4)
        else if (instruments.includes(pose)) floor.drawImage(tile, x + 26 * j, y + 15, 26, 13)
        else floor.drawImage(tile, 0, 0, 24, 24, x + 2 + j * 25, y + 4, 24, 24)
      }
      if (night) {
        r(x + 50, y + 16, 1, 12, '#c59974')
        r(x + 48, y + 14, 5, 3, gold)
        r(x + 47, y + 17, 7, 2, '#fff1ce')
        r(x + 47, y + 27, 7, 1, gold)
      }
    } else {
      r(x + 15, y + 15, 20, 12, ink)
      r(x + 17, y + 17, 16, 8, '#494365')
      r(x + 19, y + 27, 12, 1, ink)
    }
  }
  officeEvents(r, time, links)
}
