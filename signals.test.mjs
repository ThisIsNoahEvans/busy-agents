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
  helpers + read('actions.js') + read('signals.js') + '\nreturn { itemState, classifyTool, signals, backgroundSignals }'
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
  delegate: ['mcp__t3_code__delegate_task'],
  waiting: ['mcp__t3_code__t3_thread_wait', 'wait_agent'],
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
  navigate: ['agent-browser open https://example.org/ci', 'npx playwright open'],
  simulator: ['xcrun simctl boot iPhone'],
  device: ['adb shell', 'agent-device tap 1 2'],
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
expect(command('gh pr checks', {exitCode:8}), 'ci')
expect(tool('watch_pull_request', {output:{structuredContent:{checks:{failed:['build']}}}}), 'ciFail')
expect(tool('preview_snapshot', {input:{includeImage:true}}), 'screenshot')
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

// Recent, direct, successful operations can be latched by either renderer.
// Projections may contain bare items or wrapped visible turn items.
const completedAt = new Date().toISOString()
const completed = {status:'completed', completedAt}
const ok = {...completed, exitCode:0}
const deploy = command('firebase deploy --only hosting', ok)
const merge = tool('mcp__t3_code__pull_request_merge', {...completed, result:{structuredContent:{state:'merged'}}})
const published = tool('mcp__codex_apps__sites_deploy_site_version', {...completed, output:{structuredContent:{status:'succeeded'}}})
const idleForm = {querySelector: () => null}
const idleRow = {...row, getAttribute: () => 'Deploy test.js, Project'}
for (const [item, state] of [[deploy,'deployed'], [merge,'merged'], [published,'deployed'], [command('gh pr merge 22 --squash', ok),'merged']]) {
  const projection = {id:'t', turnItems:[], visibleTurnItems:[{item}]}
  assert.equal(selected(projection).state, state)
  assert.equal(background(projection).state, state)
  assert.equal(signals(idleForm, anchor, projection).state, state)
  assert.equal(backgroundSignals(idleRow, title, projection).state, state)
  assert.equal(selected({...projection,pendingRuntimeRequest:{kind:'approval'}}).state, 'approval')
  assert.equal(background({...projection,blockedOnThreadWait:true}).state, 'waiting')
  const old = {...projection, turnItems:[{...item, completedAt:Date.now()-3000}]}
  assert.equal(background(old).state, 'thinking')
  assert.equal(signals(idleForm, anchor, old).state, 'idle')
  for (const change of [{completedAt:null}, {completedAt:'invalid'}, {completedAt:Date.now()+5000},
    {status:'cancelled'}, {status:'running'}, {status:'failed'}, {outputIndicatesFailure:true}, {exitCode:1}]) {
    assert.notEqual(itemState({...item, ...change}), state)
  }
}
for (const cmd of ['git merge main', 'gh pr merge 22 --auto', 'gh pr merge --disable-auto', 'echo gh pr merge 22',
  'gh pr merge 22 || true', 'gh pr merge --help']) expect(command(cmd, ok), 'merge')
for (const cmd of ['firebase deploy --dry-run', 'gcloud run deploy app --async', 'echo firebase deploy',
  'firebase deploy || true', 'firebase deploy; echo done', 'npm run deploy -- --help']) expect(command(cmd, ok), 'deploy')
expect(command('firebase deploy', completed), 'deploy')
expect(command('', {...ok, description:'firebase deploy'}), 'deploy')
expect(command('gh pr merge 22', {...ok, result:{state:'open'}}), 'merge')
expect(command('firebase deploy', {...ok, result:{status:'pending'}}), 'deploy')
expect({...merge, result:{state:'open'}}, 'merge')
expect({...merge, result:null}, 'merge')
expect({...merge, result:{isError:true, structuredContent:{state:'merged'}}}, 'merge')
expect({...published, output:{structuredContent:{status:'publishing'}}}, 'deploy')
expect({...published, output:'Deployment succeeded'}, 'deploy')
assert.equal(selected({turnItems:[deploy, {type:'user_message'}]}).state, 'thinking')
assert.equal(selected({turnItems:[merge, {type:'reasoning'}]}).state, 'merged')
assert.equal(selected({turnItems:[deploy, {type:'assistant_message', streaming:true}]}).state, 'deployed')
assert.equal(selected({turnItems:[merge, command('cat foo.pdf'), {type:'reasoning'}]}).state, 'thinking')
assert.equal(selected({turnItems:[deploy, command('npm test', {exitCode:1})]}).state, 'fail')
assert.equal(selected({activeRunId:'new', turnItems:[{...merge,runId:'old'}]}).state, 'thinking')
assert.equal(signals(idleForm, anchor, {turnItems:[command('firebase deploy')]}).state, 'idle')
const sidebar = {...row, __reactFiber$test:{memoizedProps:{thread:{id:'t', environmentId:'local', turnItems:[merge]}}}}
assert.equal(signals(form, anchor, {id:'t'}, sidebar).state, 'merged')
assert.equal(signals(form, anchor, {id:'t',environmentId:'remote'}, sidebar).state, 'thinking')
assert.equal(signals(form, anchor, {id:'t',pendingRuntimeRequest:{kind:'user_input'}}, sidebar).state, 'question')
const withCache = {...form, __reactFiber$test:{updateQueue:{memoCache:{data:[[{thread:{id:'t'}, turnItems:[deploy]}]]}}}}
assert.equal(signals(withCache, anchor, {id:'t'}).state, 'deployed')
assert.equal(JSON.stringify(selected({turnItems:[deploy]})).includes('firebase'), false)
console.log('Recent deployment and PR merge signals passed')

