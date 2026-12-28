// Run from the repository root with Playwright Chromium and FFmpeg installed.
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'

const groups = {
  'Everyday work': 'idle thinking read edit command reply done question approval waiting agent briefing',
  'Planning and memory': 'plan planUpdate planMode instructions skill memoryRead memorySave discover summarize modelSwitch resume insight',
  'Exploring and editing': 'search directories references docs create rename move patch refactor format lint types',
  'Development tools': 'dependencies codegen logs server stopProcess rollback delete install build debug test retry',
  'Git': 'branch worktree clone pull rebase cherryPick stash unstash commit sign push conflict',
  'Issues and delivery': 'issue comment pr requestReview review resolve awaitReview approve merge merged release publish',
  'Teamwork': 'spawn delegate send receive waitTeam collect taskDone interrupt dismiss handoff parallel coordinate',
  'Browser': 'browser navigate click typeForm scroll dom consoleError network record compare resize takeover',
  'Devices and connections': 'device simulator installApp screenshot download upload remote connect docker ssh api auth',
  'Infrastructure': 'cloud database migrate backup restore health monitor permissions scan provision dns schedule',
  'Documents and design': 'document presentation chart paint design figma diagram notes pdf spreadsheet image render',
  'Research and communication': 'web webpage research citations email mailSearch message calendar translate math data notebook',
  'Media and the band': 'video speech transcribe archive audio bandGuitar bandDrums bandKeys band',
  'Checks and releases': 'ci ciFail pass fail finallyPass deploy deployed error repeatedFail rethink recovered longDone',
  'Delays and interruptions': 'slow background denied unavailable timeout offline interrupted clarified compact contextOverflow lowUsage limit',
  'Work patterns': 'loop rapidEdit hugeFile manyFiles night overtime paperwork',
  'Breaks': 'look stretch coffee book walk game sleep wake',
  'Companion habits and team effects': 'habit habitClaude habitGemini habitGrok habitLocal arrival departure celebration',
  'Office floor': 'office',
}
const extra = {
  bandGuitar:'Guitar', bandDrums:'Drums', bandKeys:'Keyboard',
  habitClaude:'Claude habit', habitGemini:'Gemini habit', habitGrok:'Grok habit', habitLocal:'Local habit',
  arrival:'Helper arrives', departure:'Helper leaves', celebration:'Team celebration',
  office:'Office floor',
}
const output = 'docs/images/animations'
const temp = mkdtempSync(join(tmpdir(), 'busy-gallery-'))
const browser = await chromium.launch({executablePath:process.env.CHROMIUM})
try {
  const page = await browser.newPage({reducedMotion:'no-preference'})
  // Freeze timers so the sidebar refresh cannot replace the synthetic floor.
  await page.clock.install({time:new Date(2026, 0, 1, 23)})
  await page.clock.pauseAt(new Date(2026, 0, 1, 23, 0, 2))
  const read = file => readFileSync(file, 'utf8')
  const modules = read('build.mjs').match(/const parts = \[(.+)\]/)[1].matchAll(/'([^']+)'/g)
  const bundle = [...modules].map(([,name]) => read(name+'.js')).join('\n')
  const source = read('companion.js').replace(/\}\)\(\)\s*$/, () =>
    bundle + '\nreturn (' + gallery.toString() + ')()\n})()')
  const names = await page.evaluate(source)
  const keys = Object.values(groups).join(' ').split(' ')
  assert.deepEqual(keys.sort(), [...Object.keys(names), ...Object.keys(extra)].sort())
  const count = Object.keys(names).length
  Object.assign(names,extra,{habit:'Codex habit'})
  mkdirSync(output,{recursive:true})
  const sections = []
  let frame = 0
  const encode = (file,start,count) => execFileSync('ffmpeg',[
    '-v','error','-y','-framerate','20/3','-start_number',String(start),'-i',join(temp,'%04d.png'),
    '-frames:v',String(count),'-filter_complex',
    'split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none',
    '-loop','0',output+'/'+file+'.gif'
  ])
  for (const [title,list] of Object.entries(groups)) {
    const id = title.toLowerCase().replaceAll(' ','-')
    const items = list.split(' ').map(key => [key,names[key]])
    const images = await page.evaluate(args => window.renderGallery(args),{title,items})
    const start = frame
    for (const data of images) {
      writeFileSync(join(temp,String(frame++).padStart(4,'0')+'.png'),Buffer.from(data.split(',')[1],'base64'))
    }
    encode(id,start,images.length)
    const rows = items.map(([key,label]) => '| '+label+' | `'+key+'` |')
    const contents = id === 'office-floor'
      ? 'Linked desks exchange notes. A successful deployment launches a rocket above the desks. The shelves show books, plans, papers and a delivery. The musicians play together while the team celebrates a merge.'
      : ['| Animation | ID |','| --- | --- |',...rows].join('\n')
    sections.push({title,id,contents})
  }
  encode('all',0,frame)
  const path = id => 'images/animations/'+id+'.gif'
  const markdown = [
    '# Animation gallery',
    '[Watch the full reel]('+path('all')+') · [Back to Busy Agents](../README.md)',
    '![Full animation reel with labelled scenes]('+path('all')+')',
    'Every GIF below loops automatically. Open a section to play a smaller set. To see a still pose in T3, turn on **Reduce motion** and choose the animation under **Demo scene**.',
    'The gallery covers all '+count+' demo entries, plus individual instruments, companion habits and team effects. The tables give the demo IDs and gallery names for variations that appear during team or idle activities.',
    sections.map(({title,id}) => '['+title+'](#'+id+')').join(' · '),
    ...sections.map(({title,id,contents}) => '## '+title+'\n\n<details>\n<summary>Play '+title.toLowerCase()+'</summary>\n\n!['+title+' in motion]('+path(id)+')\n\n</details>\n\n'+contents),
    '## Regenerate the gallery',
    'From the repository root, run `npm ci`, `npx playwright-core install chromium` and `node gallery.mjs` with FFmpeg on your PATH. The generator checks the list against the demo before rendering.',
  ]
  writeFileSync('docs/animations.md',markdown.join('\n\n')+'\n')
} finally {
  await browser.close()
  rmSync(temp,{recursive:true,force:true})
}

