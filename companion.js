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
  const ink = '#25213e', mint = '#64e7c1', light = '#caffef', gold = '#ffbf55', pink = '#ff7998'
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  // Only inspect the selected model control. Prompt and timeline text can mention other models.
  function identity(form) {
    const picker = form.querySelector('[data-chat-provider-model-picker]')
    const label = [picker?.getAttribute('aria-label'), picker?.title, picker?.textContent].join(' ')
    const effortText = form.querySelector('[data-composer-effort-glyph]')?.closest('button')
    return profileFor([effortText?.getAttribute('aria-label'), effortText?.textContent, label].join(' '))
  }

  function profileFor(label) {
    label = label.replaceAll('_', ' ')
    const provider = /\b(ollama|lm studio|llama\.cpp|local)\b/i.test(label) ? 'local'
      : /\b(claude|anthropic|opus|sonnet|haiku)\b/i.test(label) ? 'claude'
      : /\b(gemini|google)\b/i.test(label) ? 'gemini'
      : /\b(grok|xai|x\.ai)\b/i.test(label) ? 'grok' : 'codex'
    const model = label.match(/\b(haiku|sonnet|opus|flash|pro|mini|nano|spark|fast)\b/i)?.[1].toLowerCase() ?? 'standard'
    const level = label
      .match(/\b(minimal|low|medium|x-?high|extra high|very high|high|max|ultra|ultrathink)\b/i)?.[1].toLowerCase()
    const effort = !level ? 'medium' : /^(minimal|low|medium|high)$/.test(level) ? level : 'max'
    return { provider, model, effort }
  }

  function renderer(ctx) {
    function box(x, y, w, h, color = ink) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }
    function character(provider, model, effort, y, tick, state) {
      const active = state !== 'idle' && state !== 'done' && state !== 'approval' && state !== 'question'
      const focused = effort === 'high' || effort === 'max'
      const quick = /^(flash|haiku|mini|nano|spark|fast)$/.test(model)
      const pulse = tick % (quick ? 4 : model === 'opus' ? 12 : 8)
      const bounce = pulse === 1 && (quick || model === 'sonnet' || effort === 'low')
      const lift = state === 'done' ? 0 : bounce ? 2 : provider === 'gemini' && pulse < 3 ? 1 : 0
      const blink = tick % (quick ? 13 : 23) === 12
      const accent = {claude:'#ff9166', gemini:'#87baff', grok:'#eceaf9', local:'#c594ff', codex:mint}[provider]
      const trim = state === 'approval' ? pink : gold
      ctx.save()
      ctx.translate(0, y - lift)
      if (provider === 'claude') {
        // A little tide-pool crab with a sunburst crest and alternating pincers.
        for (const x of [5, 8, 13, 16]) box(x, 14, 2, 4 - ((x + tick) % 2), accent)
        for (const x of [0, 19]) {
          const h = 7 - (pulse === (x ? 2 : 1) ? 2 : 0)
          box(x, h, 4, 4, accent)
          box(x + 1, h, 2, 2)
          box(x + (x ? -1 : 2), h + 3, 2, 3, accent)
        }
        box(4, 6, 15, 9, accent)
        box(6, 5, 11, 1, '#ffbc8c')
        box(10, 1, 2, 4, trim)
        box(7, 3, 2, 2, accent)
        box(13, 3, 2, 2, accent)
        box(10, 12, 3, 1)
      } else if (provider === 'gemini') {
        // Four-point comet with twin trailing sparks.
        for (let j = 0; j < 9; j++) {
          const w = [1,1,2,3,4,5,7,9,11][j]
          box(11-w, j, w*2, 1, accent)
          box(11-w, 16-j, w*2, 1, j < 6 ? '#ae92ff' : accent)
        }
        box(5, 7, 13, 6)
        box(2 + pulse % 3, 14, 2, 2, trim)
        box(18, 2 + pulse % 3, 2, 2, light)
      } else if (provider === 'grok') {
        // Lunar explorer with a diagonal orbit and a sceptical raised brow.
        box(6, 2, 11, 15, accent)
        box(3, 5, 17, 9, accent)
        box(4, 6, 15, 7)
        for (let j = 0; j < 5; j++) {
          box(j*2, 16-j, 2, 1, light)
          box(13+j*2, 5-j, 2, 1, light)
        }
        box(13, pulse < 3 ? 6 : 7, 3, 1, light)
        box(8, 15, 6, 1, trim)
      } else if (provider === 'local') {
        // A pocket CRT with a travelling drive light.
        box(3, 3, 17, 13, accent)
        box(5, 5, 13, 8)
        box(6, 16, 11, 2, '#8964c6')
        box(5 + tick % 5 * 2, 14, 2, 1, trim)
        box(5, 1, 3, 2, accent)
        box(15, 1, 3, 2, accent)
      } else {
        box(10, 2, 2, 4)
        box(9, 0, 4, 3, trim)
        box(3, 4, 16, 10)
        box(2, 6, 18, 6)
        box(4, 5, 14, 8, mint)
        box(5, 5, 7, 1, light)
        box(6, 7, 12, 5)
        box(5, 14, 13, 4)
        box(7, 14, 9, 3, mint)
        box(9 + (active ? tick % 4 : 1), 15, 3, 1, gold)
      }
      const glasses = model === 'opus' || model === 'pro'
      if (glasses) {
        const frame = provider === 'claude' ? ink : gold
        const adjust = pulse === 1 ? -1 : 0
        for (const x of [7, 13]) {
          box(x, 7 + adjust, 5, 5, frame)
          box(x+1, 8 + adjust, 3, 3, '#454266')
        }
        box(12, 9 + adjust, 1, 1, frame)
      }
      for (const x of [9, 14]) box(x, 9, 2, blink ? 1 : 2, provider === 'claude' && !glasses ? ink : light)
      if (focused && active) {
        // Concentration marks remain visible even with reduced motion.
        box(18, 1, 1, 3, gold)
        box(20, 0, 1, 2, gold)
        if (effort === 'max') box(22, 2, 1, 2, pink)
      }
      ctx.restore()
      return accent
    }

    function frame(time, { model, effort }) {
      const pace = { minimal: 100, low: 130, medium: 180, high: 225, max: 270 }[effort]
      const speed = /^(flash|haiku|mini|nano|spark|fast)$/.test(model) ? 0.8
        : /^(opus|pro)$/.test(model) ? 1.2 : 1
      return motion.matches ? 0 : Math.floor(time / (pace * speed))
    }

    function draw(state, time, profile, helpers = []) {
      const { provider, model, effort } = profile
      const tick = frame(time, profile)
      const beat = tick % 2
      const idle = state === 'idle'
      const done = state === 'done'
      const y = done ? 6 - [0, 4, 6, 3][tick % 4] : 6
      ctx.clearRect(0, 0, ctx.canvas.width, 24)
      // Keep the team visible independently of the parent's current tool.
      const start = idle || done || state === 'question' || state === 'approval' ? 35 : 44
      let left = start
      for (const [i, child] of helpers.entries()) {
        if (child) {
          ctx.save()
          ctx.translate(left, 0)
          character(child.provider, child.model, child.effort, 6, frame(time, child), 'agent')
          ctx.restore()
          left += 24
          continue
        }
        const x = left
        left += 12
        const y = 15 - (tick + i) % 2
        box(x, y, 10, 9)
        box(x + 1, y + 1, 8, 6, [pink, gold, light][i % 3])
        for (const eye of [3, 6]) box(x + eye, y + 3, 1, 2)
      }
      const accent = character(provider, model, effort, y, tick, state)
      if (state === 'question') {
        // A floating question mark distinguishes answers from permission prompts.
        const top = 3 + beat
        box(26, top, 5, 2, gold)
        box(24, top + 2, 2, 2, gold)
        box(31, top + 2, 2, 4, gold)
        box(28, top + 6, 4, 2, gold)
        box(28, top + 8, 2, 2, gold)
        box(28, top + 12, 2, 2, pink)
        return
      }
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
      box(19 + beat, 20, 5, 2, accent)
      box(26, 10, 17, 13)
      box(27, 11, 15, 10, '#454266')
      const color = { reply: '#aba5ff', web: '#60ceff', agent: pink }[state]
      if (state === 'thinking') {
        for (let i = 0; i < 3; i++) box(29 + i * 4, (tick % 3 === i ? 15 : 16), 2, 2, light)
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
        if (state === 'agent' && !helpers.length) {
          box(42, 14 - beat, 10, 8)
          box(43, 15 - beat, 8, 6, pink)
          for (const x of [45, 48]) box(x, 17 - beat, 1, 2)
        }
      }
    }

    return draw
  }
  const draw = renderer(pet.getContext('2d'))

  function activity(form, stack) {
    // Pending cards can be siblings of the form, above its input.
    if (stack.querySelector('[data-pending-user-input-options], [data-pending-user-input-toggle], [data-pending-user-input-dismiss]')) return 'question'
    if (stack.querySelector('[aria-label="Approve"], [data-approval-detail]')) return 'approval'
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

  function runningCount(thread, row) {
    const badge = row?.querySelector('[aria-label$="subagent running"], [aria-label$="subagents running"]')
    const pending = thread?.pendingBackgroundTasks?.filter(task => task.kind === 'subagent').length
    return Math.max(thread?.runningSubagentCount || 0, pending || 0,
      parseInt(badge?.getAttribute('aria-label'), 10) || 0)
  }

  // Nightly keeps the active projection in ChatView's React compiler cache.
  // Match its runs by reference or thread ID, never by a cache slot number.
  function activeAgents(form, thread) {
    if (Array.isArray(thread?.subagents)) return thread.subagents
    if (!thread?.id) return []
    let runs
    for (let node = currentFiber(form); node; node = node.return) {
      const props = node.memoizedProps
      if (props?.activeThread?.id === thread.id) runs = props.activeThreadRuns
      for (const slots of node.updateQueue?.memoCache?.data ?? []) {
        for (const value of slots) {
          if (!Array.isArray(value?.subagents)) continue
          if (value.thread?.id === thread.id || (runs?.length && value.runs === runs))
            return value.subagents
        }
      }
    }
    return []
  }

  function helperProfile(agent) {
    const selection = agent?.modelSelection
    const model = agent?.executedModel || selection?.model || agent?.model || ''
    const source = [selection?.provider, selection?.instanceId, agent?.driver, agent?.providerInstanceId].join(' ')
    const known = /claude|anthropic|haiku|sonnet|opus|gpt|openai|codex|gemini|google|grok|xai|ollama|local|lm studio/i
    const label = known.test(model) ? model : source + ' ' + model
    if (!known.test(label)) return null
    const effort = selection?.options?.reasoningEffort ?? selection?.options?.effort ?? ''
    return profileFor(label.replace(/claudeAgent/gi, 'claude') + ' ' + effort)
  }

  function teamFor(form, thread, count, limit) {
    const active = activeAgents(form, thread).filter(agent =>
      ['running', 'pending', 'waiting'].includes(agent.status) && !agent.parked)
    const tasks = thread?.pendingBackgroundTasks?.filter(task => task.kind === 'subagent') ?? []
    const team = active.slice(0, limit).map(helperProfile)
    for (const task of tasks) {
      if (team.length >= limit) break
      const index = active.findIndex(agent =>
        (task.childThreadId && task.childThreadId === agent.childThreadId) ||
        (task.taskId && task.taskId === agent.id))
      if (index >= 0) team[index] ??= helperProfile(task)
      else if (team.length < count) team.push(helperProfile(task))
    }
    while (team.length < Math.min(count, limit)) team.push(null)
    return team
  }

  let helpers = []
  let currentProfile, last = 'idle', route, until = 0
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
    const selected = document.querySelector('[data-thread-item] [data-sidebar-row][aria-current="page"]')
    const thread = threadFor(form, 'activeThread')
    const rowThread = selected && threadFor(selected, 'thread')
    const same = !thread?.id || !rowThread?.id || thread.id === rowThread.id
    const count = Math.max(runningCount(thread), same ? runningCount(rowThread, selected) : 0)
    const parent = thread ?? rowThread
    helpers = []
    let width = 44
    for (const child of teamFor(form, parent, count, 8)) {
      const next = width + (child ? 24 : 12)
      if (next * 2 + 18 > rect.width) break
      helpers.push(child)
      width = next
    }
    width = Math.max(52, width)
    if (pet.width !== width) {
      pet.width = width
      pet.style.width = width * 2 + 'px'
    }
    const state = activity(form, anchor)
    if (route !== location.href || state !== 'idle') until = 0
    else if (last !== 'idle') until = now + 1450
    route = location.href
    last = state
    pet.dataset.busyT3 = now < until ? 'done' : state
    const profile = currentProfile = identity(form)
    for (const [key, value] of Object.entries(profile))
      if (pet.dataset[key] !== value) pet.dataset[key] = value
    draw(pet.dataset.busyT3, now, profile, helpers)
  }
  refresh()
  setInterval(refresh, 180)
  // T3 renders the provider as an unlabelled SVG. Read the owning React row's
  // model selection, never the title or transcript, and tolerate renderer changes.
  function currentFiber(row) {
    const key = Object.keys(row).find(k => k.startsWith('__reactFiber$'))
    if (!key) return
    let fiber = row[key]
    if (!fiber) return
    if (fiber.alternate) {
      let root = fiber
      while (root.return) root = root.return
      if (root.stateNode?.current === root.alternate) fiber = fiber.alternate
    }
    return fiber
  }

  function threadFor(row, prop) {
    let fiber = currentFiber(row)
    while (fiber && !fiber.memoizedProps?.[prop]) fiber = fiber.return
    return fiber?.memoizedProps?.[prop]
  }

  function rowProfile(thread) {
    const selection = thread?.modelSelection
    const options = selection?.options
    return profileFor([selection?.model, selection?.instanceId, options?.reasoningEffort, options?.effort].join(' '))
  }

  function rowState(row, title) {
    const name = title.firstChild?.textContent
    const label = row.getAttribute('aria-label') || ''
    if (!name || !label.startsWith(name + ', ')) return 'idle'
    const status = label.slice(name.length + 2).split(', ')[0]
    if (/\b(input|needs you|question)\b/i.test(status)) return 'question'
    if (/\b(approval|request)\b/i.test(status)) return 'approval'
    if (/\b(working|setting up|goal|running)\b/i.test(status)) return 'thinking'
    return 'idle'
  }

  const icons = new Map()
  const miniature = document.createElement('canvas')
  miniature.width = 52
  miniature.height = 24
  const paint = renderer(miniature.getContext('2d'))
  function sidebar() {
    if (document.hidden) return
    const now = performance.now()
    const live = new Set()
    for (const row of document.querySelectorAll('[data-thread-item] [data-sidebar-row]')) {
      const bounds = row.getBoundingClientRect()
      if (!bounds.width || !bounds.height || bounds.bottom < 0 || bounds.top > innerHeight) continue
      const title = row.querySelector('span.text-start.text-sm')
      if (!title) continue
      const selected = row.matches('[aria-current="page"]') && pet.isConnected
      const thread = threadFor(row, 'thread')
      let state = selected && last !== 'idle' ? last : rowState(row, title)
      if (state === 'idle' && (runningCount(thread, row) || (selected && helpers.length))) state = 'agent'
      if (state === 'idle') continue
      const profile = selected ? currentProfile : rowProfile(thread)
      live.add(row)
      let icon = icons.get(row)
      if (!icon) {
        icon = document.createElement('canvas')
        icon.setAttribute('aria-hidden', 'true')
        icon.width = 52
        icon.height = 24
        icon.style.cssText = 'pointer-events:none;flex:none;margin-left:auto;align-self:center;width:39px;height:18px;image-rendering:pixelated'
        icons.set(row, icon)
      }
      const line = title.parentElement
      if (line.lastElementChild !== icon) line.append(icon)
      if (icon.dataset.busySidebar !== state) icon.dataset.busySidebar = state
      if (icon.dataset.provider !== profile.provider) icon.dataset.provider = profile.provider
      paint(state, now, profile)
      const target = icon.getContext('2d')
      target.clearRect(0, 0, 52, 24)
      target.drawImage(miniature, 0, 0)
    }
    for (const [row, icon] of icons) {
      if (!live.has(row)) {
        icon.remove()
        icons.delete(row)
      }
    }
  }
  sidebar()
  setInterval(sidebar, 300)

  // Keep fast gestures smooth without scanning the timeline more frequently.
  setInterval(() => {
    if (!document.hidden && pet.isConnected && !motion.matches)
      draw(pet.dataset.busyT3, performance.now(), currentProfile, helpers)
  }, 80)
})()
