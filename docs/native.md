# Watch native agents outside T3

Run `node native.mjs serve` from this checkout with Node 22 or newer. Open
[the local viewer](http://127.0.0.1:47831/) in a browser on the same machine.
No T3 installation, package install or agent configuration is needed to try it.
Leave the server running and try this in another terminal from the checkout.

```sh
printf '%s\n' '{"hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"git commit"}}' | node native.mjs hook claude
```

The Claude tile should show a commit. This example only classifies the string.
It does not execute Git. The hook prints `{}` to leave the agent's decisions alone.

Each tile shows the most recent event across that client's sessions. Antigravity
uses the Gemini sprite. Completion clears after five seconds and other states
expire after two minutes, so a long quiet command can look idle. The viewer
respects the browser's reduced motion preference.

## Opt in

Choose only the clients you want. Merge the entries into existing settings,
preserving other hooks. Replace `/absolute/path/native.mjs` with the full path
to this trusted checkout. If your agent cannot find Node on its PATH, use the
absolute path to Node too. Keep the quotes around paths containing spaces.
Reload the client after editing. Never grant trust to an unfamiliar hook.

### Claude Code and Codex

Use the example as written in [Claude Code](https://code.claude.com/docs/en/hooks)
at `~/.claude/settings.json`. For [Codex](https://developers.openai.com/codex/hooks/),
use `$CODEX_HOME/hooks.json` (normally `~/.codex/hooks.json`), replace both
`hook claude` occurrences with `hook codex`, and review the commands in `/hooks`.

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": ".*", "hooks": [{ "type": "command", "command": "node \"/absolute/path/native.mjs\" hook claude" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "node \"/absolute/path/native.mjs\" hook claude" }] }
    ]
  }
}
```

### Gemini CLI

Merge into [Gemini CLI settings](https://geminicli.com/docs/hooks/reference/)
at `~/.gemini/settings.json`.

```json
{
  "hooks": {
    "BeforeTool": [
      { "matcher": ".*", "hooks": [{ "type": "command", "command": "node \"/absolute/path/native.mjs\" hook gemini" }] }
    ],
    "AfterAgent": [
      { "hooks": [{ "type": "command", "command": "node \"/absolute/path/native.mjs\" hook gemini" }] }
    ]
  }
}
```

### Antigravity

Use [Antigravity's native format](https://antigravity.google/docs/hooks/)
in `~/.gemini/config/hooks.json` or a trusted workspace's `.agents/hooks.json`.
The outer key names this hook. Stop handlers go directly into the array.

```json
{
  "busy-agents": {
    "PreToolUse": [
      { "matcher": ".*", "hooks": [{ "type": "command", "command": "node \"/absolute/path/native.mjs\" hook antigravity" }] }
    ],
    "Stop": [
      { "type": "command", "command": "node \"/absolute/path/native.mjs\" hook antigravity" }
    ]
  }
}
```

## Privacy and shutdown

The hook reads JSON on stdin and classifies it in memory. It drops inputs over
1 MiB, malformed events and unknown states. Only the client identifier and a
known activity name go to the loopback server. Busy Agents writes no event
history, prompts, commands, tool output, paths or session IDs to disk.
The server keeps at most four states and expiry times in memory. Browser
preferences are separate from activity.

Other local processes can read or spoof activity. Use a trusted machine,
keep the default loopback binding and avoid forwarding the port. If the port
is occupied, set `BUSY_AGENTS_PORT` to the same unused port in the server and
hook environments and open the URL printed by the server.

Stop the server with Ctrl+C. Hooks silently tolerate an offline viewer but
still start Node for each matching event. To remove that overhead, remove
only the entries you added and reload the client.
