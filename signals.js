  // Adapt local T3 projection data to display-only primitives. No transcript,
  // command, tool output or provider response is retained in the display model.
  function projectionFor(form, thread) {
    if (!thread?.id || thread.turnItems?.length || thread.visibleTurnItems?.length) return thread
    let runs
    for (let node = currentFiber(form); node; node = node.return) {
      const props = node.memoizedProps
      if (props?.activeThread?.id === thread.id) runs = props.activeThreadRuns
      for (const slots of node.updateQueue?.memoCache?.data ?? []) {
        if (!Array.isArray(slots)) continue
        for (const value of slots) {
          if (!Array.isArray(value?.subagents) && !Array.isArray(value?.turnItems) && !Array.isArray(value?.visibleTurnItems)) continue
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

  const fileTypes = [
    [/\.(?:wav|wave|mp3|m4a|aac|flac|ogg|oga|opus|aiff?|caf|wma|weba|mid|midi)$/i, 'audio'],
    [/\.(?:mp4|m4v|mov|mkv|avi|webm|wmv|mpeg|mpg|flv)$/i, 'video'],
    [/\.pdf$/i, 'pdf'],
    [/\.(?:xlsx?|xlsm|ods|csv|tsv|numbers)$/i, 'spreadsheet'],
    [/\.(?:sql|sqlite3?|db|duckdb)$/i, 'database'],
    [/\.(?:zip|7z|rar|tar|tgz|gz|bz2|xz|zst|tbz2|txz)$/i, 'archive'],
    [/\.(?:eml|mbox|msg)$/i, 'email'],
    [/\.ics$/i, 'calendar'],
    [/\.(?:pem|p12|pfx|kdbx)$|(?:^|[/\\])\.env(?:\.[\w-]+)*$/i, 'auth'],
    [/\.(?:jpe?g|png|webp|gif|avif|heic|tiff?|bmp)$/i, 'image'],
  ]
  function fileState(value) {
    if (typeof value !== 'string') return
    const path = value.slice(0, 512).split(/[?#]/, 1)[0]
    return fileTypes.find(([pattern]) => pattern.test(path))?.[1]
  }

  // Match specific actions before their broader categories (e.g. a device
  // screenshot, gcloud auth, a PR review). Labels never establish success.
  const activityPatterns = [
    [/\b(git\s+(?:-\S+\s+)*commit|committing)\b/i, 'commit'],
    [/\b(git\s+(?:-\S+\s+)*push|pushing)\b/i, 'push'],
    [/\b(git (?:-\S+ (?:[^-\s]\S* )?)*merge|gh pr merge|(?:pr|pull request) merge|merge (?:a |the )?(?:pr|pull request|branch)|merging)\b/i, 'merge'],
    [/\b(review|reviewing|git diff)\b/i, 'review'],
    [/\b(gh pr|pull requests?|opening pr)\b/i, 'pr'],
    [/\b(install|installing|npm (?:ci|i)|(?:yarn|pnpm|bun|uv) add)\b/i, 'install'],
    [/\b(debug|debugging|lldb|gdb|pdb|bug[ -]?fix(?:es|ing)?|fix(?:ing)? (?:a |the )?bugs?)\b/i, 'debug'],
    [/\b(rm|rmdir|unlink|delete|deleting|remove-item)\b/i, 'delete'],
    [/\b(screen[ -]?shots?|screen[ -]?capture|capture screen|screencap)\b/i, 'screenshot'],
    [/\b(device (?:list|open|close)|agent-device|simctl|adb|simulator|emulator|ios device|android device)\b/i, 'device'],
    [/\b(browser|playwright|puppeteer|selenium|cua repl|preview (?:act|close|dialog|evaluate|list|navigate|open|recording|resize|set appearance|snapshot|status|wait for))\b/i, 'browser'],
    [/\b(imagegen|image gen|generate image|generating (?:an )?image|image generation)\b/i, 'image'],
    [/\b(compact|compacting|compaction)\b/i, 'compact'],
    [/\b(thread wait|wait agent|waiting (?:on|for) (?:an? |the )?(?:agent|helper|subagent))\b/i, 'waiting'],
    [/\b(subagents?|delegating|delegated|spawn agent|delegate task)\b/i, 'agent'],
    [/\b(browsing|web search|websearch|webfetch|web fetch|web run|fetching|research(?:ing)?|literature search)\b/i, 'web'],
    [/\b(speech|tts|speak|speaking|espeak|say|voice[ -]?over|narration)\b/i, 'speech'],
    [/\b(auth|authenticate|authenticating|authentication|oauth2?|log[ -]?in|sign[ -]?in|secrets?|credentials?|passwords?|1password|keychain)\b/i, 'auth'],
    [/\b(deploy|deploying|deployment|deployed|kubectl apply|terraform apply|helm upgrade|vercel --prod)\b/i, 'deploy'],
    [/\b(build|building|compile|compiling|xcodebuild|gradlew?|cmake|make|webpack|tsc)\b/i, 'build'],
    [/\b(database|sql|sqlite3?|postgres(?:ql)?|psql|mysql|mongo(?:sh|db)?|redis-cli|firestore|prisma|supabase)\b/i, 'database'],
    [/\b(cloud|gcloud|gsutil|aws|azure|az|firebase|kubectl|terraform|kubernetes)\b/i, 'cloud'],
    [/\b(calendars?|gcal|schedule (?:a )?(?:meeting|event))\b/i, 'calendar'],
    [/\b(e-?mails?|gmail|outlook|mail|inbox|smtp)\b/i, 'email'],
    [/\b(archive|archiving|compress(?:ing|ion)?|decompress(?:ing)?|extract archive|zip|unzip|tar|gzip|gunzip|7z|bzip2|xz|zstd)\b/i, 'archive'],
    [/\b(translat(?:e|ing|ion|ions)|deepl)\b/i, 'translate'],
    [/\b(math|mathematics|calculat(?:e|ing|ions?|or)|sympy|wolfram|solving equations?)\b/i, 'math'],
    [/\b(spreadsheets?|excel|workbooks?|google sheets|sheets|xlsx|csv)\b/i, 'spreadsheet'],
    [/\b(pdf|pdftotext|pdfinfo|pdftoppm|qpdf|pypdf)\b/i, 'pdf'],
    [/\b(audiogen|(?:generate|extend|get)[- ]audio|generating audio|audio files?|sound files?|afplay|aplay|ffplay|sox)\b/i, 'audio'],
  ]

  function classifyTool(value, item = {}, file) {
    // Remove paths before splitting MCP names. A filename like ci/test_deploy.js
    // must not imply a test, CI run or deployment. For conversions prefer the
    // last file (ffmpeg -i take.mov mix.flac is audio extraction).
    const label = String(value || '').slice(0, 512)
      .replace(/"[^"]*"|'[^']*'|[^\s"'\x60,;:()\[\]{}|&]+/g, token => {
        const path = token.replace(/^["']|["']$/g, '')
        if (!/[/\\]|\.[\w-]+(?:[?#].*)?$/.test(path)) return token
        file = fileState(path) ?? file
        return ''
      })
      .replace(/_+/g, ' ').replace(/\s+/g, ' ')
    const failed = item.status === 'failed' || item.outputIndicatesFailure || (Number.isInteger(item.exitCode) && item.exitCode !== 0)
    if (/\b(rate limit|usage limit|rate limited)\b/i.test(label)) return 'limit'
    if (/\b(disconnected|offline|reconnecting)\b/i.test(label)) return 'offline'
    if (/\b(merge conflicts?|conflicted files?|resolving conflicts?|git mergetool|diff-filter=U)\b/i.test(label)) return 'conflict'
    if (!failed && (item.status === 'retrying' || /\b(retry|retrying|retries|rerun|rerunning|re-run|trying again)\b/i.test(label))) return 'retry'
    if (/\b(ci|github actions|gh run|gh pr checks|watch pull request|(?:pipeline|checks?) (?:running|failed|pending)|failed checks?)\b/i.test(label.replace(/(?:\bnpm |--)ci\b/gi, ''))) {
      if (item.exitCode === 8 && /\bgh pr checks\b/i.test(label)) return 'ci'
      const checks = item.result?.structuredContent?.checks ?? item.output?.structuredContent?.checks
      return checks?.failed?.length || failed || /\b(fail(?:ed|ing|ure)?|broken|red)\b/i.test(label) ? 'ciFail' : 'ci'
    }
    if (!failed && typeof value === 'string') {
      const specific = commandAction(value)
      if (specific) return specific
    }
    if (/\b(test|tests|testing|pytest|vitest|jest|xctest|playwright test|unittest|rspec|ctest|testng)\b/i.test(label)) {
      if (failed || /\btests? failed\b/i.test(label)) return 'fail'
      if (item.exitCode === 0 || item.status === 'completed' || /\btests? passed\b/i.test(label)) return 'pass'
      return 'test'
    }
    if (failed) return 'error'
    const action = namedAction(String(value ?? '').trim())
    if (action) return action
    for (const [pattern, state] of activityPatterns) if (pattern.test(label)) return state
    if (file) return file
    if (/\b(video|ffmpeg|ffprobe|handbrakecli|transcod(?:e|ing))\b/i.test(label)) return 'video'
    if (/\b(read|reading|searching|exploring|grep|glob|rg|cat)\b/i.test(label)) return 'read'
    if (/\b(edit|editing|write|writing|patch|creating)\b/i.test(label)) return 'edit'
    if (/\b(command|running|bash|shell|terminal)\b/i.test(label)) return 'command'
  }

  // A successful call can still mean "queued". Only use terminal result
  // fields or a successful, direct CLI invocation. Never infer an outcome
  // from a work label, description, transcript or free-form tool output.
  const recentActivityMs = 2000
  function outcome(state, item, command) {
    if (state !== 'merge' && state !== 'deploy') return state
    const completedAt = timestamp(item.completedAt)
    const age = Date.now() - completedAt
    if (!completedAt || age < 0 || age > recentActivityMs) return state
    if (item.status && !['completed', 'succeeded'].includes(item.status)) return state
    const result = item.result?.structuredContent ?? item.output?.structuredContent ?? item.structuredContent ?? item.result ?? item.output
    if (item.result?.isError || item.output?.isError || result?.success === false) return state
    if (state === 'merge' && (result?.merged === false || (result?.state && result.state !== 'merged'))) return state
    if (state === 'deploy' && (result?.deployed === false || (result?.status && result.status !== 'succeeded'))) return state
    if (typeof command === 'string' && command) {
      if (item.exitCode !== 0 || command.length > 512 || /[;&|<>\n\r\x60$\\]/.test(command)) return state
      if (/--(?:auto|disable-auto|queue|async|no-wait|dry-run|preview|help|version|if-present)\b|\s-h\b/i.test(command)) return state
      const cmd = command.trim().replace(/\s+/g, ' ')
      if (state === 'merge' && /^gh pr merge(?: |$)/.test(cmd)) return 'merged'
      if (state === 'deploy' && /^(?:npx )?(?:firebase deploy|gcloud (?:run|app|functions) deploy|(?:npm|pnpm|yarn|bun) (?:run )?deploy|wrangler deploy|vercel (?:deploy|--prod)|fly(?:ctl)? deploy)(?: |$)/.test(cmd)) return 'deployed'
    }
    const name = item.toolName ?? item.tool ?? ''
    if (state === 'merge' && /(?:^|[._])(?:pull_request_merge|merge_pull_request|merge_pr)$/i.test(name) &&
        (result?.state === 'merged' || result?.merged === true)) return 'merged'
    if (state === 'deploy' && /(?:^|[._])deploy(?:$|_)/i.test(name) &&
        (result?.status === 'succeeded' || result?.deployed === true)) return 'deployed'
    return state
  }

  function commandState(command, item, state) {
    if (['error','ciFail','fail','retry','conflict'].includes(state)) return state
    const start = timestamp(item.startedAt)
    if (!item.completedAt && item.exitCode == null && item.status !== 'completed') {
      if (item.input?.run_in_background || item.input?.background || item.input?.WaitMsBeforeAsync === 0) return 'background'
      if (start && Date.now() - start > 30000) return 'slow'
    }
    return outcome(state, item, command)
  }

  function itemState(item) {
    if (!item) return
    const error = actionKey(item.errorCode ?? item.error?.code ?? item.status)
    if (['permission_denied','eacces','eperm','denied'].includes(error)) return 'denied'
    if (['tool_not_found','tool_unavailable','enoent'].includes(error) || item.exitCode === 127) return 'unavailable'
    if (['timeout','timed_out','etimedout'].includes(error) || item.exitCode === 124) return 'timeout'
    if (error === 'interrupted') return 'interrupted'
    switch (actionKey(item.type)) {
      case 'command_execution': {
        const input = item.input
        const command = input?.cmd ?? input?.command ?? item.command ?? (typeof input === 'string' && input)
        const state = classifyTool(command || item.description, item) ?? 'command'
        return commandState(command, item, state)
      }
      case 'mcp_tool_call':
      case 'dynamic_tool': {
        const input = item.input ?? item.arguments
        const name = String(item.toolName ?? item.tool ?? '').replaceAll('.', ' ')
        const path = input?.path ?? input?.file_path ?? input?.filePath ?? input?.filename ?? input
        const command = /(?:^|[\s_])(?:bash|shell|exec_command|run_command|run_shell_command|powershell)$/i.test(name)
          ? input?.cmd ?? input?.command ?? input?.CommandLine ?? (typeof input === 'string' && input) : ''
        const speech = /sound.*(?:extend|generate).audio/i.test(name) && (input?.voice_id || input?.voiceId)
        const capture = /preview_snapshot$/i.test(name) && (input?.save || input?.includeImage)
        const label = [item.server, name, item.title, speech ? 'speech' : '', capture ? 'screenshot' : ''].join(' ')
        const state = classifyTool(command || label, item, fileState(path))
        if (command) return commandState(command, item, state ?? 'command')
        if (['error','fail','ciFail','retry','limit','offline'].includes(state)) return state
        if (/read|view_file/i.test(name) && (item.bytesRead >= 1000000 || item.lineCount >= 2000)) return 'hugeFile'
        return namedAction(name, input, item.server) ?? outcome(state, item, command)
      }
      case 'file_change': {
        if (item.operation === 'delete') return 'delete'
        if (item.operation === 'rename') return 'rename'
        if (item.operation === 'move') return 'move'
        let state = pathAction(item.fileName, true) ?? fileState(item.fileName)
        for (const change of item.changes ?? []) {
          if (state) break
          state = pathAction(change.path, true) ?? fileState(change.path)
          if (!state && change.kind?.type === 'add') state = 'create'
        }
        return state ?? (item.operation === 'create' ? 'create' : 'edit')
      }
      case 'file_search': return fileState(item.pattern) ?? 'search'
      case 'web_search': return 'web'
      case 'subagent': return namedAction(item.action) ?? 'agent'
      case 'compaction':
      case 'context_compaction': return 'compact'
      case 'assistant_message': return item.streaming ? 'reply' : undefined
      case 'reasoning': return 'thinking'
      default: return nativeItem(item)
    }
  }

  function projectedState(projection, thread, idle = false) {
    const items = projection?.turnItems?.length ? projection.turnItems : projection?.visibleTurnItems
    if (!Array.isArray(items)) return
    const runId = thread?.activeRunId ?? thread?.latestRunId
    let fallback
    for (let i = items.length - 1; i >= Math.max(0, items.length - 12); i--) {
      const item = items[i]?.item ?? items[i]
      if (!item || (runId && item.runId && runId !== item.runId)) continue
      if (item.type === 'user_message') break
      if (item.completedAt && Date.now() - timestamp(item.completedAt) > recentActivityMs)
        return fallback ?? (idle ? undefined : 'thinking')
      const state = itemState(item)
      // A reply can start in the same update as the tool's result. Preserve
      // that brief success pose, without replaying older tools over a reply.
      if (state === 'deployed' || state === 'merged') return state
      if (state === 'thinking' || state === 'reply') {
        if (!idle) fallback ??= state
      } else if (state) return fallback ?? (idle ? undefined : state)
    }
    return fallback
  }

  function shellState(thread, fallback) {
    const request = thread?.pendingRuntimeRequest?.kind
    if (request === 'user_input' || fallback === 'question') return 'question'
    if (request && /approval|permission|command|file_change/.test(request)) return 'approval'
    if (fallback === 'approval') return fallback
    const status = thread?.activityRunStatus ?? thread?.status
    if (thread?.blockedOnThreadWait || status === 'waiting') return 'waiting'
    if (status === 'offline' || status === 'reconnecting') return 'offline'
    const ended = timestamp(thread?.latestRunCompletedAt)
    if (ended && Date.now() - ended < 2000) {
      if (['interrupted','cancelled'].includes(status)) return 'interrupted'
      const began = timestamp(thread.latestRunStartedAt)
      if (status === 'completed' && began && ended - began >= 15 * 60000) return 'longDone'
    }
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
    const same = (!thread?.id || !sidebarThread?.id || thread.id === sidebarThread.id) &&
      (!thread?.environmentId || !sidebarThread?.environmentId || thread.environmentId === sidebarThread.environmentId)
    thread ??= sidebarThread
    const projection = projectionFor(form, thread)
    const count = Math.max(runningCount(thread), same ? runningCount(sidebarThread, selected) : 0)
    const providerId = projection?.thread?.activeProviderThreadId ?? thread?.activeProviderThreadId
    const providers = projection?.providerThreads
    const provider = providers?.find(p => p.id === providerId) ?? (providers?.length === 1 ? providers[0] : undefined)
    const team = childSignals(projection, thread, count)
    let state = shellState(thread, activity(form, anchor))
    if (same && sidebarThread && sidebarThread !== thread) state = shellState(sidebarThread, state)
    const source = same && !projection?.turnItems?.length && !projection?.visibleTurnItems?.length ? sidebarThread : projection
    if (!['question','approval','error','offline','limit','waiting','interrupted','longDone'].includes(state)) {
      if (navigator.onLine === false) state = state === 'idle' ? 'idle' : 'offline'
      else {
        const projected = projectedState(source, thread, state === 'idle')
        if (projected) state = projected
        else if (state !== 'reply' && state !== 'idle') {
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
    const usage = usageFor(projection?.thread, thread, same && sidebarThread, projection?.runs?.at(-1), provider)
    return { ...workDetail(state, source, thread, usage), ...team, waiting: state === 'waiting' || (state === 'thinking' && team.children.length > 0),
      ...usage }
  }

  function backgroundSignals(row, title, thread) {
    const label = row.getAttribute('aria-label') || ''
    const name = title.firstChild?.textContent
    const status = name && label.startsWith(name + ', ') ? label.slice(name.length + 2).split(', ')[0] : ''
    const visible = /^(offline|reconnecting)$/i.test(status) ? 'offline'
      : /^waiting$/i.test(status) ? 'waiting' : rowState(row, title)
    let state = shellState(thread, visible)
    const count = runningCount(thread, row)
    if (state === 'thinking' || state === 'idle') state = projectedState(thread, thread, state === 'idle') ?? state
    if (state === 'idle' && count) state = 'agent'
    const usage = usageFor(thread)
    return { ...workDetail(state, thread, thread, usage), profile:rowProfile(thread), ...usage,
      children: count || thread?.subagents?.length ? childSignals(thread, thread, count).children : [] }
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
