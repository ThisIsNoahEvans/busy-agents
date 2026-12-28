import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { request } from 'node:http'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { browserScript, hook, serve } from './native.mjs'

async function start(t) {
  const server = serve(0)
  t.after(() => server.close())
  await once(server, 'listening')
  assert.equal(server.address().address, '127.0.0.1')
  const { port } = server.address()
  return { port, url: 'http://127.0.0.1:' + port }
}

const headers = { 'Busy-Viewer': '1' }
test('viewer serves the shared sprite code and isolates the local activity feed', async t => {
  const { url, port } = await start(t)
  assert.match(await (await fetch(url)).text(), /viewer.js/)
  const script = await (await fetch(url + '/viewer.js')).text()
  assert.equal(script, browserScript())
  assert.match(script, /function scene\(/)
  new Function(script)
  const feed = url + '/activity'
  assert.equal((await fetch(feed)).status, 403)
  assert.equal((await fetch(feed, { headers: { ...headers, Origin: 'https://example.org' } })).status, 403)
  const req = request({ host: '127.0.0.1', port, headers: { Host: 'example.org' } })
  req.end()
  const [response] = await once(req, 'response')
  response.resume()
  assert.equal(response.statusCode, 403)
  for (const [agent, state] of [['__proto__', 'read'], ['claude', 'private'], ['gemini', 'constructor']]) {
    const result = await fetch(feed, { method: 'POST', headers: { 'Busy-Agent': agent, 'Busy-State': state } })
    assert.equal(result.status, 400)
  }
  assert.deepEqual(await (await fetch(feed, { headers })).json(), {})
})

test('native tool events share classification and never expose raw details', async t => {
  const { url, port } = await start(t)
  const events = {
    claude: { hook_event_name: 'PreToolUse', tool_name: 'Read', tool_input: { file_path: 'private.txt' } },
    gemini: { hook_event_name: 'BeforeTool', tool_name: 'read_file', tool_input: { file_path: 'private.txt' } },
    antigravity: { hookEventName: 'PreToolUse', toolCall: { name: 'read_file', args: { AbsolutePath: 'private.txt' } } },
    codex: { hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m private' } }
  }
  for (const [agent, event] of Object.entries(events)) {
    await hook(agent, [Buffer.from(JSON.stringify({ ...event, session_id: 'private' }))], port)
  }
  const feed = async () => (await fetch(url + '/activity', { headers })).json()
  const snapshot = await feed()
  assert.deepEqual(Object.keys(snapshot).sort(), Object.keys(events).sort())
  for (const [agent, detail] of Object.entries(snapshot)) {
    assert.deepEqual(Object.keys(detail).sort(), ['expires', 'state'])
    assert.equal(detail.state, agent === 'codex' ? 'commit' : 'read')
    assert.ok(Number.isFinite(detail.expires))
  }
  await hook('claude', [Buffer.from('{"hook_event_name":"Stop"}')], port)
  assert.equal((await feed()).claude.state, 'done')
})

test('hook CLI returns a neutral response even for malformed input or an offline viewer', () => {
  for (const input of ['private', '{"hook_event_name":"Stop"}', 'x'.repeat(1024 * 1024 + 1)]) {
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('native.mjs', import.meta.url)), 'hook', 'claude'],
      { input, encoding: 'utf8', timeout: 5000, env: { ...process.env, BUSY_AGENTS_PORT: '1' } })
    assert.equal(result.status, 0)
    assert.equal(result.stdout, '{}\n')
    assert.equal(result.stderr, '')
  }
})
