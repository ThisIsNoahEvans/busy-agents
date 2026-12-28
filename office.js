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
:host{display:block;border-radius:9px;overflow:hidden;background:#202335;color:#efedf7;font:12px system-ui}
canvas{width:100%;display:block;image-rendering:pixelated}
header{display:flex;align-items:center;gap:4px;background:#191b2b;padding:4px 8px;font:600 11px system-ui;min-height:22px}
strong{margin-right:auto}span{color:#bcbdd1;font-weight:450;font-variant-numeric:tabular-nums}
button{background:transparent;color:inherit;border:0;cursor:pointer;font:inherit;padding:0;min-width:22px;font-size:16px}
button:disabled{cursor:default}
button:enabled:hover,button:focus-visible{background:#ffffff0c;border-radius:5px}
button:focus-visible{outline:2px solid #bcb5ff;outline-offset:-2px}
section{position:relative;container-type:inline-size}
nav{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);position:absolute;inset:11.7647% 0 0}
nav button{display:flex;justify-content:center;align-items:center;gap:3px;min-width:0;padding:49% 5% 0;color:#d2d3e4;font:500 clamp(9px,3.65cqw,12px)/1.2 system-ui}
nav b{font-weight:inherit;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
nav i,nav em{font:inherit;flex:none}
nav em{color:#9dcfc9;font-variant-numeric:tabular-nums}
i img,i svg{display:block;width:1.1em;height:1.1em;object-fit:contain}
</style><header><strong>Office</strong><span></span><button aria-label="Previous floor">‹</button><button aria-label="Next floor">›</button></header>
<section><canvas width="228" height="204" aria-hidden="true"></canvas><nav aria-label="Working projects"></nav></section>`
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
    const x = Math.round(250 * t) - 12, y = 15 - Math.round(10 * Math.sin(t * Math.PI))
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
  const x = Math.round(30 + 76 * ((from % 3) * (1 - t) + (to % 3) * t) + (from === to ? 25 * t : 0))
  const y = Math.round(34 + 60 * (Math.floor(from / 3) * (1 - t) + Math.floor(to / 3) * t) - 13 * Math.sin(t * Math.PI))
  r(x - 1, y - 1, 10, 9, ink)
  r(x, y, 8, 7, light)
  r(x + 1, y + 1, 6, 1, pink)
  r(x + 1, y + 3, 5, 1, ink)
  r(x + 1, y + 5, 3, 1, ink)
}

// Each desk has a dedicated left shelf, clear of the full 52px action sprite.
function deskProp(r, x, y, kind) {
  const paper = '#eee2ca'
  if (kind === 'books') {
    for (const [i, color] of ['#679f9b', '#c48074', '#9695c8'].entries()) {
      const left = x + (i % 2) * 2
      const top = y - 4 * (i + 1)
      r(left, top, 12, 4, color)
      r(left + 3, top + 1, 9, 2, paper)
    }
  } else if (kind === 'plans') {
    r(x, y - 11, 14, 11, '#557ba4')
    r(x, y - 12, 2, 12, '#b3d6e0')
    r(x + 12, y - 12, 2, 12, '#b3d6e0')
    r(x + 4, y - 9, 6, 6, '#cee5df')
    r(x + 5, y - 8, 4, 4, '#557ba4')
    r(x + 7, y - 8, 1, 2, '#cee5df')
  } else if (kind === 'papers') {
    for (let i = 0; i < 3; i++) {
      r(x + i % 2, y - 4 - i * 3, 13, 4, '#9c99b1')
      r(x + i % 2, y - 4 - i * 3, 13, 3, paper)
    }
    r(x + 2, y - 9, 6, 1, '#8d8999')
    r(x + 9, y - 10, 3, 4, '#e9a872')
  } else if (kind === 'delivery') {
    r(x, y - 11, 14, 11, '#bd8055')
    r(x, y - 11, 14, 3, '#edb674')
    r(x + 5, y - 11, 4, 6, '#f6d9a2')
    r(x + 2, y - 4, 4, 3, paper)
  }
}

function drawOffice(time) {
  if (!office.isConnected) return
  const r = (x, y, w, h, c) => {
    floor.fillStyle = c
    floor.fillRect(x, y, w, h)
  }
  const { poses, links } = floorCast()
  const night = nightShift(new Date().getHours())
  // One wide clerestory leaves room for the launch and keeps the floor still.
  r(0, 0, 228, 204, '#202335')
  const sky = night ? ['#252947','#363962','#514e73'] : ['#4b5682','#837398','#c28e94']
  sky.forEach((color, i) => r(0, i * 7, 228, 7, color))
  r(177, 5, 9, 5, '#ffe3af')
  r(179, 3, 5, 9, '#ffe3af')
  if (night) {
    r(181, 3, 5, 4, sky[0])
    r(181, 7, 5, 1, sky[1])
    r(183, 8, 3, 1, sky[1])
  }
  for (let i = 0; i < 23; i++) {
    const h = i === 18 ? 6 : 3 + (i * 7 % 9)
    r(i * 10, 21 - h, 10, h, '#313550')
    if (i % 3 && h > 5) r(i * 10 + 3, 23 - h, 2, 2, '#bba18b')
  }
  for (const x of [0, 75, 151, 226]) r(x, 0, 2, 22, '#191b2b')
  r(0, 21, 228, 2, '#504c66')
  for (let i = 0; i < pageSize; i++) {
    const x = 76 * (i % 3), y = 24 + 60 * Math.floor(i / 3)
    const group = deskAt(i)
    // Recess empty desks so a sparse floor is easy to scan.
    r(x + 8, y + 38, 60, 2, '#191c2c')
    for (const leg of [10, 62]) r(x + leg, y + 34, 4, 5, group ? '#755565' : '#313449')
    r(x + 6, y + 30, 64, 5, group ? '#835d60' : '#303348')
    r(x + 6, y + 30, 64, 2, group ? '#d59d79' : '#414459')
    if (!group) continue

    const { members } = group
    // Rotate one complete action at a time. Preserve the lead across row reorders.
    const identity = entry => entry.thread?.id ?? entry.row
    let offset = Math.max(0, members.findIndex(entry => identity(entry) === group.lead))
    if (members.length > 1 && time) {
      group.nextRotation ??= time + 5000 + i * 510
      if (time >= group.nextRotation) {
        offset = (offset + 1) % members.length
        group.nextRotation = time + 5000
      }
    }
    group.lead = identity(members[offset])
    const { detail } = members[offset]
    const state = poses.get(detail) ?? detail.state
    const prop = ['idle','done','merged','deployed'].includes(state) ? undefined : detail.desk
    deskProp(r, x + 8, y + 30, prop)
    floor.drawImage(sprite({ ...detail, state }, time), x + (prop ? 24 : 15), y + 6)
  }
  officeEvents(r, time, links)
}
