# Busy Agents for T3 Code

Give your coding agents a little pixel office. Hover over a project’s desk to see what each agent is doing, then click a thread to jump straight in.

**Busy Agents is an unofficial custom frontend. It is not affiliated with, endorsed by or maintained by T3 Tools, Inc.**

![The pixel office with 11 active threads. Hovering over the Arcade desk shows agents mixing music, testing the boss fight and building the game.](docs/images/office.png)

## Install

You’ll need **T3 Code for desktop**, **Git** and **Node.js 22.12 or later** with npm.

- On **macOS**, keep T3 Code in Applications. The installer downloads its dependencies from npm.
- On **Linux**, start the local T3 runtime first. You’ll need a systemd user session.

Run these commands on the machine where you open T3 Code. The installer builds the frontend locally and checks for T3 updates every five minutes.

```sh
git clone https://github.com/ThisIsNoahEvans/busy-agents.git
cd busy-agents
sh install.sh
```

1. Save your drafts and choose **View → Use Custom Frontend…** in T3 Code.
2. Select `~/.busy-agents/frontend`. Review the trust prompt carefully. Custom frontends run with desktop privileges.
3. Start a task to meet your companion, or [try the demo](#try-the-demo) without running any tools.

## Using the office

![Four animated companions chase a bug, run tests, hold up an approval clipboard and launch a rocket.](docs/images/activities.gif)

| Where | What to do |
| --- | --- |
| Prompt | Click the main companion for activity, model and usage details when available. Click a linked helper to open its thread. |
| Sidebar | Expand **Working** to see the office. Hover over a desk and choose a thread. |
| Settings | Change avatars, speed or sounds. Enable **Reduce motion** or hide the office. |

Busy Agents reads activity locally, adds no telemetry and saves only display preferences. Animations are estimates based on what T3 Code reports.

## Try the demo

Press <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>,</kbd> on macOS or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>,</kbd> on Linux. Choose **Demo scene → Audio band**, then **Start demo**.

<p align="center">
  <img src="docs/images/band.gif" width="390" alt="A pixel robot on guitar, a crab on drums and a star at the keyboard. The band is silent.">
</p>

The band is silent, even when you turn it up to 11. Pick **Cycle through all** for the full tour. Reopen settings and choose **Stop demo** to return to live activity.

<details>
<summary>A few things to look out for</summary>

- Agents working on audio together pick up instruments. Linked agents on the same floor pass notes.
- A desk collects a coffee cup every five minutes, up to three. Papers pile up when the context window reaches 80%.
- A successful merge gets a team celebration. A successful deployment sends a rocket across the office window. Check the actual result before celebrating, as some commands report success when work is still queued.
- The night shift starts at 10 pm local time and ends at 6 am.

</details>

## Maintenance

To update Busy Agents itself, run `git pull --ff-only && sh install.sh` from the repository.

<details>
<summary>Switch back to the built-in frontend and stop automatic checks</summary>

Save your drafts and select the built-in frontend under **View**. Then stop the updater for your system.

**macOS**

```sh
launchctl bootout "gui/$(id -u)/local.busy-agents"
mv ~/Library/LaunchAgents/local.busy-agents.plist ~/Library/LaunchAgents/local.busy-agents.plist.disabled
```

**Linux**

```sh
systemctl --user disable --now busy-agents.timer
```

The generated frontend stays in `~/.busy-agents`. You can remove that folder once you’ve switched back and stopped the updater.

</details>

<details>
<summary>Upgrade from Busy T3</summary>

Stop the old updater using the commands above with `busy-t3` in place of `busy-agents`. Follow [Install](#install) and select the new folder. Busy Agents reads your old preferences automatically when available.

</details>

<details>
<summary>Run the tests locally</summary>

With T3 Code installed, run the activity tests and the Chromium-based build and animation checks.

```sh
npm ci --ignore-scripts
npx playwright-core install chromium
node --test signals.test.mjs
node test.mjs
```

</details>

## Credits and licence

Inspired by [Busy Clawd](https://github.com/samyin999/busy-clawd). Busy Agents uses independent code and artwork.

The [MIT licence](LICENSE) covers Busy Agents. The installer includes [T3’s MIT notice](T3-LICENSE) in the frontend it builds locally. T3’s [branding policy](https://github.com/pingdotgg/t3code/blob/main/TRADEMARK.md) applies separately.
