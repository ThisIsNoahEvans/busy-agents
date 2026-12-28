import { strict as assert } from 'node:assert'

// Exercise the actual bundled renderer at fixed instants on an isolated page.
// The test runs inside the closure so the installed app exposes no test API.
export async function verifyScenes(browser, bundle) {
  const page = await browser.newPage({reducedMotion:'no-preference'})
  try {
    const result = await page.evaluate(bundle.replace(/\}\)\(\)\s*$/, () => '\nreturn (' + exercise.toString() + ')()\n})()'))
    assert.equal(result, 'ok')
    if (process.env.SCENE_CAPTURE) await page.locator('#sheet').screenshot({path:process.env.SCENE_CAPTURE})
  } finally {
    await page.close()
  }
}

function exercise() {
  const check = (ok, message) => { if (!ok) throw Error(message) }
  const states = [
    'browser','device','screenshot','video','pdf','spreadsheet','image','web','database','auth',
    'install','build','deploy','deployed','cloud','email','calendar','archive','translate','math',
    'speech','conflict','merge','merged','review','ci','ciFail','debug','approval','waiting','limit',
    'compact','retry','briefing','audio', ...instruments, ...Object.keys(activityTitles),
  ]
  const sheet = document.createElement('canvas')
  sheet.id = 'sheet'
  sheet.width = 5 * 200
  sheet.height = Math.ceil(states.length / 5) * 104
  document.body.append(sheet)
  const ctx = sheet.getContext('2d')
  ctx.fillStyle = '#34304e'
  ctx.fillRect(0, 0, sheet.width, sheet.height)
  ctx.font = '14px monospace'
  ctx.imageSmoothingEnabled = false
  const frame = (state, time, extra) => sprite({state, night:0, ...extra}, time).toDataURL()
  const unique = new Set()
  for (const [index, state] of states.entries()) {
    check(instruments.includes(state) || showcase.includes(state), 'Missing demo for ' + state)
    const frames = new Set()
    for (let tick = 0; tick < 16; tick++) frames.add(frame(state, tick * 150))
    check(frames.size > 1, 'No movement for ' + state)
    settings.reduced = true
    const frozen = frame(state, 0)
    check(frozen === frame(state, 950), 'Motion under reduced motion for ' + state)
    check(!unique.has(frozen), 'Duplicate still pose for ' + state)
    unique.add(frozen)
    settings.reduced = false
    const x = index % 5 * 200, y = Math.floor(index / 5) * 104
    ctx.drawImage(sprite({state, profile:profileFor(models[index % models.length])}, 450), x + 15, y + 5, 156, 72)
    ctx.fillStyle = '#fff6e4'
    ctx.fillText(state, x + 15, y + 95)
  }

  check(new Set([0, 5, 10, 15].map(minutes =>
    frame('edit', 0, {startedAt:Date.now() - minutes * 60000}))).size === 4, 'Coffee accumulation')
  check(new Set([0, 80, 88, 96, 100].map(context =>
    frame('read', 0, {context}))).size === 5, 'Context piles')
  check([21,22,0,3,6].map(nightShift).join() === '0,1,2,3,0', 'Local night shift')
  check(frame('thinking', 0, {night:3}) !== frame('thinking', 0), 'Missing night outfit')

  const parent = {state:'audio', children:[]}
  const helper = {state:'audio', threadId:'helper', id:'agent'}
  updateTeam(parent, 100, true)
  check(!parts.size && !briefingUntil, 'No band for one musician')
  parent.children.push(helper)
  updateTeam(parent, 200, false)
  check(briefingUntil > 200 && parts.get(parent) !== parts.get(helper), 'Briefing and band')
  const member = (id, detail, environmentId='local') => ({members:[{thread:{id, environmentId}, detail}]})
  const other = {state:'thinking'}
  projects = [member('parent', parent), member('helper', helper), member('helper', other, 'remote')]
  const cast = floorCast()
  check(cast.links.length === 1 && cast.links[0].join() === '0,1', 'Link crossed environments')
  check(cast.poses.size === 2 && new Set(cast.poses.values()).size === 2, 'Distinct instruments')
  parent.state = 'merged'
  check(floorCast().poses.get(helper) === 'merged' && !floorCast().poses.has(other), 'Merge participants')
  helper.state = 'approval'
  check(!floorCast().poses.has(helper), 'Celebration masked approval')
  const events = (time, links = []) => {
    const marks = []
    officeEvents((...args) => marks.push(args), time, links)
    return marks
  }
  check(events(1000, cast.links).length && !events(0, cast.links).length, 'Paper motion preference')
  parent.state = 'deploy'
  check(!events(1000).length, 'Rocket before deployment success')
  parent.state = 'deployed'
  check(events(1000).length, 'No launch after successful deployment')
  const start = launchStart
  events(1300)
  check(launchStart === start, 'Repeated launch on the same result')
  return 'ok'
}
