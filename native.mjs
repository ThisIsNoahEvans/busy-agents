import { readFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { pathToFileURL } from 'node:url'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const host = '127.0.0.1'
const agents = { claude: 'Claude Code', antigravity: 'Antigravity', gemini: 'Gemini CLI', codex: 'Codex' }

function classifier() {
  return new Function(read('actions.js') + '\n' + read('signals.js') + '\nreturn {itemState, activityTitles}')()
}

// Keep the hook passive even when the viewer isn't running. Only transmit
// known state identifiers, never hook JSON, paths, session IDs or tool names.
export async function hook(agent, input, port) {
  if (!Object.hasOwn(agents, agent)) return
  const chunks = []
  let bytes = 0
  for await (const chunk of input) {
    bytes += chunk.length
    if (bytes <= 1024 * 1024) chunks.push(chunk)
  }
  if (bytes > 1024 * 1024) return
  const event = JSON.parse(Buffer.concat(chunks).toString())
  const { itemState, activityTitles } = classifier()
  const state = itemState(event)
  if (!state || !knownStates(activityTitles).has(state)) return
  await new Promise(resolve => {
    const req = request({
      host, port, method: 'POST', path: '/activity', agent: false,
      headers: { 'Busy-Agent': agent, 'Busy-State': state },
      signal: AbortSignal.timeout(400)
    }, response => response.resume())
    req.on('error', resolve).on('close', resolve).end()
  })
}

function knownStates(activityTitles) {
  // Load the same labels as the inspector, without browser preferences or shortcuts.
  const names = new Function('window', 'localStorage', 'activityTitles',
    read('controls.js') + '\nreturn activityNames')({ addEventListener() {} }, { getItem() {} }, activityTitles)
  return new Set([...Object.keys(names), ...Object.keys(activityTitles)])
}

function viewer(agents) {
  const main = document.querySelector('main')
  const status = document.querySelector('footer')
  const tiles = Object.entries(agents).map(([id, name]) => {
    const card = document.createElement('section')
    const title = document.createElement('h2')
    title.textContent = name
    const canvas = document.createElement('canvas')
    canvas.width = 52
    canvas.height = 24
    canvas.setAttribute('aria-hidden', 'true')
    const label = document.createElement('span')
    label.setAttribute('aria-live', 'polite')
    card.append(title, canvas, label)
    main.append(card)
    const ctx = canvas.getContext('2d')
    const profile = profileFor(id === 'antigravity' ? 'gemini' : id)
    return { id, ctx, profile, label }
  })
  let current = {}
  async function refresh() {
    try {
      const response = await fetch('/activity', { headers: { 'Busy-Viewer': '1' }, signal: AbortSignal.timeout(2500) })
      if (!response.ok) throw Error()
      current = await response.json()
      status.textContent = 'Connected · Latest activity per agent'
    } catch {
      current = {}
      status.textContent = 'Disconnected · Retrying…'
    }
    setTimeout(refresh, 600)
  }
  refresh()
  setInterval(() => {
    if (document.hidden) return
    for (const { id, ctx, profile, label } of tiles) {
      const event = current[id]
      const state = event?.state ?? 'idle'
      const text = activityTitles[state] ?? activityLabel(state)
      if (label.textContent !== text) label.textContent = text
      ctx.clearRect(0, 0, 52, 24)
      scene(ctx, state, performance.now() * settings.speed, profile, {}, settings)
    }
  }, 100)
}

export function browserScript() {
  const parts = ['actions', 'signals', 'tools', 'development', 'craft', 'field', 'studio', 'sprites', 'controls']
  const modules = parts.map(name => read(name + '.js')).join('\n')
  return read('companion.js').replace(/\}\)\(\)\s*$/, () =>
    modules + '\n;(' + viewer.toString() + ')(' + JSON.stringify(agents) + ')\n})()')
}

const page = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Busy Agents</title>
<style>
body{margin:8vh auto;padding:0 16px;max-width:720px;background:#171629;color:#fff6e4;font:16px system-ui}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:12px}
section{padding:20px;text-align:center;background:#302e49;border-radius:12px}
h2{font-size:18px;margin:0}canvas{display:block;width:min(208px,100%);margin:16px auto;image-rendering:pixelated}
span{color:#83f1cf}footer{margin-top:20px;color:#cdcbe2}
</style>
<h1>Busy Agents</h1><main></main><footer role="status">Connecting…</footer>
<script src="/viewer.js"></script></html>`

export function serve(port) {
  const script = browserScript()
  const states = knownStates(classifier().activityTitles)
  const latest = new Map()
  const server = createServer((req, res) => {
    function send(code, body, type = 'text/plain') {
      res.writeHead(code, {
        'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
        'Cross-Origin-Resource-Policy': 'same-origin', 'X-Content-Type-Options': 'nosniff'
      }).end(body)
    }
    const authority = host + ':' + server.address().port
    const headers = req.headers
    if (headers.host !== authority || (headers.origin && headers.origin !== 'http://' + authority))
      return send(403)
    if (req.method === 'GET' && req.url === '/') return send(200, page, 'text/html')
    if (req.method === 'GET' && req.url === '/viewer.js') return send(200, script, 'text/javascript')
    if (req.url !== '/activity') return send(404)
    if (req.method === 'POST') {
      const agent = headers['busy-agent'], state = headers['busy-state']
      if (!Object.hasOwn(agents, agent) || !states.has(state)) return send(400)
      latest.set(agent, { state, expires: Date.now() + (state === 'done' ? 5000 : 120000) })
      return send(204)
    }
    if (req.method !== 'GET' || headers['busy-viewer'] !== '1') return send(403)
    for (const [agent, event] of latest) if (event.expires <= Date.now()) latest.delete(agent)
    send(200, JSON.stringify(Object.fromEntries(latest)), 'application/json')
  })
  return server.listen(port, host)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , mode, agent] = process.argv
  const port = Number(process.env.BUSY_AGENTS_PORT ?? 47831)
  if (mode === 'hook') {
    try { await hook(agent, process.stdin, port) } catch { /* Never interfere with agent decisions. */ }
    console.log('{}')
  } else if (mode === 'serve') {
    serve(port).on('listening', function () { console.log('http://' + host + ':' + this.address().port) })
  } else {
    console.error('Usage: node native.mjs serve | hook claude|antigravity|gemini|codex')
    process.exitCode = 1
  }
}
