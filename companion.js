(() => {
  const pet = document.createElement('canvas')
  pet.width = 52
  pet.height = 24
  pet.setAttribute('aria-hidden', 'true')
  pet.style.cssText = 'position:absolute;top:16px;left:18px;z-index:1;pointer-events:none;width:104px;height:48px;image-rendering:pixelated'
  // Reserve space outside the painted shell, inside T3’s measured composer stack.
  const spacing = document.createElement('style')
  spacing.textContent = '[data-busy-t3-anchor] { padding-block-start: 64px; position: relative; }'
  document.head.append(spacing)
  const ctx = pet.getContext('2d')
  const ink = '#25213e', mint = '#64e7c1', light = '#caffef', gold = '#ffbf55', pink = '#ff7998'
  function box(x, y, w, h, color = ink) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function draw(state, time) {
    const tick = motion.matches ? 0 : Math.floor(time / 180)
    const beat = tick % 2
    const idle = state === 'idle'
    const done = state === 'done'
    const y = done ? 6 - [0, 4, 6, 3][tick % 4] : 6
    ctx.clearRect(0, 0, 52, 24)
    // Mica, a mint-coloured pocket robot with an amber signal antenna.
    box(10, y + 2, 2, 4)
    box(9, y, 4, 3, state === 'approval' ? pink : gold)
    box(3, y + 4, 16, 10)
    box(2, y + 6, 18, 6)
    box(4, y + 5, 14, 8, mint)
    box(5, y + 5, 7, 1, light)
    box(6, y + 7, 12, 5)
    for (const x of [9, 14]) box(x, y + 9, 2, idle && tick % 22 === 0 ? 1 : 2, light)
    box(5, y + 14, 13, 4)
    box(7, y + 14, 9, 3, mint)
    box(10, y + 15, 3, 1, gold)
    if (idle || done || state === 'approval') {
      if (idle) return
      for (const x of done ? [1, 22, 30] : [23]) {
        box(x, 4 + beat, 2, 5, gold)
        if (done) box(x - 1, 6 + beat, 4, 1, gold)
        else box(x, 11 + beat, 2, 2, pink)
      }
      return
    }
    box(18, 22, 25, 2)
    box(19 + beat, 20, 5, 2, mint)
    box(26, 10, 17, 13)
    box(27, 11, 15, 10, '#454266')
    const color = { reply: '#aba5ff', web: '#60ceff', agent: pink }[state]
    if (state === 'thinking') {
      for (let i = 0; i < 3; i++) box(29 + i * 4, 16 - Number(tick % 3 === i), 2, 2, light)
    } else if (state === 'read') {
      // Open book with a turning page.
      box(28, 13, 6, 6, light)
      box(35, 13, 6, 6, light)
      box(34 - beat, 12, 1, 6, mint)
      for (const x of [29, 36]) box(x, 15, 4, 1)
    } else if (state === 'web') {
      box(28, 12, 13, 2, color)
      box(30 + beat, 15, 5, 5, color)
      box(31 + beat, 16, 3, 3)
      box(35 + beat, 19, 2, 2, light)
    } else if (state === 'edit') {
      box(28, 14, 3, 1, pink)
      box(33, 14, 7 - beat * 3, 1, pink)
      box(28, 18, 3, 1, mint)
      box(29, 17, 1, 3, mint)
      box(33, 18, 4 + beat * 3, 1, mint)
    } else if (state === 'command') {
      box(29, 13, 2, 1, gold)
      box(31, 14, 1, 1, gold)
      box(29, 15, 2, 1, gold)
      if (!beat) box(34, 16, 4, 1, light)
    } else {
      for (let i = 0; i < 3; i++)
        box(29, 13 + 3 * i, 5 + (tick + i * 3) % 7, 1, color)
      if (state === 'agent') {
        box(42, 14 - beat, 10, 8)
        box(43, 15 - beat, 8, 6, pink)
        for (const x of [45, 48]) box(x, 17 - beat, 1, 2)
      }
    }
  }

  function activity(form) {
    if (form.querySelector('[aria-label="Approve"], [data-approval-detail]')) return 'approval'
    if (!form.querySelector('[aria-label="Stop generation"], [title="Stop generation"], [aria-label="Stopping"]')) return 'idle'
    const rows = document.querySelectorAll('[data-timeline-row-kind]')
    // T3 can append a timer after the active tool or streaming reply.
    let i = rows.length - 1
    while (i >= 0 && rows[i].dataset.timelineRowKind === 'working') i--
    const row = rows[i]
    if (row?.dataset.messageRole === 'assistant') return 'reply'
    if (!row || row.dataset.messageRole === 'user' ||
        !['work', 'work-live', 'work-toggle'].includes(row.dataset.timelineRowKind)) return 'thinking'
    const entries = row.querySelectorAll('[data-work-entry-id], [data-v2-item-type]')
    const entry = entries[entries.length - 1] ?? row
    const type = entry.dataset.v2ItemType
    if (type === 'file_change') return 'edit'
    if (type === 'file_search') return 'read'
    if (type === 'web_search') return 'web'
    if (type === 'subagent') return 'agent'
    const label = [entry.getAttribute('aria-label'), entry.title, entry.textContent.slice(0, 240)].join(' ')
    if (type === 'command_execution' && !/\b(reading|searching|exploring)\b/i.test(label)) return 'command'
    for (const [pattern, state] of [
      [/\b(agents?|subagents?|delegating|delegated)\b/i, 'agent'],
      [/\b(web|browsing|fetching|websearch|webfetch)\b/i, 'web'],
      [/\b(edit|editing|edited|patch|write|writing|creating|created|wrote)\b/i, 'edit'],
      [/\b(read|reading|searching|searched|exploring|explored|grep|glob)\b/i, 'read'],
      [/\b(running|ran|commands?|terminal|shell|bash)\b/i, 'command'],
    ]) if (pattern.test(label)) return state
    return 'thinking'
  }

  let last = 'idle', route, until = 0
  function refresh() {
    if (document.hidden) return
    const form = document.querySelector('[data-chat-composer-form]')
    const anchor = form?.closest('[data-chat-composer-stack]') ?? form
    if (pet.parentElement && pet.parentElement !== anchor)
      pet.parentElement.removeAttribute('data-busy-t3-anchor')
    const rect = anchor?.getBoundingClientRect()
    if (!rect || rect.width < 200 || rect.top < 0) {
      anchor?.removeAttribute('data-busy-t3-anchor')
      pet.remove()
      last = 'idle'
      return
    }
    if (pet.parentNode !== anchor) {
      anchor.setAttribute('data-busy-t3-anchor', '')
      anchor.append(pet)
    }
    const now = performance.now()
    const state = activity(form)
    if (route !== location.href || state !== 'idle') until = 0
    else if (last !== 'idle') until = now + 1450
    route = location.href
    last = state
    pet.dataset.busyT3 = now < until ? 'done' : state
    draw(pet.dataset.busyT3, now)
  }
  refresh()
  setInterval(refresh, 180)
})()