function gallery() {
  const sheet = document.createElement('canvas')
  sheet.width = 756
  sheet.height = 492
  const ctx = sheet.getContext('2d')
  ctx.imageSmoothingEnabled = false
  document.body.append(office,pet)
  projects = ['plan','search','deployed','edit','collect','merged','audio','audio','audio'].map((state,i) => ({
    members:[{thread:{id:i},detail:{state,desk:deskProps.get(state),profile:profileFor(models[i]),
      children:i === 0 ? [{threadId:4}] : []}}]
  }))
  pet.width = 156
  available = 500
  function team(key,t) {
    actors.clear()
    demoChoice = key === 'band' ? 'band' : key === 'celebration' ? 'merged' : 'agent'
    current = demo(t)
    current.children = current.children.slice(0,key === 'departure' && t > 1850 ? 0 : 2)
    updateTeam(current,t,true)
    let x = 52
    for (const actor of actors.values()) {
      Object.assign(actor,{x,width:52,joined:key==='arrival' ? 1 : -5000})
      if (key === 'departure') Object.assign(actor,{left:1,outcome:'pass'})
      x += 52
    }
    mergeUntil = 0
    paintTeam(t)
    return pet
  }
  window.renderGallery = ({title,items}) => Array.from({length:24},(_,tick) => {
    const t = tick*150+1
    ctx.fillStyle = '#181b2c'
    ctx.fillRect(0,0,756,492)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#88edd2'
    ctx.font = 'bold 21px system-ui'
    ctx.fillText(title,378,33)
    if (items[0][0] === 'office') {
      launching = true
      launchStart = performance.now()-t
      drawOffice(t)
      ctx.drawImage(floor.canvas,150,58,456,408)
    } else items.forEach(([key,label],index) => {
      const columns = Math.min(3,items.length-3*Math.floor(index/3))
      const x = 378+244*(index%3-(columns-1)/2), y = 52+54*(4-Math.ceil(items.length/3))+108*Math.floor(index/3)
      ctx.fillStyle = '#262b43'
      ctx.fillRect(x-118,y,236,102)
      if (['band','arrival','departure','celebration'].includes(key)) {
        ctx.drawImage(team(key,t),x-111,y+23,222,34)
      } else {
        demoChoice = key.startsWith('habit') ? 'habit' : key
        const detail = demo(t)
        detail.profile = profileFor(key.startsWith('habit') ? key.slice(5) || 'Codex' : models[index%models.length])
        ctx.drawImage(sprite(detail,t),x-78,y+4,156,72)
      }
      ctx.fillStyle = '#f9f5ed'
      ctx.font = '500 14px system-ui'
      ctx.fillText(label,x,y+91,222)
    })
    return sheet.toDataURL()
  })
  return Object.fromEntries(showcase.map(key => [key,activityLabel(key)]))
}
