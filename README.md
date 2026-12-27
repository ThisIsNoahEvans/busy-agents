# busy-t3

Pixel companions follow T3 Code activity above the composer and in the Working sidebar. It makes no network calls and stores no conversations. Inspired by [Busy Clawd](https://github.com/samyin999/busy-clawd), with independent code and artwork.

## Use on the desktop machine

On a **client-only Mac**, install T3 Code in /Applications or ~/Applications and use Node 22.12+ with npm. Run `sh install.sh` from this checkout. This installs dependencies locally, builds from the desktop app (stable preferred over Nightly), and registers a five-minute per-user LaunchAgent. No local server or remote connection is required. For a one-off build use `npm ci --omit=dev && node build.mjs`. To target another bundle manually, pass its Contents/Resources/app.asar as the first argument. Use manual builds if you need Nightly alongside stable.

Rerun the installer after updating busy-t3 or moving Node. Check ~/.busy-t3/update.log for errors. To disable updates run `launchctl bootout "gui/$(id -u)/local.busy-t3"` and move ~/Library/LaunchAgents/local.busy-t3.plist out of LaunchAgents.

On Linux with Node 22+ and an active T3 runtime, run `node build.mjs`. On Linux with user systemd, run `sh install.sh` instead to also check for runtime changes every five minutes. The installer copies the builder into ~/.busy-t3. Run it again after updating this project.

Save drafts and choose **View → Use Custom Frontend…** in the [desktop app](https://t3.codes/docs/custom-frontends). Select the absolute path to **~/.busy-t3/frontend** and review the trust prompt. A custom frontend runs with desktop privileges. Only use a trusted local runtime. The folder must be accessible on the computer running the desktop window. A remote server install alone cannot change a local desktop window.

The Linux default source is ~/.t3/runtime/versions/<activeVersion>/client, selected via ~/.t3/runtime/service-state.json. For other layouts use `node build.mjs /path/to/client /path/to/dedicated-output` and rerun after updates. Use a matching desktop version. The updater follows the local active runtime, which can differ from a remote desktop release.

## Limits and recovery

Activity is approximate. A hidden work row, localisation, background thread, or changed markup can prevent detection. Stopping and finishing can both trigger the hop. Reduced motion freezes the frames.

The builder checks the entry script and composer marker before copying. It replaces index.html last and keeps old chunks for existing tabs. This is not a full rollback for overwritten assets. Check failures with `journalctl --user -u busy-t3.service`. Switch back to the built-in frontend from View if needed. Disable updates with `systemctl --user disable --now busy-t3.timer`. To reclaim old chunks, switch back first, move the generated frontend directory aside and rebuild.

## Verification and credits

Run `npm ci && node test.mjs` with Chromium installed. Set CHROMIUM to a local Chromium executable if needed. Tests use a real client build and simulated composer controls.

The locally generated frontend includes T3 Code under its [MIT licence](T3-LICENSE). Keep upstream notices with copies. This independent project does not include Busy Clawd assets or imply endorsement.

## Characters and effort

The companion follows the composer's model picker. Claude gets a coral crab, Gemini a floating star, Grok a lunar explorer and explicitly labelled local models a purple CRT. Codex keeps Mica. Unknown or numeric-only labels also use Mica. This is a visual interpretation of model names, not a measurement of model behaviour or reasoning. The feature never changes the model or effort.

Sonnet bounces, Haiku and Flash move briskly, and Opus and Pro adjust their glasses. Higher effort slows the gestures and adds concentration marks during work. Hidden or unrecognised effort defaults to medium. Reduced motion keeps the sprite still. Labels vary by provider and language, so a missing name or custom alias can prevent a match.

To update an existing Mac install, run `git pull --ff-only && sh install.sh` in this checkout. The LaunchAgent tracks T3 updates only.

## Running subagents and sidebar companions

Above the prompt, each running helper uses its own reported execution model, then its model selection or provider if available. This uses T3’s internal active thread projection and can change between releases. Helpers with only a count or an unrecognised identity keep the small generic sprite.

Helpers follow the active thread’s running count, pending subagent tasks or selected sidebar badge. They remain alongside the main activity until T3 clears those signals. Up to eight fit, with fewer on narrow windows. If T3 exposes only a delegation label, the single helper lasts for that activity.

Active threads show a miniature companion at the right end of the title line. Idle threads leave no space reserved. The selected thread mirrors the composer while working. Background threads use the row's model selection, running subagent count and English status label for thinking, approval or questions. Detailed tool activity requires opening the thread. Custom layouts without a title and rename fields are skipped.

The sidebar uses an internal React row property because the provider logo has no accessible name. A T3 update can break detection. Missing model information falls back to Mica. No theme changes or extra network requests are required.

## Office and controls

The Working shelf shows an office when the section is expanded and has active rows. Threads from the same project and environment share a desk. Each floor holds nine projects. Desks display the project icon when available, with a letter fallback. Hover or focus a desk to see its active threads, models and current activities. Click a single-thread desk to open it directly, or select a thread from the shared card. Press Escape to dismiss the card. Sidebar avatars and the office can be switched off independently.

Click the companion or focus it and press Enter to inspect activity, model family, effort, elapsed time and available usage figures. A helper opens its thread where T3 exposes a destination. Otherwise use T3's Subagents panel. Open **Settings** from the companion or press **Cmd/Ctrl + Shift + comma** even when idle characters are hidden.

Settings include size, speed, classic/pastel/neon skins, provider overrides, seasonal accessories, reduced motion and optional sound effects (off initially). Preferences stay in this frontend's local storage. Demo mode is temporary and cycles through fictional activity without executing tools. Stop it from the companion or keyboard shortcut to resume live feedback.

The companion uses local thread projections and visible controls. Tool animations include tests and results, Git, pull requests, review, installation, debugging, deletion, image generation, compaction, limits, disconnection and errors. When T3 reports audio generation or a sound file such as WAV, MP3 or FLAC, companions dance in headphones beside pulsing speakers. The animation is silent and never opens the file. Children can show separate activities when reported. Recent completion events drive report, farewell and celebration animations. Idle companions walk, read, play, take breaks and fall asleep after 45 seconds. Typing wakes them up.

Context cues use reported utilisation. Look for a spark below 25%, an occasional cup above 50%, sweat at 75% and paperwork at 90%. Missing metrics are omitted. USD cost is shown only when supplied. No conversations or progression data are saved.
