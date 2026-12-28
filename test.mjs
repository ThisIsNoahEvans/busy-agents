import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { verifyScenes } from './scenes.test.mjs'
import { discover } from './source.mjs'
const out = mkdtempSync(join(tmpdir(), 'busy-agents-'))
const build = src => execFileSync(process.execPath, ['build.mjs', src, out], {stdio:'pipe'})
const browser = await chromium.launch({executablePath: process.env.CHROMIUM})
try {
  assert.throws(() => discover(null, out, 'darwin', out), /No T3 installation/)
  const source = discover()
  build(source)
  for (const [file, notice] of [['BUSY-AGENTS-LICENSE', 'LICENSE'], ['T3-LICENSE', 'T3-LICENSE']]) {
    assert.equal(readFileSync(join(out, file), 'utf8'), readFileSync(notice, 'utf8'))
  }
  assert.equal(build(source).length, 0)
  const index = () => readFileSync(join(out, 'index.html'), 'utf8')
  const original = index()
  assert.ok(original.includes('<!-- busy-agents:'))
  assert.throws(() => execFileSync(process.execPath, ['build.mjs', out, out + '-nested'], {stdio:'pipe'}), /Unexpected frontend layout/)
  assert.throws(() => build(tmpdir()))
  assert.equal(index(), original)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error))
  await page.setContent('<div data-timeline-row-kind="work">Last output line</div><main data-chat-composer-stack><section style="overflow:hidden;display:flow-root;position:relative;z-index:20;background:black;backdrop-filter:blur(8px)"><form data-chat-composer-form><button></button></form></section></main>')
  const bundle = join(out, original.match(/src="\/(busy-\w+.js)"/)[1])
  await verifyScenes(browser, readFileSync(bundle, 'utf8'))
  // Compare the shelf alone so changes in the action sprite cannot mask stale props.
  const officePage = await browser.newPage()
  const shelves = await officePage.evaluate(readFileSync(bundle, 'utf8').replace(/\}\)\(\)\s*$/, () => `
    document.body.append(office)
    const detail = { state:'read', profile:profileFor('Codex') }
    projects = [{ members:[{detail, thread:{id:1}}] }]
    return [undefined, 'books', 'plans', 'papers', 'delivery', undefined, 'books'].map((desk, i) => {
      detail.desk = desk
      if (i === 6) detail.state = 'done'
      drawOffice(0)
      return floor.getImageData(8, 42, 7, 12).data.join()
    })
  })()`))
  assert.equal(new Set(shelves.slice(0, 5)).size, 5)
  assert.equal(shelves[5], shelves[0])
  assert.equal(shelves[6], shelves[0])
  await officePage.close()
  await page.addScriptTag({path:bundle})
  const wait = state => page.waitForSelector('[data-busy-agents="'+state+'"]', {timeout:2500})
  await wait('idle')
  const output = await page.locator('div').boundingBox()
  const pet = await page.locator('[data-busy-agents]').boundingBox()
  const composer = await page.locator('form').boundingBox()
  assert.ok(pet.y >= output.y + output.height + 16)
  const backdrop = await page.locator('section').boundingBox()
  assert.equal(backdrop.y, composer.y, 'Backdrop must start at the prompt border')
  assert.equal(pet.y + pet.height, composer.y)
  assert.ok(await page.locator('[data-busy-agents]').evaluate(canvas => {
    const { x, y } = canvas.getBoundingClientRect()
    canvas.style.pointerEvents = 'auto'
    const visible = document.elementFromPoint(x + 24, y + 24) === canvas
    canvas.style.pointerEvents = 'none'
    return visible
  }), 'Composer backdrop covers the companion')
  const picker = page.locator('[data-chat-provider-model-picker]')
  await page.locator('form').evaluate(form => form.insertAdjacentHTML('beforeend',
    '<span data-chat-provider-model-picker></span><textarea>Claude Opus High</textarea>'))
  await page.emulateMedia({reducedMotion:'reduce'})
  const sprites = new Set()
  for (const [label, provider, model, effort] of [
    ['Sonnet 4.6, Low', 'claude', 'sonnet', 'low'],
    ['Claude Opus 4.6, High', 'claude', 'opus', 'high'],
    ['Gemini Flash, Minimal', 'gemini', 'flash', 'minimal'],
    ['Grok Fast, Max', 'grok', 'fast', 'max'],
    ['Ollama Local', 'local', 'standard', 'medium'],
    ['GPT-5 mini, Extra High', 'codex', 'mini', 'max'],
  ]) {
    await picker.evaluate((el, name) => el.setAttribute('aria-label', name), label)
    const canvas = page.locator(`canvas[data-provider="${provider}"][data-model="${model}"][data-effort="${effort}"]`)
    await canvas.waitFor({ timeout: 2000 })
    sprites.add(await canvas.evaluate(c => c.toDataURL()))
  }
  assert.equal(sprites.size, 6)
  await picker.evaluate(el => el.remove())
  await page.locator('canvas[data-provider="codex"][data-model="standard"][data-effort="medium"]').waitFor({timeout:2000})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.locator('button').evaluate(b => b.ariaLabel = 'Stop generation')
  await wait('thinking')
  for (const [label, state] of Object.entries({Editing:'edit',Reading:'read',Running:'command',Web:'web',Subagent:'agent'})) {
    await page.locator('div').evaluate((row, text) => row.textContent = text, label)
    await wait(state)
  }
  await page.locator('div').evaluate(row => row.dataset.messageRole = 'assistant')
  await wait('reply')
  const timeline = page.locator('div').first()
  await timeline.evaluate(row => {
    delete row.dataset.messageRole
    row.dataset.timelineRowKind = 'work-live'
    row.innerHTML = '<span data-v2-item-type="web_search">old</span><span data-work-entry-id="2"></span>'
    row.insertAdjacentHTML('afterend', '<div data-timeline-row-kind="working">Working for 8s</div>')
  })
  for (const [type, state] of Object.entries({file_change:'edit', file_search:'read', command_execution:'command', web_search:'web', subagent:'agent'})) {
    await timeline.evaluate((row, type) => row.lastElementChild.dataset.v2ItemType = type, type)
    await wait(state)
  }
  await timeline.evaluate(row => {
    row.dataset.timelineRowKind = 'work-toggle'
    row.textContent = 'Reading calculator.js'
  })
  await wait('read')
  await timeline.evaluate(row => row.textContent = 'Reading clips/test.WAV')
  await wait('audio')
  const dancer = page.locator('[data-busy-agents="audio"]')
  const frame = () => dancer.evaluate(c => c.toDataURL())
  const firstFrame = await frame()
  await page.waitForFunction(previous => document.querySelector('[data-busy-agents]').toDataURL() !== previous, firstFrame, {timeout:2000})
  // Listen after the renderer so that the reduced-motion repaint has finished.
  await page.evaluate(() => {
    window.frozenFrame = new Promise(resolve => {
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
        requestAnimationFrame(() => resolve())
      }, {once:true})
    })
  })
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(() => window.frozenFrame)
  const frozen = await frame()
  await page.waitForTimeout(400)
  assert.ok(await frame() === frozen, 'Audio animation continued under reduced motion')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForFunction(previous => document.querySelector('[data-busy-agents]').toDataURL() !== previous, frozen, {timeout:2000})
  await timeline.evaluate(row => row.textContent = 'Reading clips/hello.wav.json')
  await wait('read')
  await timeline.evaluate(row => row.dataset.messageRole = 'user')
  await wait('thinking')
  const stack = page.locator('main')
  await stack.evaluate(el => el.insertAdjacentHTML('afterbegin',
    '<aside data-pending-user-input-options><span data-pending-user-input-toggle>Approval</span>Run it / Skip it</aside>'))
  await wait('question')
  await page.locator('aside').evaluate(el => el.remove())
  await wait('clarified')
  await wait('thinking')
  await page.locator('button').evaluate(b => b.ariaLabel = 'Approve')
  await wait('approval')
  await page.locator('button').evaluate(b => b.remove())
  await wait('done')
  await wait('idle')
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<ul></ul>')
    for (const [model, status] of [['claude-opus', 'Working'], ['gemini-pro', 'Approval'], ['grok', 'Input']]) {
      const item = document.createElement('li')
      item.dataset.threadItem = model
      item.innerHTML = '<div style="display:flex" data-sidebar-row aria-label="Working notes, ' + status +
        ', Project"><span class="text-start text-sm" dir="auto">Working notes</span></div>'
      item.firstChild.__reactFiber$test = {return:{memoizedProps:{thread:{modelSelection:{model}}}}}
      document.querySelector('ul').append(item)
    }
  })
  const icon = (provider, state) => page.locator('[data-busy-sidebar="' + state + '"][data-provider="' + provider + '"]').waitFor({timeout:2000})
  await icon('claude', 'thinking')
  await icon('gemini', 'approval')
  await icon('grok', 'question')
  await page.locator('[data-sidebar-row]').first().evaluate(row => {
    row.setAttribute('aria-current', 'page')
    row.setAttribute('aria-label', 'Working notes, Project')
  })
  const first = page.locator('[data-sidebar-row]').first()
  const hidden = () => first.locator('[data-busy-sidebar]').waitFor({state:'detached',timeout:2000})
  await hidden()
  const petCanvas = page.locator('[data-busy-agents]')
  await first.evaluate(row => row.insertAdjacentHTML('beforeend', '<span role="img" aria-label="2 subagents running">2</span>'))
  await icon('codex', 'agent')
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 68)
  await page.locator('form').evaluate(form => form.insertAdjacentHTML('beforeend', '<button aria-label="Stop generation"></button>'))
  await timeline.evaluate(row => {
    delete row.dataset.messageRole
    row.textContent = 'Editing'
  })
  await wait('edit')
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').getContext('2d').getImageData(57, 17, 1, 1).data[3] > 0, null, {timeout:2000})
  await first.locator('[role="img"]').evaluate(el => el.remove())
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 52)
  await page.locator('form button').evaluate(el => el.remove())
  await hidden()
  await page.locator('form').evaluate(form => {
    form.__reactFiber$test = {memoizedProps:{activeThread:{pendingBackgroundTasks:[{kind:'subagent'}]}}}
  })
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 56)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('form').evaluate(form => {
    const projection = {thread:{id:'parent'}, subagents:[
      {id:'one', status:'running', model:'claude-opus', childThreadId:'child'},
      {id:'two', status:'running', model:'claude-opus', executedModel:'gemini-flash'},
      {id:'three', status:'completed', model:'grok'},
    ]}
    form.__reactFiber$test = {
      memoizedProps:{activeThread:{id:'parent', pendingBackgroundTasks:[
        {kind:'subagent', childThreadId:'child'}
      ]}},
      return:{updateQueue:{memoCache:{data:[[{thread:{id:'other'},subagents:[]},projection]]}}}
    }
  })
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 92)
  const colors = await petCanvas.evaluate(c => {
    const ctx = c.getContext('2d')
    return [44,68].map(x => {
      const bytes = ctx.getImageData(x,0,24,24).data
      return Array.from({length:576}, (_, i) => Array.from(bytes.slice(i*4,i*4+3)).join(','))
    })
  })
  assert.ok(colors[0].includes('255,145,102'))
  assert.ok(colors[1].includes('135,186,255'))
  await page.locator('form').evaluate(form => {
    const agents = form.__reactFiber$test.return.updateQueue.memoCache.data[0][1].subagents
    agents[0].model = 'ollama'
    agents[1].status = 'completed'
  })
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 68)
  assert.deepEqual(await petCanvas.evaluate(c => [...c.getContext('2d').getImageData(48, 10, 1, 1).data]), [197,148,255,255])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('form').evaluate(form => delete form.__reactFiber$test)
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 52)
  await page.locator('[data-sidebar-row]').first().evaluate(row => {
    row.removeAttribute('aria-current')
    row.setAttribute('aria-label', 'Working notes, Working, Project')
    row.__reactFiber$test.return.memoizedProps.thread.modelSelection.model = 'ollama'
  })
  await icon('local', 'thinking')
  assert.ok(await first.evaluate(row => {
    const icon = row.querySelector('canvas')
    return row.lastElementChild === icon && Math.abs(icon.getBoundingClientRect().right - row.getBoundingClientRect().right) < 1
  }))
  assert.equal(await page.locator('[data-busy-sidebar]').count(), 3)
  const firstIcon = page.locator('[data-busy-sidebar]').first()
  assert.equal(await firstIcon.evaluate(el => getComputedStyle(el).pointerEvents), 'none')
  await page.locator('[data-sidebar-row] span').first().evaluate(el => el.replaceWith(document.createElement('input')))
  await page.locator('[data-provider="local"][data-busy-sidebar]').waitFor({state:'detached',timeout:2000})
  await page.locator('ul').evaluate(el => {
    el.style.cssText = 'width:300px;background:#111;color:white;padding:0'
    el.insertAdjacentHTML('afterbegin','<li data-testid="sidebar-working-header"><button aria-expanded="true">Working</button></li>')
    for (const item of el.querySelectorAll('[data-thread-item]')) {
      item.dataset.sidebarSection = 'working'
      item.firstChild.onclick = () => item.dataset.opened = 'yes'
    }
  })
  const office = page.locator('[data-busy-office]')
  await office.waitFor({timeout:2000})
  await office.locator('nav button').first().click()
  assert.equal(await page.locator('[data-opened=yes]').count(),1)
  await page.locator('ul').evaluate(el => {
    el.querySelectorAll('[data-thread-item]').forEach(row=>row.remove())
    for(let i=0;i<40;i++){
      const projectId=i%10, item=document.createElement('li')
      const title='Task '+i
      item.dataset.threadItem=i
      item.dataset.sidebarSection='working'
      item.innerHTML='<div style="display:flex" data-sidebar-row><span class="text-start text-sm"></span></div>'
      const row=item.firstChild
      row.setAttribute('aria-label',title+', Working, Project')
      row.firstChild.textContent=title
      row.onclick=()=>item.dataset.opened='yes'
      row.__reactFiber$test={memoizedProps:{projectDisplayName:'Project '+projectId,project:{projectIcon:{kind:'emoji',emoji:'🌿'}},
        thread:{id:i,title,projectId,environmentId:'local',modelSelection:{model:['claude','gemini','codex'][i%3]}}}}
      el.append(item)
    }
  })
  const card=page.locator('[data-busy-project]')
  const desk=office.locator('nav button').first()
  await office.getByText('40 active · Floor 1 / 2').waitFor({timeout:2500})
  assert.equal(await office.locator('nav button:enabled').count(),9)
  assert.equal(await desk.locator('i').textContent(),'🌿')
  await page.mouse.move(0,0)
  await desk.hover()
  await card.getByText('Task 30',{exact:true}).waitFor({timeout:2000})
  assert.equal(await card.locator('button').count(),4)
  const stopThread = async (id, active) => page.locator('[data-thread-item="'+id+'"]').evaluate((item, active) => {
    const row = item.firstChild
    row.setAttribute('aria-label', row.firstChild.textContent + (active ? ', Working' : '') + ', Project')
  }, active)
  const sharedBadge = await desk.locator('i').elementHandle()
  const task20 = await card.getByText('Task 20',{exact:true}).elementHandle()
  await stopThread(10,false)
  await desk.getByText('×3').waitFor({timeout:2000})
  assert.ok(await sharedBadge.evaluate(node=>node.isConnected))
  assert.ok(await task20.evaluate(node=>node.isConnected && node.textContent==='Task 20'))
  await stopThread(10,true)
  await desk.getByText('×4').waitFor({timeout:2000})
  if(process.env.OFFICE_CAPTURE) await page.screenshot({path:process.env.OFFICE_CAPTURE})
  await card.getByText('Task 20',{exact:true}).click()
  assert.equal(await page.locator('[data-opened=yes]').getAttribute('data-thread-item'),'20')
  await office.getByLabel('Next floor').click()
  assert.equal(await office.locator('nav button:enabled').count(),1)
  await desk.focus()
  await card.getByText('Task 39',{exact:true}).waitFor({timeout:2000})
  await page.keyboard.press('Escape')
  await card.waitFor({state:'detached',timeout:2000})
  await page.locator('[data-thread-item="9"]').evaluate(item=>item.firstChild.__reactFiber$test.memoizedProps.thread.environmentId='remote')
  await office.getByText('×3',{exact:true}).waitFor({timeout:2500})
  assert.equal(await office.locator('nav button:enabled').count(),2)
  await page.locator('[data-thread-item]').evaluateAll(rows=>rows.forEach((row,i)=>row.firstChild.__reactFiber$test.memoizedProps.thread.projectId=i))
  await office.getByText('40 active · Floor 2 / 5').waitFor({timeout:2500})
  // Removing an earlier project must not move the current desk or close its card.
  const held = office.locator('nav button').nth(4)
  await held.focus()
  await card.waitFor({timeout:2000})
  const heldName = await held.getAttribute('aria-label')
  const badge = await held.locator('i').elementHandle()
  const action = await card.locator('button').first().elementHandle()
  await stopThread(0,false)
  await office.getByText('39 active · Floor 2 / 5').waitFor({timeout:2000})
  assert.equal(await held.getAttribute('aria-label'),heldName)
  assert.ok(await badge.evaluate(node=>node.isConnected))
  assert.ok(await action.evaluate(node=>node.isConnected))
  await stopThread(0,true)
  await office.getByText('40 active · Floor 2 / 5').waitFor({timeout:2000})
  assert.equal(await held.getAttribute('aria-label'),heldName)
  assert.ok(await card.isVisible())
  await page.keyboard.press('Escape')
  const roomCanvas = await office.locator('canvas').elementHandle()
  assert.ok(await roomCanvas.evaluate(async canvas => {
    const ul = document.querySelector('[data-testid=sidebar-working-header]').parentNode
    const copy = ul.cloneNode(false)
    const rows = [...ul.querySelectorAll('[data-thread-item]')]
    copy.append(ul.firstElementChild.cloneNode(true))
    ul.replaceWith(copy)
    await new Promise(resolve => requestAnimationFrame(resolve))
    const restored = canvas.isConnected
    await new Promise(resolve => setTimeout(resolve, 420))
    copy.append(...rows)
    return restored && canvas.isConnected && canvas.getContext('2d').getImageData(0,0,1,1).data[3] === 255
  }))
  await office.getByText('40 active · Floor 2 / 5').waitFor({timeout:2000})
  await page.locator('[data-testid=sidebar-working-header] button').evaluate(el => el.setAttribute('aria-expanded','false'))
  await office.waitFor({state:'detached',timeout:2000})
  await page.locator('ul').evaluate(el => el.remove())
  await petCanvas.evaluate(el=>el.style.pointerEvents='auto')
  await petCanvas.click()
  const panel = page.locator('[data-busy-controls]')
  await panel.getByText('Settings',{exact:true}).click({timeout:2000})
  await panel.getByLabel('Skin').selectOption('pastel')
  await panel.getByLabel('Demo scene').selectOption('screenshot')
  await panel.getByText('Start demo').click()
  await wait('screenshot')
  await petCanvas.click()
  await panel.getByText('Taking a screenshot', {exact:true}).waitFor({timeout:2000})
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+Shift+Comma')
  await panel.getByLabel('Demo scene').selectOption('band')
  await wait('audio')
  await page.waitForFunction(() => document.querySelector('[data-busy-agents]').width === 156, null, {timeout:2000})
  await panel.getByText('Stop demo').click({timeout:2000})
  await page.waitForFunction(() => !document.querySelector('[data-busy-controls]'))
  await page.locator('form').evaluate(form => {
    const activeThread = {id:'work',activityRunStatus:'running',turnItems:[{type:'command_execution',input:'npm test',exitCode:1}], contextUsage:{usedTokens:75,maxTokens:100}}
    form.__reactFiber$test = {memoizedProps:{activeThread}}
  })
  await wait('fail')
  await petCanvas.click()
  await panel.getByText('75%',{exact:true}).waitFor({timeout:2000})
  await page.keyboard.press('Escape')
  await page.locator('form').evaluate(form => form.__reactFiber$test.memoizedProps.activeThread.turnItems[0].exitCode=0)
  await wait('pass')
  for (const [item, state] of [
    [{type:'dynamic_tool',toolName:'mcp__t3_code__preview_act'}, 'browser'],
    [{type:'dynamic_tool',toolName:'mcp__t3_code__device_screenshot'}, 'screenshot'],
    [{type:'dynamic_tool',toolName:'mcp__t3_code__device_open'}, 'device'],
    [{type:'command_execution',input:'gh pr checks',exitCode:1}, 'ciFail'],
    [{type:'command_execution',input:'firebase deploy --dry-run',exitCode:0}, 'deploy'],
    [{type:'command_execution',input:'ffmpeg -i take.mov mix.flac'}, 'audio'],
    [{type:'command_execution',input:'afplay mix.wav',exitCode:1}, 'error'],
    [{type:'dynamic_tool',toolName:'sound__generate_audio'}, 'audio'],
    [{type:'file_change',operation:'delete',fileName:'mix.mp3'}, 'delete'],
    [{type:'file_change',changes:[{path:'out.m4a'}]}, 'audio'],
    [{type:'dynamic_tool',toolName:'read_file',input:{path:'audio.ts'}}, 'read'],
    [{type:'dynamic_tool',toolName:'read_file',input:{path:'intro.ogg'}}, 'audio'],
  ]) {
    await page.locator('form').evaluate((form, item) => {
      form.__reactFiber$test.memoizedProps.activeThread.turnItems = [item]
    }, item)
    await wait(state)
  }
  await page.locator('form').evaluate(form => {
    form.__reactFiber$test.memoizedProps.activeThread.turnItems = [
      {type:'dynamic_tool', toolName:'mcp__t3_code__pull_request_merge', status:'completed',
        completedAt:Date.now(), result:{structuredContent:{state:'merged'}}},
      {type:'reasoning'},
    ]
  })
  await wait('merged')
  await wait('thinking')
  assert.deepEqual(errors, [])
  console.log('Build, fallback and companion states passed')
} finally {
  await browser.close()
  rmSync(out, {recursive:true})
}
