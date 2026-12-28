import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// The build places these scripts inside a single closure. Use only synthetic
// projection metadata, with the same companion helpers as the shipped script.
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const companion = read('companion.js')
const helpers = companion.slice(companion.indexOf('  function profileFor('), companion.lastIndexOf('})()'))
let rows = []
const document = { querySelectorAll: () => rows }
const navigator = { onLine: true }
const { itemState, classifyTool, signals, backgroundSignals } = new Function('document', 'navigator',
  helpers + read('signals.js') + '\nreturn { itemState, classifyTool, signals, backgroundSignals }'
)(document, navigator)
const command = (input, extra) => ({type:'command_execution', input, ...extra})
const tool = (toolName, extra) => ({type:'dynamic_tool', toolName, ...extra})
const expect = (item, state) => assert.equal(itemState(item), state, JSON.stringify(item))

for (const [state, names] of Object.entries({
  browser: ['mcp__t3_code__preview_act', 'mcp__playwright__browser_snapshot', 'mcp__cua_repl__js'],
  device: ['mcp__t3_code__device_open', 'device_list'],
  screenshot: ['mcp__t3_code__device_screenshot', 'browser_take_screenshot'],
  video: ['mcp__codex_apps__video_understanding_video_view'],
  pdf: ['mcp__pdf__read_pdf'],
  spreadsheet: ['mcp__google_sheets__append_rows', 'spreadsheets_read'],
  database: ['mcp__postgres__query', 'execute_sql'],
  auth: ['mcp__t3_code__request_secret', 'oauth_login'],
  build: ['build_project'],
  deploy: ['mcp__codex_apps__sites_deploy_site_version'],
  cloud: ['mcp__aws__describe_instances'],
  email: ['mcp__gmail__send_email'],
  calendar: ['mcp__google_calendar__list_events'],
  archive: ['compress_files'],
  translate: ['translate_text'],
  math: ['calculator'],
  speech: ['text_to_speech'],
  merge: ['mcp__t3_code__pull_request_merge', 'mcp__github__merge_pull_request'],
  ci: ['mcp__t3_code__ci_logs', 'watch_pull_request'],
  retry: ['mcp__t3_code__ci_rerun'],
  agent: ['mcp__t3_code__delegate_task'],
  review: ['mcp__t3_code__pull_request_review'],
  pr: ['mcp__t3_code__pull_request_create'],
  image: ['image_gen__imagegen'],
  audio: ['mcp__codex_apps__sound_generate_audio'],
  web: ['web_search', 'web.run'],
})) for (const name of names) expect(tool(name), state)
expect(tool('mcp__codex_apps__sound_extend_audio', {input:{voice_id:'voice'}}), 'speech')
expect(tool('exec_command', {input:{cmd:'pnpm run build'}}), 'build')
expect(tool('read_file', {input:{path:'auth/ci/test-deploy.ts'}}), 'read')
expect(tool('read_file', {input:{file_path:'test spreadsheet.WAV'}}), 'audio')
expect(tool('custom', {title:'Fixing a bug'}), 'debug')
expect(tool('custom', {input:{prompt:'generate speech', text:'deploy'}}), undefined)

