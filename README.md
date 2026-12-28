# Busy Agents for T3 Code

Give your coding agents a little pixel office. See who’s working, jump between threads and spot when an agent needs your input.

**Busy Agents is an unofficial custom frontend. It is not affiliated with, endorsed by or maintained by T3 Tools, Inc.**

## Getting started

You’ll need Git, Node.js 22.12 or later with npm, and the T3 Code desktop app. On macOS, keep the app in Applications. On Linux, start the local T3 runtime first and use a systemd user session.

1. Run these commands on the computer where you open T3 Code.

   ```sh
   git clone https://github.com/ThisIsNoahEvans/busy-agents.git
   cd busy-agents
   sh install.sh
   ```

2. Save your drafts. In T3 Code, choose **View → Use Custom Frontend…** and select the folder printed by the installer (`~/.busy-agents/frontend`). Custom frontends run with desktop privileges, so review the trust prompt.
3. Start a task or press **Cmd/Ctrl + Shift + ,** and choose **Start demo** to see the animations without running a task.

## Using the office

- **Above the composer**, click an agent to see its activity, model and available usage details.
- **In Working**, hover over a desk to see the project’s threads. Select one to open it.
- **In Settings**, change the avatars, animation speed and sound, or turn off the office.

### Spotting activities

Open **Settings → Demo scene** and choose an activity, then **Start demo**. Try **Audio band**, **Briefing the team** or **Night shift**. Choose **Cycle through all** to see the full set. The demo runs locally without calling any tools.

Agents use different props for browser and device work, screenshots, files, media, research, email, calendars, calculations and translation. Watch for the hard hat during builds, the jammed conveyor when CI fails and the net when an agent hunts a bug. An agent waiting for approval holds out a clipboard.

- Linked agents on the same floor pass papers. Two or more agents working on audio play different instruments. The band is silent.
- Successful PR merges get a team celebration. A successful deployment sends a rocket across the office window. These depend on recent tool results. A direct CLI command that reports success can still be queued by the server.
- Desks collect a cup every five minutes, up to three, when T3 provides the start time. Papers pile up from 80% context usage. Night shifts run from 22:00 to 06:00 local time.
- **Reduce motion** and the system motion preference freeze the sprites. Click the agent for its activity in words.

Busy Agents reads activity locally. It makes no extra network requests and stores preferences only. Activity is approximate and can be affected by changes to T3 Code.

## Updates and removal

The installer checks for T3 Code updates every five minutes. To update Busy Agents itself, run `git pull --ff-only && sh install.sh` from the repository.

To switch back, select the built-in frontend under **View**. To stop automatic checks, run the command for your system.

- macOS — `launchctl bootout "gui/$(id -u)/local.busy-agents" && mv ~/Library/LaunchAgents/local.busy-agents.plist ~/Library/LaunchAgents/local.busy-agents.plist.disabled`
- Linux — `systemctl --user disable --now busy-agents.timer`

**Upgrading from Busy T3?** Stop the old updater using the command above with `busy-t3` in place of `busy-agents`. Follow Getting started and select the new folder. Your old preferences are read automatically when available.

## Credits and licence

Inspired by [Busy Clawd](https://github.com/samyin999/busy-clawd). Busy Agents uses independent code and artwork.

[MIT](LICENSE) covers the original work in this repository. The installer builds from your local copy of T3 Code and includes [its MIT notice](T3-LICENSE). T3’s [branding policy](https://github.com/pingdotgg/t3code/blob/main/TRADEMARK.md) applies separately.
