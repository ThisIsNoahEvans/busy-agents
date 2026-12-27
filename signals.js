  // Adapt local T3 projection data to display-only primitives. No transcript,
  // command, tool output or provider response is retained in the display model.
  function projectionFor(form, thread) {
    if (!thread?.id || Array.isArray(thread.turnItems)) return thread
    let runs
    for (let node = currentFiber(form); node; node = node.return) {
      const props = node.memoizedProps
      if (props?.activeThread?.id === thread.id) runs = props.activeThreadRuns
      for (const slots of node.updateQueue?.memoCache?.data ?? []) {
        if (!Array.isArray(slots)) continue
        for (const value of slots) {
          if (!Array.isArray(value?.subagents)) continue
          if (value.thread?.id === thread.id || (runs?.length && value.runs === runs)) return value
        }
      }
    }
    return thread
  }

  function timestamp(value) {
    const ms = typeof value === 'number' ? value : Date.parse(value)
    return Number.isFinite(ms) && ms > 0 ? ms : null
  }

  function usageFor(...sources) {
    const usage = sources.find(s => s?.contextUsage)?.contextUsage
    const used = usage?.usedTokens ?? usage?.lastUsedTokens
    const tokens = usage?.totalProcessedTokens ?? sources.find(s => s?.totalTokens != null)?.totalTokens ?? used
    const cost = usage?.cost?.currency?.toUpperCase() === 'USD' ? usage.cost.amount
      : sources.find(s => s?.costUsd != null)?.costUsd
    return {
      context: Number.isFinite(used) && usage.maxTokens > 0 ? Math.min(100, Math.max(0, used * 100 / usage.maxTokens)) : null,
      tokens: Number.isFinite(tokens) ? tokens : null,
      cost: Number.isFinite(cost) ? cost : null,
      startedAt: timestamp(sources.map(s => s?.activityRunStartedAt ?? s?.startedAt ?? s?.latestRunStartedAt).find(Boolean)),
    }
  }

  // Mask filenames before matching verbs so test.wav doesn't start a test run.
  const audioPath = /(?<!\S)\S*\.(?:wav|wave|mp3|m4a|aac|flac|ogg|oga|opus|aiff?|caf|wma|weba|mid|midi)(?=$|[\s"'\x60?#,;:)\]}])/gi
  function audioFile(value) {
    return typeof value === 'string' && value.slice(0, 512).search(audioPath) !== -1
  }

  function classifyTool(value, item = {}) {
    const label = String(value || '').slice(0, 512).replace(audioPath, ' audio file').replaceAll('_', ' ')
    const failed = item.status === 'failed' || item.outputIndicatesFailure || (Number.isInteger(item.exitCode) && item.exitCode !== 0)
    if (/\b(test|tests|testing|pytest|vitest|jest|xctest|playwright test|unittest|rspec|ctest|testng)\b/i.test(label)) {
      if (failed || /\btests? failed\b/i.test(label)) return 'fail'
      if (item.exitCode === 0 || item.status === 'completed' || /\btests? passed\b/i.test(label)) return 'pass'
      return 'test'
    }
    if (failed) return 'error'
    for (const [pattern, state] of [
      [/\b(git\s+(?:-\S+\s+)*commit|committing)\b/i, 'commit'],
      [/\b(git\s+(?:-\S+\s+)*push|pushing)\b/i, 'push'],
      [/\b(review|reviewing|git diff)\b/i, 'review'],
      [/\b(gh pr|pull request|opening pr)\b/i, 'pr'],
      [/\b(install|installing|npm ci|yarn add|pnpm add|bun add)\b/i, 'install'],
      [/\b(debug|debugging|lldb|gdb|pdb)\b/i, 'debug'],
      [/\b(rm|rmdir|unlink|delete|deleting|remove-item)\b/i, 'delete'],
      [/\b(imagegen|image gen|generate image|generating (?:an )?image|image generation)\b/i, 'image'],
      [/\b(compact|compacting|compaction)\b/i, 'compact'],
      [/\b(rate limit|usage limit|rate limited)\b/i, 'limit'],
      [/\b(disconnected|offline|reconnecting)\b/i, 'offline'],
      [/\b(subagents?|delegating|delegated|spawn agent|delegate task)\b/i, 'agent'],
      [/\b(browsing|web search|websearch|webfetch|fetching)\b/i, 'web'],
      [/\b(audiogen|generate[- ]audio|generating audio|audio files?|sound files?|afplay|aplay|ffplay|sox)\b/i, 'audio'],
      [/\b(read|reading|searching|exploring|grep|glob|rg|cat)\b/i, 'read'],
      [/\b(edit|editing|write|writing|patch|creating)\b/i, 'edit'],
      [/\b(command|running|bash|shell|terminal)\b/i, 'command'],
    ]) if (pattern.test(label)) return state
  }

  function itemState(item) {
    if (!item) return
    switch (item.type) {
      case 'command_execution': return classifyTool(item.input || item.description, item) ?? 'command'
      case 'dynamic_tool': {
        const input = item.input
        const path = input?.path ?? input?.file_path ?? input?.filePath ?? input
        return classifyTool([item.toolName, item.title, audioFile(path) ? 'audio file' : ''].join(' '), item)
      }
      case 'file_change':
        if (item.operation === 'delete') return 'delete'
        return audioFile(item.fileName) || item.changes?.some(change => audioFile(change.path)) ? 'audio' : 'edit'
      case 'file_search': return audioFile(item.pattern) ? 'audio' : 'read'
      case 'web_search': return 'web'
      case 'subagent': return 'agent'
      case 'compaction':
      case 'context_compaction': return 'compact'
      case 'assistant_message': return item.streaming ? 'reply' : undefined
      case 'reasoning': return 'thinking'
    }
  }

  function projectedState(projection, thread) {
    const items = projection?.turnItems ?? projection?.visibleTurnItems
    if (!Array.isArray(items)) return
    const runId = thread?.activeRunId ?? thread?.latestRunId
    for (let i = items.length - 1; i >= Math.max(0, items.length - 12); i--) {
      const item = items[i]?.item ?? items[i]
      if (!item || (runId && item.runId && runId !== item.runId)) continue
      if (item.type === 'user_message') return
      if (item.completedAt && Date.now() - timestamp(item.completedAt) > 2000) return 'thinking'
      const state = itemState(item)
      if (state) return state
    }
  }

  function shellState(thread, fallback) {
    const request = thread?.pendingRuntimeRequest?.kind
    if (request === 'user_input' || fallback === 'question') return 'question'
    if (request && /approval|permission|command|file_change/.test(request)) return 'approval'
    if (fallback === 'approval') return fallback
    const status = thread?.activityRunStatus ?? thread?.status
    if (thread?.blockedOnThreadWait || status === 'waiting') return 'waiting'
    if (status === 'offline' || status === 'reconnecting') return 'offline'
    if (status === 'failed') {
      if (thread.lastErrorClass === 'usage_limit' && timestamp(thread.usageLimitResetAt) > Date.now()) return 'limit'
      if (Date.now() - timestamp(thread.latestRunCompletedAt) < 4000)
        return thread.lastErrorClass === 'usage_limit' ? 'limit' : 'error'
    }
    if (fallback !== 'idle') return fallback
    return ['preparing','running','starting','queued'].includes(status) ? 'thinking' : 'idle'
  }

  function childSignals(projection, thread, count) {
    const agents = projection?.subagents ?? thread?.subagents ?? []
    const tasks = thread?.pendingBackgroundTasks?.filter(t => t.kind === 'subagent') ?? []
    const children = [], completedChildren = []
    const live = agents.filter(a => ['running', 'pending', 'waiting'].includes(a.status) && !a.parked)
    const rows = new Map()
    if (live.length || tasks.length) {
      for (const row of document.querySelectorAll('[data-thread-item] [data-sidebar-row]')) {
        const shell = threadFor(row, 'thread')
        if (shell?.id && (!thread?.environmentId || !shell.environmentId || thread.environmentId === shell.environmentId))
          rows.set(shell.id, shell)
      }
    }
    function child(agent, task, index) {
      const threadId = agent?.childThreadId ?? task?.childThreadId
      const shell = rows.get(threadId)
      const state = shellState(shell, task?.needsUserAction ? 'question' : agent?.status === 'waiting' ? 'waiting' : 'thinking')
      return {
        id: agent?.id ?? task?.taskId ?? threadId ?? 'helper-' + index,
        threadId, environmentId: thread?.environmentId,
        profile: helperProfile(agent) ?? helperProfile(shell) ?? helperProfile(task),
        state: state === 'thinking' ? projectedState(shell, shell) ?? classifyTool(agent?.progress) ?? state : state,
        ...usageFor(shell, agent, agent?.workflow, task),
      }
    }
    for (const a of live) {
      const task = tasks.find(t => (t.childThreadId && t.childThreadId === a.childThreadId) || t.taskId === a.id)
      children.push(child(a, task, children.length))
    }
    for (const t of tasks) {
      if (children.length >= count) break
      if (!live.some(a => (t.childThreadId && t.childThreadId === a.childThreadId) || t.taskId === a.id))
        children.push(child(null, t, children.length))
    }
    while (children.length < Math.min(count, 64)) children.push(child(null, null, children.length))
    for (const agent of agents) {
      if (!agent.completedAt || Date.now() - timestamp(agent.completedAt) > 4500) continue
      if (['completed','cancelled','failed','interrupted'].includes(agent.status))
        completedChildren.push({id:agent.id, profile:helperProfile(agent), threadId:agent.childThreadId,
          state:agent.status === 'completed' ? 'pass' : 'fail'})
    }
    return { children, completedChildren }
  }

  function signals(form, anchor, thread, selected) {
    const sidebarThread = selected && threadFor(selected, 'thread')
    const same = !thread?.id || !sidebarThread?.id || thread.id === sidebarThread.id
    thread ??= sidebarThread
    const projection = projectionFor(form, thread)
    const count = Math.max(runningCount(thread), same ? runningCount(sidebarThread, selected) : 0)
    const providerId = projection?.thread?.activeProviderThreadId ?? thread?.activeProviderThreadId
    const providers = projection?.providerThreads
    const provider = providers?.find(p => p.id === providerId) ?? (providers?.length === 1 ? providers[0] : undefined)
    const team = childSignals(projection, thread, count)
    let state = shellState(same ? sidebarThread ?? thread : thread, activity(form, anchor))
    if (!['question','approval','idle','error','offline','limit','waiting'].includes(state)) {
      if (navigator.onLine === false) state = 'offline'
      else {
        const projected = projectedState(projection, thread)
        if (projected) state = projected
        else if (state !== 'reply') {
          const row = document.querySelectorAll('[data-timeline-row-kind]:not([data-timeline-row-kind="working"])')
          const lastRow = row[row.length - 1]
          if (lastRow?.dataset.timelineRowKind === 'context-compaction') state = 'compact'
          else if (lastRow && !lastRow.dataset.messageRole && lastRow.dataset.timelineRowKind?.startsWith('work')) {
            const entries = lastRow.querySelectorAll('[data-work-entry-id], [data-v2-item-type]')
            const entry = entries[entries.length - 1] ?? lastRow
            state = classifyTool([entry.getAttribute('aria-label'), entry.title, entry.textContent.slice(0, 512)].join(' ')) ?? state
          }
        }
      }
    }
    return { state, ...team, waiting: state === 'waiting' || (state === 'thinking' && team.children.length > 0),
      ...usageFor(projection?.thread, thread, same && sidebarThread, projection?.runs?.at(-1), provider) }
  }

  function backgroundSignals(row, title, thread) {
    const label = row.getAttribute('aria-label') || ''
    const name = title.firstChild?.textContent
    const status = name && label.startsWith(name + ', ') ? label.slice(name.length + 2).split(', ')[0] : ''
    const visible = /^(offline|reconnecting)$/i.test(status) ? 'offline'
      : /^waiting$/i.test(status) ? 'waiting' : rowState(row, title)
    let state = shellState(thread, visible)
    const count = runningCount(thread, row)
    if (state === 'thinking') state = projectedState(thread, thread) ?? state
    if (state === 'idle' && count) state = 'agent'
    return { state, profile:rowProfile(thread), ...usageFor(thread),
      children: count ? childSignals(thread, thread, count).children : [] }
  }

  function openChild(child) {
    if (!child?.threadId) return false
    for (const row of document.querySelectorAll('[data-thread-item] [data-sidebar-row]')) {
      const thread = threadFor(row, 'thread')
      if (thread?.id !== child.threadId || (child.environmentId && thread.environmentId && child.environmentId !== thread.environmentId)) continue
      row.click()
      return true
    }
    const timeline = document.querySelector('[data-timeline-row-kind]')
    for (let node = timeline && currentFiber(timeline); node; node = node.return) {
      const props = node.memoizedProps
      if (typeof props?.onOpenThread === 'function' && props.activeThreadEnvironmentId) {
        props.onOpenThread(child.threadId, child.environmentId ?? props.activeThreadEnvironmentId)
        return true
      }
    }
    return false
  }
