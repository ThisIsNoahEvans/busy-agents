  // Provider spellings share one vocabulary. Match whole tool names (after
  // removing the transport prefix), never arguments like prompts or messages.
  const actions = [
    ['plan','Drawing up a plan','create_plan plan implementation_plan task_created'],
    ['planUpdate','Updating the checklist','update_plan plan_updated todo_write task_update update_task task_boundary'],
    ['planMode','Entering plan mode','enter_plan_mode'],
    ['instructions','Reading instructions','instructions_loaded read_instructions load_rules'],
    ['skill','Loading a skill','skill load_skill activate_skill use_skill'],
    ['memoryRead','Looking up memory','read_memory search_memory recall_memory read_graph search_nodes open_nodes memory_search'],
    ['memorySave','Saving memory','save_memory write_memory update_memory create_entities add_observations memory_write'],
    ['discover','Finding tools','tool_search list_tools list_mcp_resources list_mcp_resource_templates find_tools'],
    ['summarize','Summarising work','summarize summarize_work summarize_conversation create_summary'],
    ['modelSwitch','Switching models','switch_model model_changed model_rerouted'],
    ['resume','Resuming a session','resume_session thread_resume session_resumed'],
    ['insight','Reaching a conclusion','conclusion final_answer finish_plan exit_plan_mode'],
    ['search','Searching code','grep search_file_content grep_search codebase_search search_code search_files file_search glob find_by_name'],
    ['directories','Exploring folders','ls list_dir list_directory list_files directory_tree'],
    ['references','Tracing references','find_references references list_code_usages get_references'],
    ['docs','Reading documentation','read_docs get_docs get_library_docs query_docs resolve_library_id'],
    ['create','Creating a file','create_file new_file write_to_file'],
    ['rename','Renaming a file','rename_file rename_path'],
    ['move','Moving files','move_file move_files move_path'],
    ['patch','Applying a patch','apply_patch apply_diff multi_edit multi_replace_file_content'],
    ['refactor','Refactoring code','refactor rename_symbol extract_method'],
    ['format','Formatting code','format_file format_code format_document'],
    ['lint','Linting code','lint run_linter'],
    ['types','Checking types','typecheck type_check check_types'],
    ['dependencies','Resolving dependencies','resolve_dependencies update_dependencies'],
    ['codegen','Generating code','generate_code codegen'],
    ['logs','Reading logs','read_logs get_logs tail_logs view_logs'],
    ['server','Starting a development server','start_server start_dev_server'],
    ['stopProcess','Stopping a process','kill_shell stop_process terminate_process task_stop kill_terminal'],
    ['rollback','Rolling back changes','rollback revert_changes git_revert undo_edit'],
    ['branch','Creating a branch','create_branch git_create_branch'],
    ['worktree','Setting up a worktree','worktree_create create_worktree enter_worktree add_worktree'],
    ['clone','Cloning a repository','clone_repository git_clone'],
    ['pull','Fetching changes','git_fetch git_pull pull_changes'],
    ['rebase','Rebasing','git_rebase rebase_branch'],
    ['cherryPick','Cherry-picking','git_cherry_pick cherry_pick'],
    ['stash','Stashing changes','git_stash stash_changes'],
    ['unstash','Restoring a stash','git_stash_pop git_stash_apply'],
    ['issue','Opening an issue','issue_create create_issue'],
    ['comment','Writing a comment','issue_comment add_issue_comment create_comment add_comment pull_request_comment'],
    ['resolve','Resolving review comments','resolve_review_thread resolve_comment'],
    ['awaitReview','Awaiting review','await_review waiting_for_review'],
    ['approve','Approving a pull request','approve_pull_request approve_pr'],
    ['release','Publishing a release','create_release publish_release'],
    ['sign','Signing a commit','sign_commit'],
    ['spawn','Starting a helper','spawn_agent subagent_start agent task'],
    ['delegate','Delegating work','delegate_task delegate'],
    ['send','Messaging a teammate','send_input send_message t3_thread_send followup_task'],
    ['receive','Receiving a message','message_received receive_message teammate_message'],
    ['requestReview','Requesting review','request_review request_reviewers'],
    ['waitTeam','Waiting for the team','wait_all wait_for_agents wait_team'],
    ['collect','Collecting results','task_output task_status collect_results read_agent_output'],
    ['taskDone','Assignment complete','task_completed subagent_stop agent_completed'],
    ['interrupt','Interrupting a helper','interrupt_agent t3_thread_interrupt task_cancel'],
    ['dismiss','Dismissing a helper','close_agent dismiss_agent shutdown_request'],
    ['handoff','Handing off work','handoff t3_thread_handoff transfer_to_agent'],
    ['remote','Switching machines','switch_environment connect_remote t3_environment_link'],
    ['parallel','Running tasks in parallel','parallel parallel_tool_calls batch_execute'],
    ['coordinate','Coordinating the team','team_create create_team list_agents coordinate_team'],
    ['navigate','Opening a page','browser_navigate navigate_to_url open_browser_url preview_navigate preview_open navigate'],
    ['click','Clicking','click click_element click_browser_pixel browser_click'],
    ['typeForm','Filling in a form','type fill type_text browser_type type_in_browser browser_fill_form fill_form'],
    ['scroll','Scrolling','scroll scroll_browser browser_scroll scroll_page'],
    ['dom','Inspecting the page','inspect_dom read_browser_page get_dom get_browser_dom browser_evaluate preview_evaluate'],
    ['consoleError','Browser console error','console_error browser_console_error'],
    ['network','Inspecting network traffic','browser_network_requests network_requests inspect_network'],
    ['record','Recording the browser','preview_recording preview_recording_start start_recording browser_recording'],
    ['compare','Comparing screenshots','compare_screenshots image_diff visual_diff'],
    ['resize','Testing screen sizes','preview_resize browser_resize resize_viewport'],
    ['download','Downloading','download_file download browser_download'],
    ['upload','Uploading','upload_file upload browser_file_upload'],
    ['simulator','Launching a simulator','boot_simulator start_emulator launch_simulator'],
    ['installApp','Installing an app','install_app device_install install_apk'],
    ['takeover','Offering manual control','request_takeover manual_takeover request_manual_takeover'],
    ['connect','Connecting to MCP','connect_mcp mcp_connect mcp_server_start t3_mcp_server_update'],
    ['docker','Starting containers','docker_run docker_compose start_container'],
    ['ssh','Connecting over SSH','ssh ssh_connect'],
    ['api','Making an API request','http_request api_request fetch_api call_api'],
    ['migrate','Migrating data','migrate apply_migration run_migrations'],
    ['backup','Backing up data','backup create_backup backup_database'],
    ['restore','Restoring a backup','restore_backup restore_database'],
    ['health','Checking service health','health_check check_health'],
    ['monitor','Monitoring services','monitor get_metrics monitoring query_metrics'],
    ['permissions','Checking permissions','check_permissions list_permissions get_permissions'],
    ['scan','Scanning for vulnerabilities','security_scan scan_dependencies vulnerability_scan'],
    ['provision','Provisioning infrastructure','provision create_instance create_cluster'],
    ['dns','Updating DNS','update_dns create_dns_record update_dns_record'],
    ['publish','Publishing a package','publish_package npm_publish'],
    ['schedule','Scheduling a task','schedule_task cron_create create_automation'],
    ['document','Writing a document','create_document write_document edit_document create_doc write_page'],
    ['presentation','Making slides','create_presentation edit_presentation create_slides'],
    ['chart','Plotting a chart','create_chart generate_chart plot_chart'],
    ['paint','Editing an image','edit_image image_edit modify_image'],
    ['design','Designing a layout','design_ui create_design design_layout'],
    ['figma','Working in Figma','get_design_context figma'],
    ['diagram','Drawing a diagram','generate_diagram create_diagram mermaid'],
    ['notes','Taking notes','take_notes create_note append_note'],
    ['mailSearch','Searching mail','search_email search_emails search_mail gmail_search'],
    ['message','Sending a message','post_message chat_post_message send_chat_message'],
    ['webpage','Reading a webpage','read_url_content read_webpage view_web_document fetch_page'],
    ['research','Researching sources','literature_search_query search_papers research_sources deep_research'],
    ['citations','Checking citations','check_citations verify_citations'],
    ['transcribe','Transcribing audio','transcribe transcribe_audio speech_to_text'],
    ['render','Rendering a 3D scene','render_scene render_3d blender_render'],
    ['data','Processing data','process_data transform_data analyze_data'],
    ['notebook','Working in a notebook','notebook_edit edit_notebook run_cell execute_cell'],
    ['repeatedFail','Repeated failures','repeated_failure'],
    ['rethink','Trying another approach','change_approach'],
    ['loop','Repeating a sequence','repeated_sequence'],
    ['rapidEdit','Editing rapidly','rapid_edits'],
    ['hugeFile','Reading a large file','large_file_read'],
    ['manyFiles','Opening many files','many_files_opened'],
    ['slow','Waiting on a command','slow_command'],
    ['background','Running in the background','background_task'],
    ['denied','Permission denied','permission_denied permission_denial'],
    ['unavailable','Tool unavailable','tool_unavailable tool_not_found'],
    ['timeout','Timed out','timeout timed_out'],
    ['contextOverflow','Context nearly full','context_overflow context_window_exceeded'],
    ['lowUsage','Usage limit approaching','low_quota usage_warning'],
    ['interrupted','Interrupted','interrupt interrupted turn_interrupted'],
    ['clarified','Clarification received','user_input_received clarification_received'],
    ['recovered','Recovered after errors','recovered'],
    ['finallyPass','Tests passing again','tests_recovered'],
    ['longDone','Long task complete','long_task_completed'],
  ]
  const activityTitles = Object.fromEntries(actions)
  const aliases = new Map(actions.flatMap(([state,, names]) => names.split(' ').map(name => [name, state])))
  function actionKey(value) {
    return typeof value === 'string' ? value.slice(0, 160).replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .replace(/[. -]+/g, '_').toLowerCase() : ''
  }

  // Match executables and subcommands before looking at generic work labels.
  // Anchoring avoids turning commit messages or search queries into actions.
  const commandActions = [
    [/^git commit (?:.* )?(?:-\w*S\w*|--gpg-sign)(?:[ =]|$)/, 'sign'],
    [/^git (?:branch [^-]|switch (?:-c|--create)|checkout (?:-b|--orphan))/, 'branch'],
    [/^git worktree add\b/, 'worktree'],
    [/^git clone\b/, 'clone'],
    [/^git (?:pull|fetch)\b/, 'pull'],
    [/^git rebase\b/, 'rebase'],
    [/^git cherry-pick\b/, 'cherryPick'],
    [/^git stash (?:pop|apply)\b/, 'unstash'],
    [/^git stash(?: (?:push|save)\b|$)/, 'stash'],
    [/^(?:git (?:revert|restore|reset --hard)|helm rollback|kubectl rollout undo)\b/, 'rollback'],
    [/^gh issue create\b/, 'issue'],
    [/^gh (?:issue|pr) comment\b/, 'comment'],
    [/^gh pr (?:create|edit).* --add-reviewer\b/, 'requestReview'],
    [/^gh pr review .*--approve\b/, 'approve'],
    [/^gh release create\b/, 'release'],
    [/^(?:rg --files\b|ls\b|tree\b|find\b|dir\b)/, 'directories'],
    [/^(?:rg|grep|ag|git grep|ack)\b/, 'search'],
    [/^(?:man|info|pydoc|go doc|cargo doc)\b/, 'docs'],
    [/^(?:touch|mkdir|new-item)\b/, 'create'],
    [/^(?:rename|rename-item)\b/, 'rename'],
    [/^(?:(?:git )?mv|move-item|cp)\b/, 'move'],
    [/^(?:git apply|apply_patch|patch)\b/, 'patch'],
    [/^(?:format|fmt|prettier|gofmt|rustfmt|cargo fmt|black|ruff format|swiftformat|biome format)\b/, 'format'],
    [/^(?:lint|eslint|stylelint|swiftlint|ruff check|cargo clippy|biome lint)\b/, 'lint'],
    [/^(?:type-?check|tsc .*--noEmit|mypy|pyright|vue-tsc)\b/i, 'types'],
    [/^(?:outdated|dedupe|update|cargo update|go mod tidy|swift package resolve|pip-compile)\b/, 'dependencies'],
    [/^(?:codegen|generate|go generate|prisma generate|protoc)\b/, 'codegen'],
    [/^(?:tail|journalctl|docker logs|kubectl logs|log stream|adb logcat|gcloud logging read)\b/, 'logs'],
    [/^(?:dev|serve|start|vite|next dev|python3? -m http.server|uvicorn)\b/, 'server'],
    [/^(?:kill|pkill|killall|taskkill|stop-process)\b/, 'stopProcess'],
    [/^(?:agent-browser|playwright) (?:open|navigate)\b/, 'navigate'],
    [/^agent-browser (?:click|dblclick)\b/, 'click'],
    [/^agent-browser (?:type|fill)\b/, 'typeForm'],
    [/^agent-browser scroll\b/, 'scroll'],
    [/^agent-browser (?:snapshot|eval)\b/, 'dom'],
    [/^agent-browser network\b/, 'network'],
    [/^agent-browser record\b/, 'record'],
    [/^(?:agent-browser diff screenshot|pixelmatch|compare)\b/, 'compare'],
    [/^agent-browser set viewport\b/, 'resize'],
    [/^(?:wget|curl .*-[oO]|agent-browser download)\b/, 'download'],
    [/^(?:curl .*(?:-T|--upload-file)|agent-browser upload)\b/, 'upload'],
    [/^(?:xcrun simctl boot|emulator -avd)\b/, 'simulator'],
    [/^(?:xcrun simctl|adb|agent-device) install\b/, 'installApp'],
    [/^(?:docker(?: compose)?|docker-compose|podman) (?:run|up|start|build)\b/, 'docker'],
    [/^ssh\b/, 'ssh'],
    [/^(?:curl|http|gh api)\b/, 'api'],
    [/^(?:prisma migrate|alembic upgrade|rails db:migrate|knex migrate|python3? manage.py migrate|migrate)\b/, 'migrate'],
    [/^(?:pg_dump|mysqldump|restic backup)\b/, 'backup'],
    [/^(?:pg_restore|restic restore)\b/, 'restore'],
    [/^(?:docker inspect|kubectl get --raw .*healthz|healthcheck)\b/, 'health'],
    [/^(?:top|htop|docker stats|kubectl top)\b/, 'monitor'],
    [/^(?:getfacl|icacls|kubectl auth can-i)\b/, 'permissions'],
    [/^(?:audit|pip-audit|trivy|snyk test|cargo audit|govulncheck)\b/, 'scan'],
    [/^(?:terraform plan|pulumi up|gcloud compute instances create)\b/, 'provision'],
    [/^(?:gcloud dns record-sets|aws route53 change-resource-record-sets|nsupdate)\b/, 'dns'],
    [/^(?:publish|cargo publish|twine upload|gem push)\b/, 'publish'],
    [/^(?:crontab -e|at )/, 'schedule'],
    [/^(?:convert|magick|mogrify)\b/, 'paint'],
    [/^(?:mmdc|dot|plantuml)\b/, 'diagram'],
    [/^(?:whisper|whisper-cli)\b/, 'transcribe'],
    [/^blender\b/, 'render'],
    [/^(?:jq|pandas|csvkit|xsv)\b/, 'data'],
    [/^(?:jupyter|ipython)\b/, 'notebook'],
  ]
  function commandAction(command) {
    const cmd = command.slice(0, 512).trim().replace(/\s+/g, ' ')
      .replace(/^(?:npx|npm|pnpm|yarn|bun|bunx|uv) (?:run |exec )?/, '')
      .replace(/^git (?:-C \S+ |-c \S+ )+/, 'git ')
    if (/^(?:cat|head|less|more) /.test(cmd)) return pathAction(cmd.split(' ').at(-1))
    if (/^(?:git )?mv /.test(cmd)) {
      const [,from,to] = cmd.match(/mv ([^ ]+) ([^ ]+)$/) ?? []
      if (to && !to.endsWith('/') && from.replace(/[^/]+$/, '') === to.replace(/[^/]+$/, '')) return 'rename'
    }
    return commandActions.find(([pattern]) => pattern.test(cmd))?.[1]
  }
  function pathAction(path, writing = false) {
    if (typeof path !== 'string') return
    const name = path.split(/[/\\]/).at(-1).toLowerCase()
    if (/^(?:memory|memory_summary)\.md$/.test(name)) return writing ? 'memorySave' : 'memoryRead'
    if (/\.ipynb$/.test(name)) return 'notebook'
    if (/\.(pptx?|key|odp)$/.test(name)) return 'presentation'
    if (/\.(docx?|odt|rtf)$/.test(name)) return 'document'
    if (writing) return
    if (name === 'skill.md') return 'skill'
    if (/^(agents|claude|gemini)\.md$/.test(name)) return 'instructions'
    if (/^readme\b/.test(name)) return 'docs'
    if (/\.log$/.test(name)) return 'logs'
  }

  function namedAction(raw, input = {}, server = '') {
    input ??= {}
    const key = actionKey(raw)
    const name = key.split('__').at(-1)
    const namespace = actionKey(server) + '_' + key
    if (/figma/.test(namespace)) return 'figma'
    if (/gmail|outlook|mail_/.test(namespace) && /search/.test(name)) return 'mailSearch'
    if (/slack|discord|teams/.test(namespace) && /send_message/.test(name)) return 'message'
    if (name === 'preview_act' || name === 'browser_action') {
      const action = actionKey(input.action?.type ?? input.action?.kind ?? input.action ?? input.type ?? input.kind)
      if (['click','type','fill','scroll','navigate'].includes(action)) return aliases.get(action)
    }
    if (name === 'browser_subagent') return 'browser'
    if ((name === 'browser_console_messages' || name === 'preview_console') && input.level === 'error') return 'consoleError'
    if (name === 'browser_console_messages' || name === 'preview_console') return 'logs'
    if (name === 'web_run' && input.literature_search_query) return 'research'
    if (name === 'web_run' && input.open) return 'webpage'
    if (name === 'request_user_input_async') return 'question'
    if (name === 'send_message_to_user_async') return 'message'
    if (name === 'task' && input.run_in_background) return 'background'
    if (name === 'wait_agent' && input.ids?.length > 1) return 'waitTeam'
    if (name === 'ask_user_question' || name === 'request_user_input') return 'question'
    if (name === 'resume_agent') return 'resume'
    if (name === 'lsp' && actionKey(input.operation) === 'find_references') return 'references'
    if (name === 'issue_write' && input.method === 'create') return 'issue'
    if (name === 'pull_request_review' && input.event === 'APPROVE') return 'approve'
    if (name === 'imagegen' && (input.referenced_image_paths?.length || input.num_last_images_to_include)) return 'paint'
    if (name === 'read' || name === 'read_file' || name === 'view_file') {
      if ((input.limit ?? input.end_line - input.start_line) >= 2000) return 'hugeFile'
    }
    if (/^(?:read|write|edit|view_file|read_file|write_file|replace_file_content|write_to_file)$/.test(name)) {
      const path = input.path ?? input.file_path ?? input.filePath ?? input.AbsolutePath ?? input.TargetFile
      const kind = pathAction(path, /write|edit|replace/.test(name))
      if (kind) return kind
      if (name === 'view_file') return 'read'
      if (name === 'write_file' && input.is_new_file) return 'create'
      if (name === 'replace_file_content') return 'edit'
    }
    return aliases.get(name)
  }

  // Accept native hooks, Codex app-server items, and T3 projections. Keep
  // provider data local to this call. The only output is a known scene ID.
  function nativeItem(event) {
    const hook = actionKey(event.hook_event_name ?? event.hookEventName ?? event.eventName ?? event.event)
    const type = actionKey(event.type)
    const kind = hook || type
    if (kind === 'post_tool_use_failure' && event.is_interrupt) return 'interrupted'
    if (kind === 'session_start' && event.source === 'resume') return 'resume'
    if (kind === 'session_start') return 'thinking'
    if (kind === 'stop' || kind === 'session_end' || kind === 'after_agent') return 'done'
    if (kind === 'permission_request') return 'approval'
    if (kind === 'pre_compact' || kind === 'pre_compress') return 'compact'
    if (kind === 'before_model' || kind === 'pre_invocation') return 'thinking'
    if (kind === 'collab_agent_tool_call') return namedAction(event.tool) ?? 'agent'
    if (event.method === 'turn/plan/updated') return 'planUpdate'
    if (event.method === 'model/rerouted') return 'modelSwitch'
    if (event.method === 'item/started' || event.method === 'item/completed')
      return itemState(event.params?.item)
    if (aliases.has(kind)) return aliases.get(kind)
    const toolName = event.toolCall?.name ?? event.tool_name ?? event.toolName ?? event.tool ?? event.name
    if (!toolName) return
    const input = event.toolCall?.args ?? event.tool_input ?? event.toolInput ?? event.input ?? event.arguments ?? event.args
    const failed = kind === 'post_tool_use_failure' || event.tool_response?.is_error || event.isError || event.result?.isError
    return itemState({type:'dynamic_tool', toolName, input, server:event.server,
      status:failed ? 'failed' : event.status, exitCode:event.exitCode ?? event.tool_response?.exitCode ?? event.tool_response?.exit_code,
      errorCode:event.errorCode ?? event.error?.code, startedAt:event.startedAt, completedAt:event.completedAt})
  }

  const deskProps = new Map([
    ['books','read search docs web research references citations instructions skill webpage memoryRead'],
    ['plans','plan planUpdate planMode design diagram coordinate'],
    ['papers','write edit create patch refactor document notes format rapidEdit manyFiles'],
    ['delivery','collect receive pull taskDone download install'],
  ].flatMap(([prop, names]) => names.split(' ').map(name => [name, prop])))

  // Inspect only the last few projected events in this run. Commands and file
  // names are compared here and never copied into the display model.
  function recentWork(source, thread) {
    const items = source?.turnItems?.length ? source.turnItems : source?.visibleTurnItems
    const runId = thread?.activeRunId ?? thread?.latestRunId
    const recent = []
    if (!Array.isArray(items)) return recent
    for (let i = items.length - 1; i >= Math.max(0, items.length - 12); i--) {
      const item = items[i]?.item ?? items[i]
      if (!item || (runId && item.runId && runId !== item.runId)) continue
      if (item.type === 'user_message') break
      const state = itemState(item)
      if (state && state !== 'thinking' && state !== 'reply') recent.push({state, item})
    }
    return recent
  }

  function reaction(state, recent) {
    const first = recent[0]
    if (!first || first.state !== state) return state
    const {item} = first
    const command = ({item:i}) => i.input?.cmd ?? i.input?.command ?? i.command ??
      (typeof i.input === 'string' ? i.input : undefined)
    const failed = e => ['fail','error','ciFail'].includes(e.state)
    const same = e => command(first) && command(first) === command(e)
    if (failed(first) && recent.length >= 3 && recent.slice(0,3).every(e => failed(e) && same(e)))
      return 'repeatedFail'
    if (state === 'pass' && recent.slice(1).some(e => e.state === 'fail' && same(e))) return 'finallyPass'
    if (failed(first) || ['merged','deployed','denied','timeout','unavailable','interrupted'].includes(state)) return state
    if (recent.length >= 3 && recent.slice(1,3).every(failed) && command(first)) {
      if (item.exitCode === 0) return 'recovered'
      if (!item.completedAt && !same(recent[1])) return 'rethink'
    }
    const time = e => timestamp(e.item.completedAt ?? e.item.startedAt)
    const burst = (n, ms, names) => recent.length >= n && time(recent[n-1]) &&
      time(first) >= time(recent[n-1]) && time(first) - time(recent[n-1]) < ms &&
      recent.slice(0,n).every(e => names.includes(e.state))
    if (burst(4, 8000, ['edit','patch','create'])) return 'rapidEdit'
    if (burst(5, 15000, ['read','docs','instructions'])) {
      const files = recent.slice(0,5).map(({item:i}) => i.input?.path ?? i.input?.file_path ?? i.input?.filePath)
      if (files.every(Boolean) && new Set(files).size === 5) return 'manyFiles'
    }
    if (recent.length >= 6 && command(first) && command(recent[1]) && !same(recent[1]) &&
        recent.slice(2,6).every((e,i) => command(e) === command(recent[i % 2]))) return 'loop'
    return state
  }

  function workDetail(state, source, thread, usage) {
    if (['question','approval','offline','limit','waiting','idle','done','deployed','merged','interrupted','longDone'].includes(state))
      return {state}
    const recent = recentWork(source, thread)
    const desk = deskProps.get(state) ?? deskProps.get(recent.find(e => deskProps.has(e.state))?.state)
    if (state === 'thinking') {
      if (usage.context >= 98) state = 'contextOverflow'
      else if (thread?.rateLimits?.primary?.usedPercent >= 90 || thread?.usageLimitRemainingPercent <= 10 &&
          typeof thread?.usageLimitRemainingPercent === 'number') state = 'lowUsage'
      else if (thread?.pendingBackgroundTasks?.some(t => t.kind === 'command')) state = 'background'
    }
    return {state:reaction(state, recent), desk}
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