for (const [state, inputs] of Object.entries({
  browser: ['agent-browser open https://example.org/ci', 'npx playwright open'],
  device: ['xcrun simctl boot iPhone', 'adb shell', 'agent-device tap 1 2'],
  screenshot: ['xcrun simctl io booted screenshot out.png', 'screencapture screen.png'],
  video: ['ffmpeg -i in.wav out.mp4', 'ffprobe clip.MOV', 'ffmpeg -version'],
  audio: ['ffmpeg -i take.mov mix.flac', 'afplay test.wav', 'cat clips/test.WAV?x=1'],
  pdf: ['pdfinfo report.pdf', 'cat "review test deploy.pdf"'],
  spreadsheet: ['cat ./docs/ci-deploy.CSV', 'cat book.xlsx'],
  database: ['psql -f query.sql', 'sqlite3 data.db'],
  auth: ['gcloud auth login', 'cat .env.local'],
  build: ['npm run build', 'xcodebuild -scheme App', 'cargo build'],
  deploy: ['firebase deploy --only hosting', 'gcloud run deploy app', 'npm run deploy'],
  cloud: ['gcloud projects list', 'aws s3 ls'],
  archive: ['tar -czf archive.tar.gz docs', 'unzip artifacts.zip'],
  speech: ['say -o voice.aiff hello'],
  merge: ['gh pr merge 22 --squash', 'git merge main', 'git -C /tmp/repo merge feature'],
  conflict: ['git mergetool', 'git diff --name-only --diff-filter=U'],
  ci: ['gh run watch 42', 'gh pr checks 22 --watch'],
  retry: ['gh run rerun 42'],
  install: ['npm ci', 'pnpm install'],
  test: ['npx playwright test', 'npm test -- --ci'],
  read: ['cat ci/test_deploy.js', 'cat archive.zip.json', 'cat scripts/merge', 'cat "test deploy notes.txt"'],
  delete: ['rm report.pdf'],
  commit: ['git commit -m "update deploy.js"'],
  push: ['git push origin main'],
  review: ['git diff -- ./test.js'],
})) for (const input of inputs) expect(command(input), state)
expect(command('npm test', {exitCode:1}), 'fail')
expect(command('npm test', {exitCode:0}), 'pass')
expect(command('gh pr checks', {exitCode:1}), 'ciFail')
expect(tool('ci_logs', {outputIndicatesFailure:true}), 'ciFail')
expect(command('firebase deploy', {status:'failed'}), 'error')
expect(command('afplay mix.wav', {exitCode:1}), 'error')
expect({type:'file_change', operation:'delete', fileName:'test.wav'}, 'delete')
expect({type:'file_change', changes:[{path:'test.js'},{path:'movie.webm'}]}, 'video')
expect({type:'file_change', fileName:'test_deploy.js'}, 'edit')
expect({type:'file_search', pattern:'*.ics'}, 'calendar')
expect({type:'file_search', pattern:'*.eml'}, 'email')
expect({type:'web_search'}, 'web')
expect({type:'context_compaction'}, 'compact')
expect({type:'assistant_message', streaming:true, text:'Deploying'}, 'reply')

for (const [label, state] of Object.entries({
  'Researching options':'web', 'Opening browser':'browser', 'Taking a screenshot':'screenshot',
  'Translating text':'translate', 'Calculating':'math', 'Compressing files':'archive',
  'Generating speech':'speech', 'Resolving merge conflicts':'conflict', 'CI checks failed':'ciFail',
  'Retrying command':'retry', 'Reading clips/test.WAV':'audio', 'Reading clips/hello.wav.json':'read',
  'Usage limit':'limit', 'Reconnecting':'offline', 'Compacting context':'compact',
})) assert.equal(classifyTool(label), state, label)

const form = {querySelector: () => true}
const anchor = {querySelector: () => null}
const selected = thread => signals(form, anchor, thread)
const title = {firstChild:{textContent:'Deploy test.js'}}
const row = {getAttribute: () => 'Deploy test.js, Working, Project', querySelector: () => null}
const background = thread => backgroundSignals(row, title, thread)
const thread = {id:'work', activeRunId:'current', turnItems:[
  {item:tool('device_open', {runId:'current'})},
  command('npm test', {runId:'old'}),
]}
for (const signal of [selected, background]) {
  assert.equal(signal(thread).state, 'device')
  for (const [overrides, state] of [
    [{pendingRuntimeRequest:{kind:'user_input'}}, 'question'],
    [{pendingRuntimeRequest:{kind:'command_approval'}}, 'approval'],
    [{blockedOnThreadWait:true}, 'waiting'],
    [{activityRunStatus:'offline'}, 'offline'],
    [{activityRunStatus:'failed', latestRunCompletedAt:Date.now()}, 'error'],
    [{activityRunStatus:'failed', lastErrorClass:'usage_limit', usageLimitResetAt:Date.now()+5000}, 'limit'],
  ]) assert.equal(signal({...thread, ...overrides}).state, state)
}
assert.equal(selected({...thread, turnItems:[command('npm test'), {type:'user_message'}]}).state, 'thinking')
navigator.onLine = false
assert.equal(selected(thread).state, 'offline')
navigator.onLine = true
rows = [{dataset:{timelineRowKind:'work-live'}, querySelectorAll:()=>[], getAttribute:()=>'', textContent:'Deploying to cloud'}]
assert.equal(selected({}).state, 'deploy')
rows = []
assert.equal(selected({subagents:[{id:'one', status:'running', progress:'Running CI'}]}).children[0].state, 'ci')
console.log('Activity signals passed')
