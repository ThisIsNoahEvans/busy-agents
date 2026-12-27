import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { homedir } from 'node:os'
const runtime = join(homedir(), '.t3/runtime')
const version = JSON.parse(readFileSync(join(runtime, 'service-state.json'))).activeVersion
const base = join(runtime, 'versions', version)
const { chromium } = await import(join(base, 'node_modules/playwright-core/index.mjs'))
const out = mkdtempSync(join(tmpdir(), 'busy-t3-'))
const build = src => execFileSync(process.execPath, ['build.mjs', src, out], {stdio:'pipe'})
const browser = await chromium.launch({executablePath: process.env.CHROMIUM})
try {
  const source = join(base, 'client')
  build(source)
  assert.equal(build(source).length, 0)
  const index = () => readFileSync(join(out, 'index.html'), 'utf8')
  const original = index()
  assert.throws(() => build(tmpdir()))
  assert.equal(index(), original)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error))
  await page.setContent('<div data-timeline-row-kind="work"></div><form style="margin-top:100px" data-chat-composer-form><button></button></form>')
  await page.addScriptTag({path:join(out, original.match(/src="\/(busy-\w+.js)"/)[1])})
  const wait = state => page.waitForSelector('[data-busy-t3="'+state+'"]', {timeout:2500})
  await wait('idle')
  await page.locator('button').evaluate(b => b.ariaLabel = 'Stop generation')
  await wait('thinking')
  for (const [label, state] of Object.entries({Editing:'edit',Reading:'read',Running:'command',Web:'web',Subagent:'agent'})) {
    await page.locator('div').evaluate((row, text) => row.textContent = text, label)
    await wait(state)
  }
  await page.locator('div').evaluate(row => row.dataset.messageRole = 'assistant')
  await wait('reply')
  await page.locator('button').evaluate(b => b.ariaLabel = 'Approve')
  await wait('approval')
  await page.locator('button').evaluate(b => b.remove())
  await wait('done')
  await wait('idle')
  assert.deepEqual(errors, [])
  console.log('Build, fallback and companion states passed')
} finally {
  await browser.close()
  rmSync(out, {recursive:true})
}
