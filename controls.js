  // Only visual preferences are stored. Demo mode and thread data stay transient.
  const settings = {
    size: 1, speed: 1, sidebar: true, idle: true, skin: 'classic', seasonal: false,
    reduced: false, sound: false, demo: false, assignments: {}, office: true
  }
  const preferencesKey = 'busy-agents.preferences.v1'
  const avatars = { codex: 'Codex', claude: 'Claude', gemini: 'Gemini', grok: 'Grok', local: 'Local' }
  const skins = { classic: 'Classic', pastel: 'Pastel', neon: 'Neon' }
  const sizes = [0.75, 1, 1.25, 1.5]
  const speeds = [0.5, 0.75, 1, 1.5, 2]
  try {
    const saved = JSON.parse(localStorage.getItem(preferencesKey) ?? localStorage.getItem('busy-t3.preferences.v1'))
    if (saved) {
      for (const key of Object.keys(settings)) {
        if (key !== 'demo' && typeof settings[key] === 'boolean' && typeof saved[key] === 'boolean')
          settings[key] = saved[key]
      }
      if (sizes.includes(saved.size)) settings.size = saved.size
      if (speeds.includes(saved.speed)) settings.speed = saved.speed
      if (Object.hasOwn(skins, saved.skin)) settings.skin = saved.skin
      for (const source of Object.keys(avatars)) {
        const target = saved.assignments?.[source]
        if (Object.hasOwn(avatars, target)) settings.assignments[source] = target
      }
    }
  } catch { /* Storage may be disabled. The in-memory settings still work. */ }

  let audioContext, previousCue
  function cue(state) {
    if (state === previousCue) return
    previousCue = state
    const tones = { done: 830, pass: 740, error: 220, fail: 220, question: 550, approval: 440 }
    if (!settings.sound || document.hidden || !Object.hasOwn(tones, state)) return
    try {
      audioContext ??= new AudioContext()
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {})
      const note = audioContext.createOscillator()
      const volume = audioContext.createGain()
      const now = audioContext.currentTime
      note.frequency.value = tones[state]
      volume.gain.setValueAtTime(0, now)
      volume.gain.linearRampToValueAtTime(0.045, now + 0.008)
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
      note.connect(volume).connect(audioContext.destination)
      note.start(now)
      note.stop(now + 0.15)
    } catch { /* A muted or unavailable audio device must not stop rendering. */ }
  }

  // The demo and both inspectors use the same names for tool states.
  const activityNames = {
    ...activityTitles,
    idle:'Idle', thinking:'Thinking', read:'Reading', edit:'Editing', command:'Running a command',
    reply:'Replying', agent:'Delegating', done:'Complete', question:'Awaiting an answer',
    approval:'Awaiting approval', waiting:'Waiting for an agent', test:'Testing', pass:'Tests passed',
    fail:'Tests failed', commit:'Committing', push:'Pushing', pr:'Pull request', review:'Reviewing code',
    conflict:'Merge conflict', merge:'Merging', merged:'Pull request merged', ci:'Running CI',
    ciFail:'CI failed', debug:'Debugging', retry:'Retrying', delete:'Deleting', install:'Installing packages',
    build:'Building', deploy:'Deploying', deployed:'Deployment complete', cloud:'Cloud operations',
    browser:'Using a browser', device:'Testing on a device', screenshot:'Taking a screenshot',
    web:'Researching the web', pdf:'Reading a PDF', spreadsheet:'Working with spreadsheets',
    database:'Querying a database', auth:'Authenticating', email:'Working with email',
    calendar:'Checking the calendar', archive:'Working with archives', translate:'Translating',
    math:'Calculating', image:'Generating an image', video:'Processing video', speech:'Generating speech',
    audio:'Listening to audio', compact:'Compacting context', limit:'Rate limited', offline:'Offline',
    error:'Error', briefing:'Briefing the team', band:'Audio band', night:'Night shift',
    overtime:'Long-running task', paperwork:'Nearly full context',
  }
  const activityLabel = state => activityNames[state] ?? state.charAt(0).toUpperCase() + state.slice(1)
  let demoChoice = ''
  let controls
  function showDetails(element, detail) {
    if (controls) {
      const same = controls.anchor === element
      controls.close()
      if (same) return
    }
    const host = document.createElement('div')
    host.setAttribute('data-busy-controls', '')
    const root = host.attachShadow({mode: 'open'})
    const make = (tag, parent, text) => {
      const el = document.createElement(tag)
      if (text !== undefined) el.textContent = text
      parent.append(el)
      return el
    }
    make('style', root, `
      :host { all: initial; position: fixed; z-index: 2147483646; color-scheme: light dark; }
      * { box-sizing: border-box }
      section { width: min(322px, calc(100vw - 24px)); max-height: calc(100dvh - 24px);
        overflow: auto; overscroll-behavior: contain; border: 1px solid var(--line);
        background: light-dark(#fff,#1b1b20); color: light-dark(#202127,#fafafd);
        --line: light-dark(#dedee5,#393940); --sub: light-dark(#545660,#b9bbc9);
        --accent: light-dark(#006a57,#74ecc5); border-radius: 14px; padding: 12px 15px;
        font: 13px/1.4 system-ui,sans-serif; box-shadow: 0 8px 36px #0003; }
      header, label, .row, footer { display:flex; align-items:center; justify-content:space-between; gap:10px }
      header { font-size:15px; font-weight:650; margin-bottom:6px }
      header button { font-size:18px; padding:0 7px; line-height:26px }
      .row,label { min-height:34px; overflow-wrap:anywhere }
      small { color:var(--sub); display:block; font-size:12px; padding:5px 0 }
      strong { font-size:12px; font-weight:600; color:var(--accent); display:block; margin:10px 0 4px }
      select { min-width:0; max-width:62% }
      button,select { font:inherit; color:inherit; cursor:pointer; background:transparent;
        padding:5px 8px; border:1px solid var(--line); border-radius:7px }
      button:hover,select:hover { background:color-mix(in srgb,currentColor 8%,transparent) }
      button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible { outline:2px solid var(--accent); outline-offset:2px }
      input { width:17px; height:17px; accent-color:var(--accent); cursor:pointer }
      footer,details { border-top:1px solid var(--line); margin-top:10px; padding-top:10px }
      summary { cursor:pointer; font-weight:550; margin-bottom:6px }
      footer button:last-child { color:var(--accent) }
      .child { display:block; width:100%; margin-top:5px; text-align:left; overflow-wrap:anywhere }
    `)
    const panel = make('section', root)
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-label', 'Busy Agents')
    const header = make('header', panel)
    const heading = make('span', header, 'Busy Agents')
    const button = (parent, name, action) => {
      const el = make('button', parent, name)
      el.type = 'button'
      el.onclick = action
      return el
    }
    const content = make('div', panel)
    const footer = make('footer', panel)
    const note = make('small', panel)
    note.setAttribute('role', 'status')
    const previous = document.activeElement
    let timer
    function close(restore = true) {
      clearInterval(timer)
      window.removeEventListener('pointerdown', outside, true)
      window.removeEventListener('resize', position)
      host.remove()
      controls = null
      if (restore && previous?.isConnected) previous.focus({preventScroll:true})
    }
    function outside(event) {
      if (!event.composedPath().includes(host) && !event.composedPath().includes(element)) close(false)
    }
    function position() {
      const rect = element?.isConnected && element.getBoundingClientRect()
      const x = rect ? rect.left : (innerWidth - panel.offsetWidth) / 2
      const y = rect ? rect.top - panel.offsetHeight - 6 : (innerHeight - panel.offsetHeight) / 2
      host.style.left = Math.max(12, Math.min(x, innerWidth - panel.offsetWidth - 12)) + 'px'
      host.style.top = Math.max(12, Math.min(y, innerHeight - panel.offsetHeight - 12)) + 'px'
    }
    function save() {
      const {demo, ...preferences} = settings
      try { localStorage.setItem(preferencesKey, JSON.stringify(preferences)) }
      catch { note.textContent = 'Preferences apply to this window only.' }
    }
    function choose(parent, label, options, selected, change) {
      const select = make('select', make('label', parent, label))
      select.setAttribute("aria-label", label)
      for (const [key, name] of Object.entries(options)) select.add(new Option(name, key))
      select.value = selected
      select.onchange = () => { change(select.value); save() }
    }
    function preferences() {
      clearInterval(timer)
      heading.textContent = 'Busy Agents settings'
      content.replaceChildren()
      footer.replaceChildren()
      const scale = list => Object.fromEntries(list.map(n => [n, n * 100 + '%']))
      choose(content, 'Size', scale(sizes), settings.size, value => settings.size = +value)
      choose(content, 'Animation speed', scale(speeds), settings.speed, value => settings.speed = +value)
      choose(content, 'Skin', skins, settings.skin, value => settings.skin = value)
      for (const [key, label] of Object.entries({
        sidebar:'Active thread avatars', office:'Working office', idle:'Show idle companion',
        seasonal:'Seasonal accessories', reduced:'Reduce motion', sound:'Sound effects'
      })) {
        const toggle = make('input', make('label', content, label))
        toggle.type = 'checkbox'
        toggle.checked = settings[key]
        toggle.onchange = () => {
          settings[key] = toggle.checked
          if (key === 'sound' && toggle.checked) { previousCue = null; cue('done') }
          save()
        }
      }
      const mapping = make('details', content)
      make('summary', mapping, 'Provider avatars')
      mapping.ontoggle = position
      for (const [provider, name] of Object.entries(avatars)) {
        choose(mapping, name, avatars, settings.assignments[provider] ?? provider, value => {
          if (provider === value) delete settings.assignments[provider]
          else settings.assignments[provider] = value
        })
      }
      const scenes = Object.fromEntries(showcase.map(key => [key, activityLabel(key)]).sort((a,b) => a[1].localeCompare(b[1])))
      choose(content, 'Demo scene', { '': 'Cycle through all', ...scenes }, demoChoice, value => {
        demoChoice = value
        demoStart = undefined
      })
      make('small', content, 'Open settings with Ctrl or ⌘ + Shift + comma.')
      if (detail) button(footer, 'Back', overview)
      button(footer, settings.demo ? 'Stop demo' : 'Start demo', () => {
        settings.demo = !settings.demo
        close()
      })
      position()
    }

    const titleCase = value => value ? value[0].toUpperCase() + value.slice(1) : ''
    const nameFor = profile => [avatars[profile?.provider], profile?.model !== 'standard' && titleCase(profile?.model)].filter(Boolean).join(' ') || 'Helper'
    function overview() {
      heading.textContent = settings.demo ? 'Busy Agents demo' : 'Busy Agents'
      content.replaceChildren()
      footer.replaceChildren()
      const stats = make('div', content)
      const list = make('div', content)
      let previousList = ''
      function update() {
        const data = typeof detail === 'function' ? detail() : detail
        if (!data) return close()
        const fields = {Provider:avatars[data.profile?.provider], Model:data.modelName || nameFor(data.profile), Effort:titleCase(data.profile?.effort), Activity:activityLabel(data.demoName ?? data.state)}
        if (Number.isFinite(data.startedAt) && data.startedAt > 0) {
          const seconds = Math.max(0, Math.floor((Date.now() - data.startedAt) / 1000))
          fields.Elapsed = Math.floor(seconds / 60) + 'm ' + seconds % 60 + 's'
        }
        if (Number.isFinite(data.context)) fields.Context = Math.round(data.context) + '%'
        if (Number.isFinite(data.tokens)) fields.Tokens = data.tokens.toLocaleString()
        if (Number.isFinite(data.cost)) fields.Cost = '$' + data.cost.toFixed(4)
        stats.replaceChildren()
        for (const [label, value] of Object.entries(fields)) {
          if (!value) continue
          const row = make('div', stats)
          row.className = 'row'
          make('small', row, label)
          make('span', row, value)
        }
        const children = data.children || []
        const key = JSON.stringify(children.map(c => [c?.id, c?.threadId, nameFor(c?.profile), c?.state]))
        if (key !== previousList) {
          previousList = key
          list.replaceChildren()
          if (children.length) make('strong', list, 'Active subagents · ' + children.length)
          for (const child of children) {
            const label = [nameFor(child?.profile), activityLabel(child?.state)].filter(Boolean).join(' · ')
            if (!child?.threadId) make('small', list, label)
            else button(list, label + ' ↗', () => {
              if (openChild(child) === false) note.textContent = 'Open this agent from T3’s Subagents panel.'
              else close(false)
            }).className = 'child'
          }
        }
        position()
      }
      button(footer, 'Settings', preferences)
      if (settings.demo) button(footer, 'Stop demo', () => { settings.demo = false; close() })
      timer = setInterval(update, 1000)
      update()
    }

    const dismiss = button(header, '×', () => close())
    dismiss.setAttribute('aria-label', 'Close Busy Agents')
    controls = {anchor:element, close}
    document.body.append(host)
    window.addEventListener('pointerdown', outside, true)
    window.addEventListener('resize', position)
    if (detail) overview()
    else preferences()
    dismiss.focus({preventScroll:true})
  }

  window.addEventListener('keydown', event => {
    const shortcut = (event.ctrlKey || event.metaKey) && event.shiftKey && event.code === 'Comma'
    if (shortcut || (event.key === 'Escape' && controls)) {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.repeat) return
      if (shortcut) showDetails(null, null)
      else controls.close()
    }
  }, true)
