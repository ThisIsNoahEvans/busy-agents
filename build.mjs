import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync, renameSync, existsSync, readdirSync } from 'node:fs'
import { discover, archiveClient } from "./source.mjs"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir, homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'

const root = fileURLToPath(new URL('.', import.meta.url))
const input = discover(process.argv[2])
const archive = input.endsWith('.asar') ? await archiveClient(input) : null
let source = input
const out = resolve(process.argv[3] || join(homedir(), '.busy-agents/frontend'))
if ([source, out].some(p => (p === source ? out : source).startsWith(p + '/')) || source === out)
  throw Error('Choose separate source and destination directories')
const html = archive?.html ?? read(join(source, 'index.html'), 'utf8')
const parts = ['actions', 'signals', 'craft', 'field', 'studio', 'tools', 'development', 'sprites', 'controls', 'office', 'stage']
const modules = parts.map(name => read(join(root, name + '.js'), 'utf8')).join('\n')
const script = read(join(root, 'companion.js'), 'utf8').replace(/\}\)\(\)\s*$/, () => modules + '\n})()')
const key = createHash('sha256').update(source).update(html).update(script).digest('hex')
const index = join(out, 'index.html')
if (existsSync(index)) {
  const previous = read(index, 'utf8')
  if (!previous.includes('<!-- busy-agents:') && !previous.includes('<!-- busy-t3:')) throw Error('Destination already contains another app')
  if (previous.includes('<!-- busy-agents:' + key + ' -->')) process.exit(0)
}
if (archive) {
  source = mkdtempSync(join(tmpdir(), 'busy-client-'))
  process.on('exit', () => rmSync(source, { recursive: true, force: true }))
  archive.unpack(source)
}
const entry = html.match(/<script[^>]+src="\/?(assets\/[\w.-]+\.js)"/)?.[1]
if (!entry || !existsSync(join(source, entry)) || !html.includes('</body>') || /<!-- (?:busy-agents|busy-t3):/.test(html))
  throw Error('Unexpected frontend layout')
const assets = join(source, 'assets')
if (!readdirSync(assets).some(name => name.endsWith('.js') &&
  read(join(assets, name), 'utf8').includes('data-chat-composer-form')))
  throw Error('Unsupported T3 composer')
mkdirSync(out, { recursive: true })
// Retain old hashed chunks for open windows. Publish the entry point last.
for (const name of readdirSync(source)) {
  if (name !== 'index.html') cpSync(join(source, name), join(out, name), { recursive: true })
}
cpSync(join(root, 'LICENSE'), join(out, 'BUSY-AGENTS-LICENSE'))
cpSync(join(root, 'T3-LICENSE'), join(out, 'T3-LICENSE'))
const file = 'busy-' + key.slice(0, 16) + '.js'
write(join(out, file), script)
write(index + '.tmp', html.replace('</body>', '<!-- busy-agents:' + key + ' --><script defer src="/' + file + '"></script></body>'))
renameSync(index + '.tmp', index)
console.log('Built', input, '→', out)