// Exercise provider envelopes as well as the common projection.
expect({hookEventName:'PreToolUse',toolCall:{name:'run_command',args:{CommandLine:'npm run lint'}}}, 'lint')
expect({hook_event_name:'BeforeTool',tool_name:'run_shell_command',tool_input:{command:'git worktree add ../work'}}, 'worktree')
expect({hook_event_name:'PreToolUse',tool_name:'Read',tool_input:{file_path:'/tools/SKILL.md'}}, 'skill')
expect({hook_event_name:'AfterAgent'}, 'done')
expect({hook_event_name:'PostToolUseFailure',tool_name:'Write'}, 'error')
expect({method:'turn/plan/updated'}, 'planUpdate')
expect({method:'item/started',params:{item:{type:'collabAgentToolCall', tool:'spawnAgent'}}}, 'spawn')
expect({method:'item/started',params:{item:{type:'commandExecution', command:'git cherry-pick abc'}}}, 'cherryPick')
expect({type:'mcpToolCall',server:'slack',tool:'send_message'}, 'message')
expect(tool('mcp__t3_code__preview_act',{input:{action:{type:'click'}}}), 'click')
expect(tool('mcp__t3_code__preview_resize'), 'resize')
expect(tool('wait_agent',{input:{ids:['a','b']}}), 'waitTeam')
expect(tool('Read',{input:{file_path:'docs/CLAUDE.md'}}), 'instructions')
expect(tool('LSP',{input:{operation:'findReferences'}}), 'references')
expect(tool('TodoWrite'), 'planUpdate')
expect(tool('Write',{input:{file_path:'MEMORY.md'}}), 'memorySave')
expect(tool('mcp__figma__get_screenshot'), 'figma')
expect(tool('custom',{input:{text:'click',prompt:'git stash'}}), undefined)
for (const [cmd, state] of Object.entries({
  'git commit -S -m hello':'sign', 'git stash pop':'unstash', 'rg "git commit"':'search',
  'git switch -c topic':'branch', 'git -C /tmp/foo pull':'pull', 'mv old new':'rename',
  'npm run typecheck':'types', 'npx prettier --write .':'format', 'npm audit':'scan',
  'gh pr review 1 --approve':'approve', 'docker compose up':'docker', 'npm run dev':'server',
  'xcrun simctl install booted app':'installApp', 'cat src/plan.js':'read',
  'curl https://example.org':'api', 'git commit -m "npm run lint"':'commit',
})) expect(command(cmd), state)
const catalogue = new Function(read('actions.js') + '\nreturn actions')()
assert.equal(catalogue.length, 124)
assert.equal(new Set(catalogue.map(([key]) => key)).size, catalogue.length)
for (const [state,, names] of catalogue) expect(tool(names.split(' ')[0]), state)

const work = (...turnItems) => selected({turnItems})
const failure = command('make', {exitCode:1})
assert.equal(work(failure, failure, failure).state, 'repeatedFail')
assert.equal(work(failure, failure, command('npm run build')).state, 'rethink')
assert.equal(work(failure, failure, command('make',{exitCode:0})).state, 'recovered')
assert.equal(work(command('npm test',{exitCode:1}),command('npm test',{exitCode:0})).state, 'finallyPass')
assert.equal(work(command('npm test',{exitCode:1}),{type:'user_message'},command('npm test',{exitCode:0})).state, 'pass')
assert.equal(work(...Array.from({length:6}, (_,i) => command(i%2 ? 'pwd':'ls'))).state, 'loop')
assert.equal(work(...Array.from({length:4}, () => tool('Edit',completed))).state, 'rapidEdit')
assert.equal(work(...Array.from({length:5}, (_,i) => tool('Read',{...completed,input:{path:'src/'+i}}))).state, 'manyFiles')
assert.equal(work(tool('update_plan'),command('make')).desk, 'plans')
assert.equal(work(tool('update_plan'),tool('Read'),tool('Edit')).desk, 'papers')
assert.equal(work(tool('get_docs')).desk, 'books')
assert.equal(work(tool('task_status')).desk, 'delivery')
assert.equal(work(tool('Read'),{type:'user_message'}).desk, undefined)
assert.equal(selected({contextUsage:{usedTokens:99,maxTokens:100}}).state,'contextOverflow')
assert.equal(selected({rateLimits:{primary:{usedPercent:96}}}).state,'lowUsage')
assert.equal(selected({status:'completed', latestRunStartedAt:Date.now()-1000000,latestRunCompletedAt:Date.now()}).state,'longDone')
assert.equal(selected({status:'interrupted',latestRunCompletedAt:Date.now()}).state,'interrupted')
expect(command('make',{startedAt:Date.now()-31000}), 'slow')
expect(command('make',{exitCode:124}), 'timeout')
expect(command('make',{exitCode:127}), 'unavailable')
expect(tool('Read',{errorCode:'EACCES'}), 'denied')
expect(tool('Read',{bytesRead:1234567}), 'hugeFile')
expect(tool('web.run',{input:{literature_search_query:[{}]}}), 'research')
expect(tool('web.run',{input:{open:[{}]}}), 'webpage')
expect(tool('browser_console_messages',{input:{level:'error'}}), 'consoleError')
expect(tool('image_gen__imagegen',{input:{num_last_images_to_include:1}}), 'paint')
expect(tool('request_user_input_async'), 'question')
expect(tool('send_message_to_user_async'), 'message')
expect({hook_event_name:'PostToolUseFailure',is_interrupt:true,tool_name:'Bash'}, 'interrupted')
